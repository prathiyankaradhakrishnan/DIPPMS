from django.contrib.auth.models import User
from rest_framework import serializers
from .models import (
    IPAsset, ContactMessage, RenewalPayment, DocumentAccessLog,
    UserProfile, Notification, Comment, RenewalApproval, VerificationReport,
)


class VerificationReportSerializer(serializers.ModelSerializer):
    """Read-only — reports are only ever produced server-side by the AI
    Document Verification Assistant (see api/verification.py), never
    created or edited through this serializer via the API."""
    isAuthentic = serializers.BooleanField(source='is_authentic', read_only=True)
    extractedData = serializers.JSONField(source='extracted_data', read_only=True)
    fieldMatches = serializers.JSONField(source='field_matches', read_only=True)
    aiConfigured = serializers.BooleanField(source='ai_configured', read_only=True)
    modelUsed = serializers.CharField(source='model_used', read_only=True)
    triggeredBy = serializers.CharField(source='triggered_by.username', read_only=True, default=None)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = VerificationReport
        fields = [
            'id', 'result', 'confidence', 'isAuthentic', 'reason', 'issues',
            'extractedData', 'fieldMatches', 'aiConfigured', 'modelUsed',
            'triggeredBy', 'createdAt',
        ]
        read_only_fields = fields


class IPAssetSerializer(serializers.ModelSerializer):
    # Field names here match src/data/sampleAssets.js on the frontend exactly,
    # so the React app can consume this API with no reshaping required.
    id = serializers.CharField(source='asset_id', required=False, allow_blank=True)
    applicationNumber = serializers.CharField(source='application_number', required=False, allow_blank=True)
    filingDate = serializers.DateField(source='filing_date', required=False, allow_null=True)
    registrationDate = serializers.DateField(source='registration_date', required=False, allow_null=True)
    expiryDate = serializers.DateField(source='expiry_date', required=False, allow_null=True)
    # Read-only — which *account* uploaded this asset. Set server-side from
    # the authenticated request, never accepted from the client.
    uploadedBy = serializers.CharField(source='owner_user.username', read_only=True, default=None)
    # Editable — the *name* the submitter typed into the form. Required when
    # creating a new asset (see validate() below); optional on update so an
    # admin editing other fields isn't forced to retype it.
    uploaderName = serializers.CharField(source='uploader_name', required=False, allow_blank=True)
    # Soft-copy document (PDF/DOC/image scan of the patent, trademark, etc.).
    # Write-only: accepted on upload, but never echoed back as a raw path/URL.
    # There is no direct /media/ route for it — the only way to actually see
    # the file is through the short-lived signed-token endpoint below, which
    # re-checks ownership/admin status on every single view.
    document = serializers.FileField(required=False, allow_null=True, write_only=True)
    hasDocument = serializers.SerializerMethodField()
    renewalAmount = serializers.DecimalField(source='renewal_amount', max_digits=10, decimal_places=2, read_only=True)
    lastRenewedAt = serializers.DateTimeField(source='last_renewed_at', read_only=True)
    # Most recent AI Document Verification Assistant result for this asset
    # (null if verification hasn't run yet, e.g. old data). Full history
    # is available at GET /assets/{id}/verification-reports/.
    verification = serializers.SerializerMethodField()

    class Meta:
        model = IPAsset
        fields = [
            'id', 'title', 'type', 'status', 'jurisdiction',
            'applicationNumber', 'owner', 'uploadedBy', 'uploaderName',
            'filingDate', 'registrationDate', 'expiryDate',
            'description', 'document', 'hasDocument',
            'renewalAmount', 'lastRenewedAt', 'verification',
        ]

    def get_hasDocument(self, obj):
        return bool(obj.document)

    def get_verification(self, obj):
        latest = obj.verification_reports.first()  # Meta.ordering = -created_at
        return VerificationReportSerializer(latest).data if latest else None

    def validate(self, attrs):
        # Only enforced on create (self.instance is None) — editing an
        # existing asset without touching its document/uploader name
        # shouldn't be blocked by these.
        if self.instance is None:
            if not attrs.get('document'):
                raise serializers.ValidationError({
                    'document': (
                        'A supporting document is required — the AI Document '
                        'Verification Assistant has nothing to check without one.'
                    )
                })
            if not (attrs.get('uploader_name') or '').strip():
                raise serializers.ValidationError({
                    'uploaderName': 'Please enter the name of the person submitting this asset.'
                })
        return attrs

    def create(self, validated_data):
        # Let the model auto-generate asset_id if the frontend didn't send one.
        validated_data.pop('asset_id', None)
        return IPAsset.objects.create(**validated_data)


class RenewalPaymentSerializer(serializers.ModelSerializer):
    assetId = serializers.CharField(source='asset.asset_id', read_only=True)
    assetTitle = serializers.CharField(source='asset.title', read_only=True)
    newExpiryDate = serializers.DateField(source='new_expiry_date', read_only=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = RenewalPayment
        fields = ['id', 'assetId', 'assetTitle', 'amount', 'status', 'newExpiryDate', 'createdAt']


class DocumentAccessLogSerializer(serializers.ModelSerializer):
    assetId = serializers.CharField(source='asset.asset_id', read_only=True)
    assetTitle = serializers.CharField(source='asset.title', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True, default='(deleted user)')
    accessedAt = serializers.DateTimeField(source='accessed_at', read_only=True)
    ipAddress = serializers.CharField(source='ip_address', read_only=True)

    class Meta:
        model = DocumentAccessLog
        fields = ['id', 'assetId', 'assetTitle', 'username', 'action', 'ipAddress', 'accessedAt']


class RegisterSerializer(serializers.ModelSerializer):
    """
    Public "create account" form on the frontend posts here. Always creates
    a regular (non-admin) client account — is_staff/is_superuser can't be
    set from this endpoint.

    acceptedTerms is required (GDPR/compliance: we record *that* and *when*
    someone agreed, not just that they clicked past a checkbox silently).
    """
    password = serializers.CharField(write_only=True, min_length=6)
    confirmPassword = serializers.CharField(write_only=True, min_length=6)
    acceptedTerms = serializers.BooleanField(write_only=True, default=False)
    id = serializers.IntegerField(source='pk', read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'confirmPassword', 'acceptedTerms']

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError('That username is already taken.')
        return value

    def validate(self, data):
        if data['password'] != data['confirmPassword']:
            raise serializers.ValidationError({'confirmPassword': "Passwords don't match."})
        if not data.get('acceptedTerms'):
            raise serializers.ValidationError({'acceptedTerms': 'You must accept the Terms to create an account.'})
        return data

    def create(self, validated_data):
        from django.utils import timezone
        validated_data.pop('confirmPassword', None)
        validated_data.pop('acceptedTerms', None)
        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)
        UserProfile.objects.update_or_create(
            user=user,
            defaults={'terms_accepted_at': timezone.now(), 'terms_version': 'v1'},
        )
        return user


class MeSerializer(serializers.ModelSerializer):
    isAdmin = serializers.SerializerMethodField()
    role = serializers.SerializerMethodField()
    is2FAEnabled = serializers.SerializerMethodField()
    termsAcceptedAt = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['username', 'email', 'isAdmin', 'role', 'is2FAEnabled', 'termsAcceptedAt']

    def get_isAdmin(self, obj):
        return bool(obj.is_staff or obj.is_superuser)

    def get_role(self, obj):
        if obj.is_staff or obj.is_superuser:
            return 'admin'
        profile = getattr(obj, 'profile', None)
        return profile.role if profile else 'client'

    def get_is2FAEnabled(self, obj):
        profile = getattr(obj, 'profile', None)
        return bool(profile and profile.is_2fa_enabled)

    def get_termsAcceptedAt(self, obj):
        profile = getattr(obj, 'profile', None)
        return profile.terms_accepted_at if profile else None


class NotificationSerializer(serializers.ModelSerializer):
    assetId = serializers.CharField(source='asset.asset_id', read_only=True, default=None)
    isRead = serializers.BooleanField(source='is_read')
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = Notification
        fields = ['id', 'type', 'message', 'assetId', 'isRead', 'createdAt']


class CommentSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = Comment
        fields = ['id', 'username', 'body', 'createdAt']


class RenewalApprovalSerializer(serializers.ModelSerializer):
    assetId = serializers.CharField(source='asset.asset_id', read_only=True)
    assetTitle = serializers.CharField(source='asset.title', read_only=True)
    requestedBy = serializers.CharField(source='requested_by.username', read_only=True)
    decidedBy = serializers.CharField(source='decided_by.username', read_only=True, default=None)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    decidedAt = serializers.DateTimeField(source='decided_at', read_only=True)

    class Meta:
        model = RenewalApproval
        fields = ['id', 'assetId', 'assetTitle', 'requestedBy', 'decidedBy', 'amount', 'status', 'note', 'createdAt', 'decidedAt']


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ['name', 'email', 'message', 'created_at']
        read_only_fields = ['created_at']
