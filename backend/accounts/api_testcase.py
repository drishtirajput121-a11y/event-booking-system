from django.test import TestCase

from accounts.models import User
from accounts.tokens import create_token


class ApiTestCase(TestCase):
    """Base class with helpers for calling the JSON API as a given user."""

    password = "pass12345"

    def make_user(self, username="alice", role=User.Role.USER):
        return User.objects.create_user(
            username=username,
            email=f"{username}@example.com",
            password=self.password,
            role=role,
        )

    def make_admin(self):
        return self.make_user("boss", User.Role.ADMIN)

    def auth(self, user):
        return {"HTTP_AUTHORIZATION": f"Bearer {create_token(user)}"}

    def call(self, method, url, data=None, user=None):
        """Send a JSON request (query params for GET), optionally as `user`."""
        extra = self.auth(user) if user else {}
        if method != "get":
            extra["content_type"] = "application/json"
        return getattr(self.client, method)(url, data, **extra)