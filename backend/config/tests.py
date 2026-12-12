from django.test import SimpleTestCase, override_settings


class CorsMiddlewareTests(SimpleTestCase):
    ALLOWED_ORIGIN = "http://localhost:5173"
    UNTRUSTED_ORIGIN = "https://evil.example.com"

    @override_settings(CORS_ALLOWED_ORIGINS=frozenset({ALLOWED_ORIGIN}))
    def test_preflight_options_for_allowed_origin_returns_204_with_cors_headers(self):
        response = self.client.options(
            "/api/events",
            HTTP_ORIGIN=self.ALLOWED_ORIGIN,
            HTTP_ACCESS_CONTROL_REQUEST_METHOD="POST",
            HTTP_ACCESS_CONTROL_REQUEST_HEADERS="Authorization, Content-Type",
        )
        self.assertEqual(response.status_code, 204)
        self.assertEqual(response["Access-Control-Allow-Origin"], self.ALLOWED_ORIGIN)
        self.assertIn("Authorization", response["Access-Control-Allow-Headers"])
        self.assertIn("Content-Type", response["Access-Control-Allow-Headers"])
        for method in ("GET", "POST", "PUT", "DELETE", "OPTIONS"):
            self.assertIn(method, response["Access-Control-Allow-Methods"])
        self.assertIn("Origin", response.get("Vary", ""))

    @override_settings(CORS_ALLOWED_ORIGINS=frozenset({ALLOWED_ORIGIN}))
    def test_preflight_options_for_untrusted_origin_omits_allow_origin(self):
        response = self.client.options(
            "/api/events",
            HTTP_ORIGIN=self.UNTRUSTED_ORIGIN,
            HTTP_ACCESS_CONTROL_REQUEST_METHOD="POST",
        )
        self.assertNotIn("Access-Control-Allow-Origin", response)

    @override_settings(CORS_ALLOWED_ORIGINS=frozenset({ALLOWED_ORIGIN}))
    def test_regular_api_response_includes_allow_origin_for_allowed_origin(self):
        response = self.client.get("/api/events", HTTP_ORIGIN=self.ALLOWED_ORIGIN)
        # Unauthenticated GET /api/events returns 401, which must still carry CORS headers
        # so the SPA can read the error response.
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response["Access-Control-Allow-Origin"], self.ALLOWED_ORIGIN)
        self.assertIn("Origin", response.get("Vary", ""))

    @override_settings(CORS_ALLOWED_ORIGINS=frozenset({ALLOWED_ORIGIN}))
    def test_regular_api_response_omits_allow_origin_for_untrusted_origin(self):
        response = self.client.get("/api/events", HTTP_ORIGIN=self.UNTRUSTED_ORIGIN)
        self.assertNotIn("Access-Control-Allow-Origin", response)

    @override_settings(CORS_ALLOWED_ORIGINS=frozenset({ALLOWED_ORIGIN}))
    def test_request_without_origin_header_omits_cors_headers(self):
        response = self.client.get("/api/events")
        self.assertNotIn("Access-Control-Allow-Origin", response)
