class ContentSecurityPolicyMiddleware:
    """
    Adds a Content-Security-Policy header to every response. Deliberately a
    tiny hand-rolled middleware rather than a new pip dependency — this is a
    static header, no per-request computation needed.

    'unsafe-inline' is kept for style-src/script-src because the Vite/React
    frontend isn't using nonces — tighten this if you add a nonce-based CSP
    build step later.
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        response['Content-Security-Policy'] = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline'; "
            "style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data: blob:; "
            "connect-src 'self'; "
            "frame-ancestors 'none'; "
            "base-uri 'self'; "
            "form-action 'self'"
        )
        return response
