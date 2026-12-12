from django.db import IntegrityError, transaction
from django.http import HttpResponse, JsonResponse
from django.utils import timezone

from accounts.decorators import jwt_required, require_admin
from config.api import ApiError, api, parse_json_body, parse_whole_number
from events.models import Event
from events.serializers import event_to_dict
from events.validators import VALID_CATEGORIES, clean_event_data, parse_date_bound, parse_price
from events.services import lock_event

def _code_taken(code, exclude_id=None):
    events = Event.objects.filter(code=code)
    if exclude_id is not None:
        events = events.exclude(pk=exclude_id)
    return events.exists()


@api("GET", "POST")
@jwt_required
def event_collection(request):
    """GET: upcoming events. POST: create an event (admin)."""
    if request.method == "POST":
        require_admin(request.user)
        data = clean_event_data(parse_json_body(request))
        if _code_taken(data["code"]):
            raise ApiError(f"An event with code '{data['code']}' already exists.", status=409)
        try:
            event = Event.objects.create(**data)
        except IntegrityError:
            raise ApiError(f"An event with code '{data['code']}' already exists.", status=409)
        return JsonResponse(event_to_dict(event), status=201)

    events = Event.objects.filter(starts_at__gt=timezone.now())
    return JsonResponse({"events": [event_to_dict(e) for e in events]})


@api("GET", "PUT", "DELETE")
@jwt_required
def event_detail(request, event_id):
    """GET: one event. PUT/DELETE: update or remove it (admin)."""
    if request.method != "GET":
        require_admin(request.user)
    event = Event.objects.filter(pk=event_id).first()
    if event is None:
        raise ApiError("Event not found.", status=404)

    if request.method == "GET":
        return JsonResponse(event_to_dict(event))
    if request.method == "DELETE":
        event.delete()  # also removes the event's bookings (CASCADE)
        return HttpResponse(status=204)

    data = clean_event_data(parse_json_body(request), partial=True)
    if "code" in data and _code_taken(data["code"], exclude_id=event.id):
        raise ApiError(f"An event with code '{data['code']}' already exists.", status=409)
    for field, value in data.items():
        setattr(event, field, value)
    try:
        event.save()
    except IntegrityError:
        raise ApiError(f"An event with code '{event.code}' already exists.", status=409)
    return JsonResponse(event_to_dict(event))


@api("GET")
@jwt_required
def event_search(request):
    """Filter upcoming events by name, venue, category, price range and date range."""
    params = request.GET
    events = Event.objects.filter(starts_at__gt=timezone.now())

    if params.get("name"):
        events = events.filter(name__icontains=params["name"].strip())
    if params.get("venue"):
        events = events.filter(venue__icontains=params["venue"].strip())
    if params.get("category"):
        if params["category"] not in VALID_CATEGORIES:
            raise ApiError("'category' must be one of: " + ", ".join(Event.Category.values) + ".")
        events = events.filter(category=params["category"])
    if params.get("min_price"):
        events = events.filter(price__gte=parse_price(params["min_price"], "min_price"))
    if params.get("max_price"):
        events = events.filter(price__lte=parse_price(params["max_price"], "max_price"))
    if params.get("date_from"):
        events = events.filter(
            starts_at__gte=parse_date_bound(params["date_from"], "date_from", end_of_day=False)
        )
    if params.get("date_to"):
        events = events.filter(
            starts_at__lte=parse_date_bound(params["date_to"], "date_to", end_of_day=True)
        )
    return JsonResponse({"events": [event_to_dict(e) for e in events]})


@api("POST")
@jwt_required
def add_seats(request, event_id):
    """Increase an event's available seats (admin)."""
    require_admin(request.user)
    seats = parse_whole_number(parse_json_body(request).get("seats"), "seats", 1)
    with transaction.atomic():
        event = lock_event(event_id)
        event.seats_available += seats
        event.save(update_fields=["seats_available"])
    return JsonResponse(event_to_dict(event))