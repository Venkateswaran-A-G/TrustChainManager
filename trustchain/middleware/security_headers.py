from django.utils.deprecation import MiddlewareMixin


class SecurityHeadersMiddleware(MiddlewareMixin):
    """
    Adds security response headers to every response.

    Content-Security-Policy restricts what resources the page may load or
    connect to.  The most important directive here is ``connect-src 'self'``
    which prevents an XSS payload from exfiltrating data (e.g. stolen tokens)
    to an external origin.

    ``script-src 'self' 'unsafe-inline'`` is required because the current
    frontend uses inline onclick handlers extensively.  The ``'unsafe-inline'``
    allowance should be removed in a future refactor when event handlers are
    moved to addEventListener calls.
    """

    CSP = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline'; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data:; "
        "connect-src 'self'; "
        "object-src 'none'; "
        "frame-ancestors 'none'; "
        "form-action 'self'; "
        "base-uri 'self';"
    )

    def process_response(self, request, response):
        response["Content-Security-Policy"] = self.CSP
        response["X-Content-Type-Options"] = "nosniff"
        response["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response
