from datetime import timedelta
from decimal import Decimal

from django.utils import timezone

from accounts.api_testcase import ApiTestCase
from bookings.models import Booking
from events.factories import make_event
from events.models import Event


class BookEventTests(ApiTestCase):
    def setUp(self):
        self.user = self.make_user()
        self.event = make_event(price=Decimal("50.00"), seats_available=10)

    def book(self, tickets, event=None, user="default"):
        event = event or self.event
        user = self.user if user == "default" else user
        return self.call("post", f"/api/events/{event.id}/book", {"tickets": tickets}, user)

    def seats(self, event=None):
        event = event or self.event
        event.refresh_from_db()
        return event.seats_available

    def test_booking_succeeds_and_reduces_seats(self):
        response = self.book(2)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(self.seats(), 8)
        self.assertEqual(response.json()["total_price"], "100.00")
        self.assertEqual(response.json()["status"], "confirmed")

    def test_booking_record_is_stored(self):
        self.book(2)
        booking = Booking.objects.get()
        self.assertEqual(booking.user, self.user)
        self.assertEqual(booking.event, self.event)
        self.assertEqual(booking.tickets, 2)
        self.assertEqual(booking.total_price, Decimal("100.00"))
        self.assertEqual(booking.status, Booking.Status.CONFIRMED)
        self.assertIsNotNone(booking.booked_at)

    def test_total_keeps_price_at_time_of_booking(self):
        self.book(1)
        Event.objects.filter(pk=self.event.pk).update(price=Decimal("99.00"))
        self.assertEqual(Booking.objects.get().total_price, Decimal("50.00"))

    def test_invalid_ticket_counts_rejected(self):
        for value in (0, -1, 1.5, "2", None, True, [1]):
            with self.subTest(value=value):
                self.assertEqual(self.book(value).status_code, 400)
        self.assertEqual(self.seats(), 10)
        self.assertEqual(Booking.objects.count(), 0)

    def test_cannot_book_more_than_available(self):
        response = self.book(11)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.seats(), 10)
        self.assertEqual(Booking.objects.count(), 0)

    def test_can_book_all_remaining_seats_then_sold_out(self):
        self.assertEqual(self.book(10).status_code, 201)
        self.assertEqual(self.seats(), 0)
        response = self.book(1)
        self.assertEqual(response.status_code, 400)
        self.assertIn("sold out", response.json()["error"])

    def test_past_event_cannot_be_booked(self):
        past = make_event(starts_at=timezone.now() - timedelta(hours=1), seats_available=5)
        self.assertEqual(self.book(1, event=past).status_code, 400)
        self.assertEqual(self.seats(past), 5)
        self.assertEqual(Booking.objects.count(), 0)

    def test_unknown_event_gets_404(self):
        response = self.call("post", "/api/events/9999/book", {"tickets": 1}, self.user)
        self.assertEqual(response.status_code, 404)

    def test_requires_authentication(self):
        self.assertEqual(self.book(1, user=None).status_code, 401)


class CancelBookingTests(ApiTestCase):
    def setUp(self):
        self.user = self.make_user()
        self.event = make_event(seats_available=10)
        response = self.call("post", f"/api/events/{self.event.id}/book", {"tickets": 3}, self.user)
        self.booking_id = response.json()["id"]
        self.url = f"/api/bookings/{self.booking_id}/cancel"

    def seats(self):
        self.event.refresh_from_db()
        return self.event.seats_available

    def status(self):
        return Booking.objects.get(pk=self.booking_id).status

    def test_cancel_marks_cancelled_and_returns_seats(self):
        self.assertEqual(self.seats(), 7)
        response = self.call("post", self.url, user=self.user)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.status(), "cancelled")
        self.assertEqual(self.seats(), 10)

    def test_only_the_owner_can_cancel(self):
        other = self.make_user("mallory")
        response = self.call("post", self.url, user=other)
        self.assertEqual(response.status_code, 403)
        self.assertEqual(self.status(), "confirmed")
        self.assertEqual(self.seats(), 7)

    def test_cannot_cancel_twice(self):
        self.call("post", self.url, user=self.user)
        response = self.call("post", self.url, user=self.user)
        self.assertEqual(response.status_code, 409)
        self.assertEqual(self.seats(), 10)  # seats returned only once

    def test_cannot_cancel_after_event_started(self):
        Event.objects.filter(pk=self.event.pk).update(starts_at=timezone.now() - timedelta(hours=1))
        response = self.call("post", self.url, user=self.user)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.status(), "confirmed")
        self.assertEqual(self.seats(), 7)

    def test_unknown_booking_gets_404(self):
        self.assertEqual(self.call("post", "/api/bookings/9999/cancel", user=self.user).status_code, 404)

    def test_requires_authentication(self):
        self.assertEqual(self.call("post", self.url).status_code, 401)


class MyBookingsTests(ApiTestCase):
    URL = "/api/bookings/me"

    def setUp(self):
        self.user = self.make_user()
        self.other = self.make_user("bob")
        self.event_a = make_event(name="A")
        self.event_b = make_event(name="B")

    def book(self, event, user):
        url = f"/api/events/{event.id}/book"
        return self.call("post", url, {"tickets": 1}, user).json()["id"]

    def test_lists_only_own_bookings_newest_first(self):
        first = self.book(self.event_a, self.user)
        second = self.book(self.event_b, self.user)
        self.book(self.event_a, self.other)
        response = self.call("get", self.URL, user=self.user)
        self.assertEqual([b["id"] for b in response.json()["bookings"]], [second, first])

    def test_includes_cancelled_bookings(self):
        booking_id = self.book(self.event_a, self.user)
        self.call("post", f"/api/bookings/{booking_id}/cancel", user=self.user)
        booking = self.call("get", self.URL, user=self.user).json()["bookings"][0]
        self.assertEqual(booking["status"], "cancelled")
        self.assertFalse(booking["can_cancel"])

    def test_confirmed_future_booking_can_be_cancelled(self):
        self.book(self.event_a, self.user)
        booking = self.call("get", self.URL, user=self.user).json()["bookings"][0]
        self.assertTrue(booking["can_cancel"])
        self.assertEqual(booking["event"]["name"], "A")

    def test_requires_authentication(self):
        self.assertEqual(self.call("get", self.URL).status_code, 401)