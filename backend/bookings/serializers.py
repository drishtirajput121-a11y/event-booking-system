def booking_to_dict(booking):
    event = booking.event
    return {
        "id": booking.id,
        "event": {
            "id": event.id,
            "code": event.code,
            "name": event.name,
            "venue": event.venue,
            "starts_at": event.starts_at.isoformat(),
        },
        "tickets": booking.tickets,
        "total_price": str(booking.total_price),
        "booked_at": booking.booked_at.isoformat(),
        "status": booking.status,
        "can_cancel": booking.can_be_cancelled,
    }