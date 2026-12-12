"""Small helpers shared by every API view (we use plain Django, not DRF)."""
import json
from functools import wraps

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

MAX_WHOLE_NUMBER = 1_000_000


class ApiError(Exception):
    """Raise anywhere inside a view to return a JSON error response."""

    def __init__(self, message, status=400):
        super().__init__(message)
        self.message = message
        self.status = status


def api(*methods):
    """Restrict a view to the given HTTP methods and turn ApiError into JSON.

    CSRF protection is switched off for these views: they authenticate with
    an Authorization header, never with cookies, so CSRF attacks don't apply.
    """

    def decorator(view):
        @wraps(view)
        def wrapper(request, *args, **kwargs):
            if request.method not in methods:
                return JsonResponse({"error": "Method not allowed."}, status=405)
            try:
                return view(request, *args, **kwargs)
            except ApiError as exc:
                return JsonResponse({"error": exc.message}, status=exc.status)

        return csrf_exempt(wrapper)

    return decorator


def parse_json_body(request):
    """Return the request body as a dict or raise a 400 ApiError."""
    try:
        data = json.loads(request.body or b"{}")
    except (json.JSONDecodeError, UnicodeDecodeError):
        raise ApiError("Request body must be valid JSON.")
    if not isinstance(data, dict):
        raise ApiError("Request body must be a JSON object.")
    return data


def parse_whole_number(value, field, minimum):
    """Accept only real JSON integers (not floats, strings or booleans)."""
    if (
        isinstance(value, bool)
        or not isinstance(value, int)
        or not minimum <= value <= MAX_WHOLE_NUMBER
    ):
        raise ApiError(f"'{field}' must be a whole number of at least {minimum}.")
    return value