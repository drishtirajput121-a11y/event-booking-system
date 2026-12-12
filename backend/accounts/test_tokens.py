from datetime import timedelta
from unittest.mock import patch

from django.test import TestCase
from django.utils import timezone

from accounts.models import User
from accounts.tokens import InvalidToken, create_token, decode_token


class TokenTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="alice", email="alice@example.com", password="pass12345"
        )

    def test_token_round_trip_returns_user_id(self):
        token = create_token(self.user)
        payload = decode_token(token)
        self.assertEqual(payload["user_id"], self.user.id)

    def test_token_contains_role(self):
        token = create_token(self.user)
        self.assertEqual(decode_token(token)["role"], "user")

    def test_tampered_token_is_rejected(self):
        token = create_token(self.user) + "x"
        with self.assertRaises(InvalidToken):
            decode_token(token)

    def test_garbage_token_is_rejected(self):
        with self.assertRaises(InvalidToken):
            decode_token("not-a-token")

    def test_expired_token_is_rejected(self):
        past = timezone.now() - timedelta(days=2)
        with patch("accounts.tokens.timezone.now", return_value=past):
            token = create_token(self.user)
        with self.assertRaises(InvalidToken):
            decode_token(token)