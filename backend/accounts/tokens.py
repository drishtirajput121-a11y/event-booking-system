import jwt
from django.conf import settings
from django.utils import timezone
from datetime import timedelta


class InvalidToken(Exception):
    """Raised when a token is malformed, tampered with, or expired."""


def create_token(user):
    now = timezone.now()
    payload = {
        "user_id": user.id,
        "role": user.role,
        "iat": now,
        "exp": now + timedelta(hours=settings.JWT_EXPIRY_HOURS),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")


def decode_token(token):
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
    except jwt.PyJWTError as exc:
        raise InvalidToken(str(exc)) from exc