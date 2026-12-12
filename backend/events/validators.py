from datetime import datetime, time
from decimal import Decimal, InvalidOperation

from django.utils import timezone
from django.utils.dateparse import parse_date, parse_datetime

from config.api import ApiError, parse_whole_number
from events.models import Event

VALID_CATEGORIES = frozenset(Event.Category.values)
REQUIRED_FIELDS = ("code", "name", "venue", "category", "starts_at", "price", "seats_available")
MAX_LENGTH = {"code": 30, "name": 200, "venue": 200}
MAX_PRICE = Decimal("100000000")
CENTS = Decimal("0.01")


def _clean_text(value, field):
    if not isinstance(value, str) or not value.strip():
        raise ApiError(f"'{field}' must be a non-empty string.")
    value = value.strip()
    if len(value) > MAX_LENGTH[field]:
        raise ApiError(f"'{field}' must be at most {MAX_LENGTH[field]} characters.")
    return value


def parse_aware_datetime(value, field):
    """Parse an ISO 8601 date-time; naive values are treated as server time."""
    try:
        parsed = parse_datetime(value) if isinstance(value, str) else None
    except ValueError:
        parsed = None
    if parsed is None:
        raise ApiError(f"'{field}' must be an ISO 8601 date-time, e.g. 2026-12-31T18:30:00+05:30.")
    return timezone.make_aware(parsed) if timezone.is_naive(parsed) else parsed


def parse_date_bound(value, field, end_of_day):
    """Accept 'YYYY-MM-DD' (covers the whole day) or a full ISO date-time."""
    try:
        day = parse_date(value)
    except ValueError:
        day = None
    if day is not None:
        return timezone.make_aware(datetime.combine(day, time.max if end_of_day else time.min))
    return parse_aware_datetime(value, field)


def parse_price(value, field="price"):
    """Non-negative amount with at most 2 decimals, returned as Decimal."""
    message = f"'{field}' must be a non-negative amount with at most 2 decimals."
    if isinstance(value, bool) or not isinstance(value, (int, float, str)):
        raise ApiError(message)
    try:
        price = Decimal(str(value))
    except InvalidOperation:
        raise ApiError(message)
    if (
        not price.is_finite()
        or price < 0
        or price >= MAX_PRICE
        or price != price.quantize(CENTS)
    ):
        raise ApiError(message)
    return price.quantize(CENTS)


def clean_event_data(data, partial=False):
    """Validate event fields. On create every field is required; on update only those sent."""
    if not partial:
        missing = [f for f in REQUIRED_FIELDS if f not in data]
        if missing:
            raise ApiError("Missing required field(s): " + ", ".join(missing) + ".")

    cleaned = {}
    for field in ("code", "name", "venue"):
        if field in data:
            cleaned[field] = _clean_text(data[field], field)
    if "code" in cleaned:
        cleaned["code"] = cleaned["code"].upper()  # so 'abc' and 'ABC' count as the same code
    if "category" in data:
        if data["category"] not in VALID_CATEGORIES:
            raise ApiError("'category' must be one of: " + ", ".join(Event.Category.values) + ".")
        cleaned["category"] = data["category"]
    if "starts_at" in data:
        cleaned["starts_at"] = parse_aware_datetime(data["starts_at"], "starts_at")
    if "price" in data:
        cleaned["price"] = parse_price(data["price"])
    if "seats_available" in data:
        cleaned["seats_available"] = parse_whole_number(data["seats_available"], "seats_available", 0)

    if partial and not cleaned:
        raise ApiError("No valid fields to update.")
    return cleaned