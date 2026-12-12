def event_to_dict(event):
    return {
        "id": event.id,
        "code": event.code,
        "name": event.name,
        "venue": event.venue,
        "category": event.category,
        "starts_at": event.starts_at.isoformat(),
        "price": str(event.price),
        "seats_available": event.seats_available,
        "is_sold_out": event.is_sold_out,
        "has_started": event.has_started,
    }