from functools import wraps

from accounts.models import User
from accounts.tokens import InvalidToken, decode_token
from config.api import ApiError


def _user_from_request(request):
    """Read 'Authorization: Bearer <jwt>' and return the active user, or None."""
    parts = request.headers.get("Authorization", "").split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    try:
        payload = decode_token(parts[1])
    except InvalidToken:
        return None
    return User.objects.filter(pk=payload.get("user_id"), is_active=True).first()


def jwt_required(view):
    """Reject the request with 401 unless it carries a valid token."""

    @wraps(view)
    def wrapper(request, *args, **kwargs):
        user = _user_from_request(request)
        if user is None:
            raise ApiError("Authentication required.", status=401)
        request.user = user
        return view(request, *args, **kwargs)

    return wrapper


def require_admin(user):
    """Raise 403 unless the user is an admin. The role is read from the DB, not the token."""
    if not user.is_admin:
        raise ApiError("Admin access required.", status=403)