from django.db import IntegrityError
from django.test import TestCase

from accounts.models import User


class UserModelTests(TestCase):
    """Behaviour of the custom User model and its roles."""

    def test_new_user_defaults_to_user_role(self):
        user = User.objects.create_user(
            username="alice", email="alice@example.com", password="pass12345"
        )
        self.assertEqual(user.role, User.Role.USER)

    def test_regular_user_is_not_admin(self):
        user = User.objects.create_user(
            username="alice", email="alice@example.com", password="pass12345"
        )
        self.assertFalse(user.is_admin)

    def test_user_with_admin_role_is_admin(self):
        user = User.objects.create_user(
            username="boss",
            email="boss@example.com",
            password="pass12345",
            role=User.Role.ADMIN,
        )
        self.assertTrue(user.is_admin)

    def test_superuser_is_treated_as_admin(self):
        user = User.objects.create_superuser(
            username="root", email="root@example.com", password="pass12345"
        )
        self.assertTrue(user.is_admin)

    def test_password_is_hashed_not_stored_in_plain_text(self):
        user = User.objects.create_user(
            username="alice", email="alice@example.com", password="pass12345"
        )
        self.assertNotEqual(user.password, "pass12345")
        self.assertTrue(user.check_password("pass12345"))

    def test_email_must_be_unique(self):
        User.objects.create_user(
            username="alice", email="same@example.com", password="pass12345"
        )
        with self.assertRaises(IntegrityError):
            User.objects.create_user(
                username="bob", email="same@example.com", password="pass12345"
            )