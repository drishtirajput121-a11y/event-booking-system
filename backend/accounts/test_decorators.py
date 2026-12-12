from django.http import JsonResponse
from django.test import RequestFactory, TestCase

from accounts.decorators import jwt_required, require_admin
from accounts.models import User
from accounts.tokens import create_token
from config.api import ApiError, api
import json

@api("GET")
@jwt_required
def protected_view(request):
    return JsonResponse({"username": request.user.username})


class JwtRequiredTests(TestCase):
    def setUp(self):
        self.factory = RequestFactory()
        self.user = User.objects.create_user(
            username="alice", email="alice@example.com", password="pass12345"
        )

    def get(self, header=None):
        extra = {"HTTP_AUTHORIZATION": header} if header else {}
        return protected_view(self.factory.get("/x", **extra))

    def test_valid_token_sets_request_user(self):
        response = self.get(f"Bearer {create_token(self.user)}")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(json.loads(response.content)["username"], "alice")

    def test_missing_header_rejected(self):
        self.assertEqual(self.get().status_code, 401)

    def test_malformed_header_rejected(self):
        self.assertEqual(self.get("Token abc").status_code, 401)

    def test_invalid_token_rejected(self):
        self.assertEqual(self.get("Bearer garbage").status_code, 401)

    def test_token_of_deleted_user_rejected(self):
        token = create_token(self.user)
        self.user.delete()
        self.assertEqual(self.get(f"Bearer {token}").status_code, 401)

    def test_token_of_inactive_user_rejected(self):
        token = create_token(self.user)
        self.user.is_active = False
        self.user.save()
        self.assertEqual(self.get(f"Bearer {token}").status_code, 401)


class RequireAdminTests(TestCase):
    def test_regular_user_gets_403(self):
        user = User(username="a", role=User.Role.USER)
        with self.assertRaises(ApiError) as ctx:
            require_admin(user)
        self.assertEqual(ctx.exception.status, 403)

    def test_admin_passes(self):
        require_admin(User(username="b", role=User.Role.ADMIN))