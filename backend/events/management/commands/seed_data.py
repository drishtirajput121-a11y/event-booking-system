from datetime import timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from accounts.models import User
from events.models import Event

DEMO_USERS = (
    ("admin", "admin@ticksee.local", "admin12345", User.Role.ADMIN),
    ("demo_user", "user@ticksee.local", "user12345", User.Role.USER),
)


def _sample_events(now):
    return (
        {
            "code": "CON-101",
            "name": "Midnight Synthwave Live",
            "venue": "Skyline Amphitheatre",
            "category": Event.Category.CONCERT,
            "starts_at": now + timedelta(days=5),
            "price": Decimal("75.00"),
            "seats_available": 120,
        },
        {
            "code": "CNF-202",
            "name": "Full-Stack Engineering Summit",
            "venue": "TechHub Convention Center",
            "category": Event.Category.CONFERENCE,
            "starts_at": now + timedelta(days=12),
            "price": Decimal("149.00"),
            "seats_available": 80,
        },
        {
            "code": "SPT-303",
            "name": "City Derby Championship",
            "venue": "Metro National Stadium",
            "category": Event.Category.SPORTS,
            "starts_at": now + timedelta(days=9),
            "price": Decimal("60.00"),
            "seats_available": 250,
        },
        {
            "code": "THT-404",
            "name": "The Glass Stage",
            "venue": "Royal Civic Theatre",
            "category": Event.Category.THEATRE,
            "starts_at": now + timedelta(days=18),
            "price": Decimal("45.00"),
            "seats_available": 40,
        },
        {
            "code": "CON-999",
            "name": "Acoustic Unplugged Gala",
            "venue": "Velvet Lounge",
            "category": Event.Category.CONCERT,
            "starts_at": now + timedelta(days=3),
            "price": Decimal("95.00"),
            "seats_available": 0,
        },
    )


class Command(BaseCommand):
    help = "Seed idempotent demo accounts (admin & user) and sample upcoming events."

    @transaction.atomic
    def handle(self, *args, **options):
        existing_emails = set(User.objects.values_list("email", flat=True))
        existing_usernames = set(User.objects.values_list("username", flat=True))
        created_users = 0
        for username, email, password, role in DEMO_USERS:
            if email in existing_emails or username in existing_usernames:
                continue
            User.objects.create_user(username=username, email=email, password=password, role=role)
            created_users += 1

        sample_events = _sample_events(timezone.now())
        existing_codes = set(Event.objects.values_list("code", flat=True))
        to_create = [Event(**item) for item in sample_events if item["code"] not in existing_codes]
        if to_create:
            Event.objects.bulk_create(to_create)

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {created_users} user(s) and {len(to_create)} event(s)."
            )
        )
