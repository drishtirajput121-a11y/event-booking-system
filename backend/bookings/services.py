from django.db import transaction

from bookings.models import Booking
from config.api import ApiError, parse_whole_number
from events.models import Event
from events.services import lock_event


@transaction.atomic
def book_tickets(user, event_id, tickets):
    """Reserve tickets. The event row is locked so two buyers can't oversell it."""
    tickets = parse_whole_number(tickets, "tickets", 1)

    event = lock_event(event_id)
    if event.has_started:
        raise ApiError("This event has already started and can no longer be booked.")
    if event.is_sold_out:
        raise ApiError("This event is sold out.")
    if tickets > event.seats_available:
        raise ApiError(f"Only {event.seats_available} seat(s) available.")

    event.seats_available -= tickets
    event.save(update_fields=["seats_available"])
    return Booking.objects.create(
        user=user, event=event, tickets=tickets, total_price=event.price * tickets
    )


@transaction.atomic
def cancel_booking(user, booking_id):
    """Cancel the user's own booking before the event starts and free its seats."""
    booking = Booking.objects.select_for_update().filter(pk=booking_id).first()
    if booking is None:
        raise ApiError("Booking not found.", status=404)
    if booking.user_id != user.id:
        raise ApiError("You can only cancel your own bookings.", status=403)
    if booking.status == Booking.Status.CANCELLED:
        raise ApiError("This booking is already cancelled.", status=409)

    event = Event.objects.select_for_update().get(pk=booking.event_id)
    if event.has_started:
        raise ApiError("This event has already started; the booking can't be cancelled.")

    event.seats_available += booking.tickets
    event.save(update_fields=["seats_available"])
    booking.status = Booking.Status.CANCELLED
    booking.save(update_fields=["status"])
    return booking