from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),

    # Login/refresh now live in api/urls.py (LoginView + TokenRefreshView),
    # both still at api/token/ and api/token/refresh/ — same URLs as before,
    # but LoginView adds the 2FA challenge step and refresh has rotation +
    # blacklisting enabled via SIMPLE_JWT settings.
    path('api/', include('api.urls')),
]

# NOTE: uploaded documents are intentionally NOT served here via
# static(settings.MEDIA_URL, ...). That helper serves every file under
# MEDIA_ROOT to anyone who has the URL, with no login or ownership check —
# which is exactly the "anyone with the link can open it" problem. The
# only way to view a document is now api.views.AssetDocumentView, reached
# through api/assets/<id>/document-token/, which requires a valid JWT to
# obtain a token and re-checks ownership/admin status on every redemption.
