from config.api import ApiError
from events.models import Event


def lock_event(event_id):
    """Fetch an event and lock its row until the transaction ends. Raises 404 if missing."""
    event = Event.objects.select_for_update().filter(pk=event_id).first()
    if event is None:
        raise ApiError("Event not found.", status=404)
    return event