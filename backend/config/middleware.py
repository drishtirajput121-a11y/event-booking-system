from django.conf import settings
from django.http import HttpResponse
from django.utils.cache import patch_vary_headers

CORS_ALLOW_METHODS = "GET, POST, PUT, DELETE, OPTIONS"
CORS_ALLOW_HEADERS = "Authorization, Content-Type"
CORS_PREFLIGHT_MAX_AGE = "86400"


class CorsMiddleware:
    """Attach CORS headers for configured frontend origins and handle OPTIONS preflight."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        origin = request.headers.get("Origin")
        allowed_origins = getattr(settings, "CORS_ALLOWED_ORIGINS", frozenset())
        is_allowed = bool(origin) and ("*" in allowed_origins or origin in allowed_origins)

        if request.method == "OPTIONS" and is_allowed:
            response = HttpResponse(status=204)
            response["Access-Control-Allow-Methods"] = CORS_ALLOW_METHODS
            response["Access-Control-Allow-Headers"] = CORS_ALLOW_HEADERS
            response["Access-Control-Max-Age"] = CORS_PREFLIGHT_MAX_AGE
            return self._attach_origin(response, origin)

        response = self.get_response(request)
        if is_allowed:
            return self._attach_origin(response, origin)
        return response

    @staticmethod
    def _attach_origin(response, origin):
        response["Access-Control-Allow-Origin"] = origin
        patch_vary_headers(response, ("Origin",))
        return response
