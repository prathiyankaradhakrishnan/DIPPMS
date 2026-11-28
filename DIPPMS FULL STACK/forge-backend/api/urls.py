from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    AssetDocumentView, AssistantQueryView, ContactMessageCreateView, DocumentAccessLogExportView,
    DocumentAccessLogListView, IPAssetViewSet, LoginView, MeView, NotificationDetailView,
    NotificationListView, RegisterView, RenewalApprovalDecideView, RenewalApprovalListView,
    RenewalPaymentListView, TwoFactorDisableView, TwoFactorSetupView,
    TwoFactorVerifyView, UserDataDeletionRequestView, UserDataExportView,
)
from rest_framework.routers import DefaultRouter

router = DefaultRouter()
router.register('assets', IPAssetViewSet, basename='asset')

urlpatterns = [
    path('contact/', ContactMessageCreateView.as_view(), name='contact-create'),
    path('register/', RegisterView.as_view(), name='register'),
    path('me/', MeView.as_view(), name='me'),
    path('assistant/', AssistantQueryView.as_view(), name='assistant'),
    path('renewal-payments/', RenewalPaymentListView.as_view(), name='renewal-payments'),
    path('document-access-logs/', DocumentAccessLogListView.as_view(), name='document-access-logs'),
    path('document-access-logs/export/', DocumentAccessLogExportView.as_view(), name='document-access-logs-export'),

    # --- Auth / 2FA ---
    # LoginView replaces simplejwt's stock TokenObtainPairView at the same
    # URL, adding the 2FA challenge step; refresh stays the stock view
    # (rotation/blacklisting is configured on it via SIMPLE_JWT settings).
    path('token/', LoginView.as_view(), name='token-obtain'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('2fa/setup/', TwoFactorSetupView.as_view(), name='2fa-setup'),
    path('2fa/verify/', TwoFactorVerifyView.as_view(), name='2fa-verify'),
    path('2fa/disable/', TwoFactorDisableView.as_view(), name='2fa-disable'),

    # --- Notifications ---
    path('notifications/', NotificationListView.as_view(), name='notifications'),
    path('notifications/<int:pk>/', NotificationDetailView.as_view(), name='notification-detail'),

    # --- Manual renewal-approval chain ---
    path('renewal-approvals/', RenewalApprovalListView.as_view(), name='renewal-approvals'),
    path('renewal-approvals/<int:pk>/decide/', RenewalApprovalDecideView.as_view(), name='renewal-approval-decide'),

    # --- GDPR-style account data export / deletion request ---
    path('account/data-export/', UserDataExportView.as_view(), name='account-data-export'),
    path('account/request-deletion/', UserDataDeletionRequestView.as_view(), name='account-request-deletion'),

    # Deliberately outside the /assets/ router (not JWT-header-based auth —
    # see AssetDocumentView's docstring for why).
    path('assets/<str:id>/document/', AssetDocumentView.as_view(), name='asset-document'),
    path('', include(router.urls)),
]
