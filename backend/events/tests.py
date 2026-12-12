from datetime import timedelta
from decimal import Decimal
from unittest.mock import patch

from django.db import IntegrityError
from django.utils import timezone

from accounts.api_testcase import ApiTestCase
from events.factories import make_event
from events.models import Event

LIST_URL = "/api/events"
SEARCH_URL = "/api/events/search"


def names(response):
    return [event["name"] for event in response.json()["events"]]


class CreateEventTests(ApiTestCase):
    def setUp(self):
        self.admin = self.make_admin()
        self.user = self.make_user()
        self.payload = {
            "code": "CON-001",
            "name": "Rock Night",
            "venue": "Main Arena",
            "category": "concert",
            "starts_at": (timezone.now() + timedelta(days=5)).isoformat(),
            "price": "49.99",
            "seats_available": 100,
        }

    def create(self, user=None, **overrides):
        return self.call("post", LIST_URL, {**self.payload, **overrides}, user or self.admin)

    def test_admin_can_create_event(self):
        response = self.create()
        self.assertEqual(response.status_code, 201)
        event = Event.objects.get()
        self.assertEqual(event.price, Decimal("49.99"))
        self.assertEqual(response.json()["seats_available"], 100)

    def test_code_is_stored_uppercase(self):
        self.create(code="con-001")
        self.assertEqual(Event.objects.get().code, "CON-001")

    def test_regular_user_gets_403(self):
        self.assertEqual(self.create(user=self.user).status_code, 403)
        self.assertEqual(Event.objects.count(), 0)

    def test_anonymous_gets_401(self):
        self.assertEqual(self.call("post", LIST_URL, self.payload).status_code, 401)

    def test_duplicate_code_rejected(self):
        make_event(code="CON-001")
        response = self.create()
        self.assertEqual(response.status_code, 409)
        self.assertIn("already", response.json()["error"])
        self.assertEqual(Event.objects.count(), 1)

    def test_duplicate_code_ignores_case(self):
        make_event(code="CON-001")
        self.assertEqual(self.create(code="con-001").status_code, 409)

    def test_concurrent_duplicate_code_integrity_error_returns_409(self):
        with patch.object(Event.objects, "create", side_effect=IntegrityError("duplicate")):
            response = self.create()
        self.assertEqual(response.status_code, 409)
        self.assertIn("error", response.json())

    def test_missing_fields_rejected(self):
        for field in self.payload:
            with self.subTest(field=field):
                data = {k: v for k, v in self.payload.items() if k != field}
                response = self.call("post", LIST_URL, data, self.admin)
                self.assertEqual(response.status_code, 400)

    def test_invalid_values_rejected(self):
        invalid = [
            ("category", "opera"),
            ("price", "-5"),
            ("price", "abc"),
            ("price", "10.999"),
            ("starts_at", "tomorrow"),
            ("seats_available", -1),
            ("seats_available", 1.5),
            ("name", "   "),
        ]
        for field, value in invalid:
            with self.subTest(field=field, value=value):
                self.assertEqual(self.create(**{field: value}).status_code, 400)
        self.assertEqual(Event.objects.count(), 0)


class ListEventTests(ApiTestCase):
    def test_lists_only_upcoming_events_soonest_first(self):
        now = timezone.now()
        make_event(name="Later", starts_at=now + timedelta(days=10))
        make_event(name="Sooner", starts_at=now + timedelta(days=2))
        make_event(name="Past", starts_at=now - timedelta(days=1))
        response = self.call("get", LIST_URL, user=self.make_user())
        self.assertEqual(names(response), ["Sooner", "Later"])

    def test_requires_authentication(self):
        self.assertEqual(self.call("get", LIST_URL).status_code, 401)

    def test_event_response_flags(self):
        make_event(seats_available=0)
        event = self.call("get", LIST_URL, user=self.make_user()).json()["events"][0]
        self.assertTrue(event["is_sold_out"])
        self.assertFalse(event["has_started"])

    def test_get_single_event(self):
        event = make_event(name="Solo")
        response = self.call("get", f"{LIST_URL}/{event.id}", user=self.make_user())
        self.assertEqual(response.json()["name"], "Solo")


class SearchEventTests(ApiTestCase):
    def setUp(self):
        self.user = self.make_user()
        now = timezone.now()
        self.now = now
        make_event(name="Rock Night", venue="Main Arena", category="concert",
                   price=Decimal("50"), starts_at=now + timedelta(days=5))
        make_event(name="Hamlet", venue="Old Theatre", category="theatre",
                   price=Decimal("20"), starts_at=now + timedelta(days=10))
        make_event(name="Cup Final", venue="City Stadium", category="sports",
                   price=Decimal("80"), starts_at=now + timedelta(days=20))
        make_event(name="Old Show", category="concert", starts_at=now - timedelta(days=3))

    def search(self, **params):
        return self.call("get", SEARCH_URL, params, self.user)

    def test_search_by_name_ignores_case(self):
        self.assertEqual(names(self.search(name="rock")), ["Rock Night"])

    def test_search_by_venue(self):
        self.assertEqual(names(self.search(venue="stadium")), ["Cup Final"])

    def test_search_by_category(self):
        self.assertEqual(names(self.search(category="theatre")), ["Hamlet"])

    def test_search_by_price_range(self):
        self.assertEqual(names(self.search(min_price="30", max_price="60")), ["Rock Night"])
        self.assertEqual(names(self.search(min_price="30")), ["Rock Night", "Cup Final"])

    def test_search_by_date_range(self):
        date_from = (self.now + timedelta(days=7)).date().isoformat()
        date_to = (self.now + timedelta(days=15)).date().isoformat()
        self.assertEqual(names(self.search(date_from=date_from, date_to=date_to)), ["Hamlet"])

    def test_filters_combine(self):
        self.assertEqual(names(self.search(category="concert", max_price="10")), [])

    def test_past_events_never_returned(self):
        self.assertNotIn("Old Show", names(self.search(category="concert")))

    def test_invalid_filters_rejected(self):
        for params in ({"min_price": "abc"}, {"date_from": "nope"}, {"category": "opera"}):
            with self.subTest(params=params):
                self.assertEqual(self.search(**params).status_code, 400)

    def test_requires_authentication(self):
        self.assertEqual(self.call("get", SEARCH_URL).status_code, 401)


class UpdateEventTests(ApiTestCase):
    def setUp(self):
        self.admin = self.make_admin()
        self.user = self.make_user()
        self.event = make_event(code="CON-001")
        self.url = f"{LIST_URL}/{self.event.id}"

    def test_admin_can_update(self):
        response = self.call("put", self.url, {"name": "New", "price": "75.00"}, self.admin)
        self.assertEqual(response.status_code, 200)
        self.event.refresh_from_db()
        self.assertEqual((self.event.name, self.event.price), ("New", Decimal("75.00")))

    def test_regular_user_gets_403(self):
        self.assertEqual(self.call("put", self.url, {"name": "X"}, self.user).status_code, 403)

    def test_code_of_another_event_rejected(self):
        make_event(code="CON-002")
        response = self.call("put", self.url, {"code": "con-002"}, self.admin)
        self.assertEqual(response.status_code, 409)

    def test_keeping_own_code_is_allowed(self):
        response = self.call("put", self.url, {"code": "CON-001", "name": "Same"}, self.admin)
        self.assertEqual(response.status_code, 200)

    def test_empty_update_rejected(self):
        self.assertEqual(self.call("put", self.url, {}, self.admin).status_code, 400)

    def test_invalid_value_rejected(self):
        self.assertEqual(self.call("put", self.url, {"price": "-1"}, self.admin).status_code, 400)

    def test_unknown_event_gets_404(self):
        self.assertEqual(self.call("put", f"{LIST_URL}/9999", {"name": "X"}, self.admin).status_code, 404)


class DeleteEventTests(ApiTestCase):
    def setUp(self):
        self.admin = self.make_admin()
        self.event = make_event()
        self.url = f"{LIST_URL}/{self.event.id}"

    def test_admin_can_delete(self):
        self.assertEqual(self.call("delete", self.url, user=self.admin).status_code, 204)
        self.assertEqual(Event.objects.count(), 0)

    def test_regular_user_gets_403(self):
        response = self.call("delete", self.url, user=self.make_user())
        self.assertEqual(response.status_code, 403)
        self.assertEqual(Event.objects.count(), 1)

    def test_unknown_event_gets_404(self):
        self.assertEqual(self.call("delete", f"{LIST_URL}/9999", user=self.admin).status_code, 404)


class AddSeatsTests(ApiTestCase):
    def setUp(self):
        self.admin = self.make_admin()
        self.event = make_event(seats_available=10)
        self.url = f"{LIST_URL}/{self.event.id}/add-seats"

    def seats(self):
        self.event.refresh_from_db()
        return self.event.seats_available

    def test_admin_can_add_seats(self):
        response = self.call("post", self.url, {"seats": 50}, self.admin)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.seats(), 60)

    def test_sold_out_event_can_be_restocked(self):
        self.event.seats_available = 0
        self.event.save()
        self.call("post", self.url, {"seats": 5}, self.admin)
        self.assertEqual(self.seats(), 5)

    def test_regular_user_gets_403(self):
        response = self.call("post", self.url, {"seats": 5}, self.make_user())
        self.assertEqual(response.status_code, 403)
        self.assertEqual(self.seats(), 10)

    def test_invalid_seat_counts_rejected(self):
        for value in (0, -5, "x", 2.5, None, True):
            with self.subTest(value=value):
                self.assertEqual(self.call("post", self.url, {"seats": value}, self.admin).status_code, 400)
        self.assertEqual(self.seats(), 10)

    def test_unknown_event_gets_404(self):
        response = self.call("post", f"{LIST_URL}/9999/add-seats", {"seats": 5}, self.admin)
        self.assertEqual(response.status_code, 404)