from django.http import JsonResponse

from accounts.decorators import jwt_required
from bookings.models import Booking
from bookings.serializers import booking_to_dict
from bookings.services import book_tickets, cancel_booking
from config.api import api, parse_json_body


@api("POST")
@jwt_required
def book_event(request, event_id):
    data = parse_json_body(request)
    booking = book_tickets(request.user, event_id, data.get("tickets"))
    return JsonResponse(booking_to_dict(booking), status=201)


@api("GET")
@jwt_required
def my_bookings(request):
    bookings = Booking.objects.filter(user=request.user).select_related("event")
    return JsonResponse({"bookings": [booking_to_dict(b) for b in bookings]})


@api("POST")
@jwt_required
def cancel(request, booking_id):
    booking = cancel_booking(request.user, booking_id)
    return JsonResponse(booking_to_dict(booking))