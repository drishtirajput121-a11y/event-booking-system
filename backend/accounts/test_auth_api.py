from unittest.mock import patch

from django.db import IntegrityError
from django.test import TestCase

from accounts.models import User
from accounts.tokens import create_token, decode_token

REGISTER_URL = "/api/auth/register"
LOGIN_URL = "/api/auth/login"
ME_URL = "/api/auth/me"
VALID = {"username": "alice", "email": "alice@example.com", "password": "pass12345"}


class RegisterTests(TestCase):
    def post(self, data):
        return self.client.post(REGISTER_URL, data, content_type="application/json")

    def test_register_creates_user(self):
        response = self.post(VALID)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["user"]["email"], "alice@example.com")
        self.assertTrue(User.objects.filter(username="alice").exists())

    def test_response_never_contains_password(self):
        response = self.post(VALID)
        self.assertNotIn("password", response.json()["user"])

    def test_cannot_register_as_admin(self):
        self.post({**VALID, "role": "admin", "is_superuser": True})
        user = User.objects.get(username="alice")
        self.assertEqual(user.role, User.Role.USER)
        self.assertFalse(user.is_superuser)

    def test_duplicate_email_rejected_ignoring_case(self):
        self.post(VALID)
        response = self.post({**VALID, "username": "other", "email": "ALICE@example.com"})
        self.assertEqual(response.status_code, 409)

    def test_duplicate_username_rejected(self):
        self.post(VALID)
        response = self.post({**VALID, "email": "other@example.com"})
        self.assertEqual(response.status_code, 409)

    def test_missing_fields_rejected(self):
        for field in VALID:
            with self.subTest(field=field):
                data = {k: v for k, v in VALID.items() if k != field}
                self.assertEqual(self.post(data).status_code, 400)

    def test_invalid_email_rejected(self):
        self.assertEqual(self.post({**VALID, "email": "nope"}).status_code, 400)

    def test_short_password_rejected(self):
        self.assertEqual(self.post({**VALID, "password": "short"}).status_code, 400)

    def test_invalid_json_rejected(self):
        response = self.client.post(REGISTER_URL, "not json", content_type="application/json")
        self.assertEqual(response.status_code, 400)

    def test_get_not_allowed(self):
        self.assertEqual(self.client.get(REGISTER_URL).status_code, 405)

    def test_race_condition_integrity_error_returns_409(self):
        with patch.object(User.objects, "create_user", side_effect=IntegrityError("duplicate")):
            response = self.post(VALID)
        self.assertEqual(response.status_code, 409)
        self.assertIn("error", response.json())


class LoginTests(TestCase):
    def setUp(self):
        User.objects.create_user(
            username="alice", email="alice@example.com", password="pass12345"
        )

    def post(self, data):
        return self.client.post(LOGIN_URL, data, content_type="application/json")

    def test_login_returns_valid_token(self):
        response = self.post({"email": "alice@example.com", "password": "pass12345"})
        self.assertEqual(response.status_code, 200)
        payload = decode_token(response.json()["token"])
        self.assertEqual(payload["user_id"], User.objects.get().id)

    def test_email_is_case_insensitive(self):
        response = self.post({"email": "ALICE@example.com", "password": "pass12345"})
        self.assertEqual(response.status_code, 200)

    def test_wrong_password_rejected(self):
        response = self.post({"email": "alice@example.com", "password": "wrong"})
        self.assertEqual(response.status_code, 401)

    def test_unknown_email_gets_same_error_as_wrong_password(self):
        wrong_pw = self.post({"email": "alice@example.com", "password": "wrong"})
        unknown = self.post({"email": "ghost@example.com", "password": "pass12345"})
        self.assertEqual(unknown.status_code, 401)
        self.assertEqual(unknown.json(), wrong_pw.json())

    def test_missing_credentials_rejected(self):
        self.assertEqual(self.post({}).status_code, 400)


class MeTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="alice", email="alice@example.com", password="pass12345"
        )

    def test_returns_current_user_without_password(self):
        token = create_token(self.user)
        response = self.client.get(ME_URL, HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual(response.status_code, 200)
        body = response.json()["user"]
        self.assertEqual(body["username"], "alice")
        self.assertEqual(body["email"], "alice@example.com")
        self.assertEqual(body["role"], "user")
        self.assertNotIn("password", body)

    def test_reflects_role_updates_from_database(self):
        token = create_token(self.user)
        User.objects.filter(pk=self.user.pk).update(role=User.Role.ADMIN)
        response = self.client.get(ME_URL, HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["user"]["role"], "admin")

    def test_requires_authentication(self):
        self.assertEqual(self.client.get(ME_URL).status_code, 401)

    def test_post_not_allowed(self):
        token = create_token(self.user)
        response = self.client.post(ME_URL, HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual(response.status_code, 405)