from datetime import timedelta
from decimal import Decimal
from itertools import count

from django.utils import timezone

from events.models import Event

_counter = count(1)


def make_event(**overrides):
    """Create an upcoming event with sensible defaults."""
    defaults = {
        "code": f"EVT-{next(_counter):04d}",
        "name": "Rock Night",
        "venue": "Main Arena",
        "category": Event.Category.CONCERT,
        "starts_at": timezone.now() + timedelta(days=7),
        "price": Decimal("50.00"),
        "seats_available": 100,
    }
    defaults.update(overrides)
    return Event.objects.create(**defaults)