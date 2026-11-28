from django.contrib import admin
from .models import (
    Comment, ContactMessage, DocumentAccessLog, IPAsset, Notification,
    RenewalApproval, RenewalPayment, UserProfile, VerificationReport,
)


@admin.register(IPAsset)
class IPAssetAdmin(admin.ModelAdmin):
    list_display = ('asset_id', 'title', 'type', 'status', 'jurisdiction', 'expiry_date', 'owner_user')
    list_filter = ('type', 'status')
    search_fields = ('title', 'asset_id', 'application_number')


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'created_at')
    readonly_fields = ('created_at',)


@admin.register(RenewalPayment)
class RenewalPaymentAdmin(admin.ModelAdmin):
    list_display = ('asset', 'user', 'amount', 'status', 'new_expiry_date', 'created_at')
    list_filter = ('status',)
    readonly_fields = ('created_at',)


@admin.register(DocumentAccessLog)
class DocumentAccessLogAdmin(admin.ModelAdmin):
    list_display = ('asset', 'user', 'action', 'ip_address', 'accessed_at')
    list_filter = ('action',)
    readonly_fields = ('accessed_at',)


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'is_2fa_enabled', 'terms_accepted_at', 'deletion_requested_at')
    list_filter = ('role', 'is_2fa_enabled')
    search_fields = ('user__username', 'user__email')
    readonly_fields = ('totp_secret',)


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'type', 'message', 'is_read', 'created_at')
    list_filter = ('type', 'is_read')
    readonly_fields = ('created_at',)


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ('asset', 'user', 'created_at')
    readonly_fields = ('created_at',)


@admin.register(RenewalApproval)
class RenewalApprovalAdmin(admin.ModelAdmin):
    list_display = ('asset', 'requested_by', 'amount', 'status', 'decided_by', 'created_at')
    list_filter = ('status',)
    readonly_fields = ('created_at', 'decided_at')


@admin.register(VerificationReport)
class VerificationReportAdmin(admin.ModelAdmin):
    # Every field is read-only here too — this table is an audit trail
    # produced only by api/verification.py, never hand-edited, even by an
    # admin, through the Django admin site.
    list_display = ('asset', 'result', 'confidence', 'is_authentic', 'ai_configured', 'created_at')
    list_filter = ('result', 'ai_configured')
    search_fields = ('asset__asset_id', 'asset__title', 'reason')
    readonly_fields = [f.name for f in VerificationReport._meta.fields]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
