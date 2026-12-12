from io import StringIO

from django.core.management import call_command
from django.test import TestCase

from accounts.models import User
from events.models import Event


class SeedDataCommandTests(TestCase):
    def test_seed_data_creates_demo_accounts_and_events(self):
        out = StringIO()
        call_command("seed_data", stdout=out)

        admin = User.objects.get(email="admin@ticksee.local")
        member = User.objects.get(email="user@ticksee.local")
        self.assertTrue(admin.is_admin)
        self.assertFalse(member.is_admin)

        categories = set(Event.objects.values_list("category", flat=True))
        self.assertEqual(categories, set(Event.Category.values))
        self.assertTrue(Event.objects.filter(seats_available=0).exists())

    def test_seed_data_is_idempotent(self):
        out = StringIO()
        call_command("seed_data", stdout=out)
        first_users = User.objects.count()
        first_events = Event.objects.count()

        call_command("seed_data", stdout=out)
        self.assertEqual(User.objects.count(), first_users)
        self.assertEqual(Event.objects.count(), first_events)
