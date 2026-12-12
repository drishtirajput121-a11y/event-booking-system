from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError
from django.http import JsonResponse

from accounts.decorators import jwt_required
from accounts.models import User
from accounts.tokens import create_token
from config.api import ApiError, api, parse_json_body

MIN_PASSWORD_LENGTH = 8
MAX_USERNAME_LENGTH = 150


def user_to_dict(user):
    return {"id": user.id, "username": user.username, "email": user.email, "role": user.role}


def _required_text(data, field):
    value = data.get(field)
    if not isinstance(value, str) or not value.strip():
        raise ApiError(f"'{field}' is required.")
    return value.strip()


@api("POST")
def register(request):
    """Create a regular user. The role can never be chosen by the caller."""
    data = parse_json_body(request)
    username = _required_text(data, "username")
    email = _required_text(data, "email").lower()
    password = data.get("password")

    if len(username) > MAX_USERNAME_LENGTH:
        raise ApiError("'username' is too long.")
    try:
        validate_email(email)
    except ValidationError:
        raise ApiError("Enter a valid email address.")
    if not isinstance(password, str) or len(password) < MIN_PASSWORD_LENGTH:
        raise ApiError(f"'password' must be at least {MIN_PASSWORD_LENGTH} characters.")

    if User.objects.filter(email__iexact=email).exists():
        raise ApiError("A user with this email already exists.", status=409)
    if User.objects.filter(username__iexact=username).exists():
        raise ApiError("This username is already taken.", status=409)

    try:
        user = User.objects.create_user(username=username, email=email, password=password)
    except IntegrityError:
        raise ApiError("A user with this email or username already exists.", status=409)
    return JsonResponse({"user": user_to_dict(user)}, status=201)


@api("POST")
def login(request):
    """Exchange email + password for a JWT."""
    data = parse_json_body(request)
    email, password = data.get("email"), data.get("password")
    if not isinstance(email, str) or not isinstance(password, str):
        raise ApiError("Email and password are required.")

    user = User.objects.filter(email__iexact=email.strip(), is_active=True).first()
    # Same message for unknown email and wrong password: don't reveal which emails exist.
    if user is None or not user.check_password(password):
        raise ApiError("Invalid email or password.", status=401)

    return JsonResponse({"token": create_token(user), "user": user_to_dict(user)})


@api("GET")
@jwt_required
def me(request):
    """Return the authenticated user's profile from the database."""
    return JsonResponse({"user": user_to_dict(request.user)})