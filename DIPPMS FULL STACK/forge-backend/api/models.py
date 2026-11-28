from decimal import Decimal

from django.conf import settings
from django.db import models


class IPAsset(models.Model):
    TYPE_CHOICES = [
        ('Patent', 'Patent'),
        ('Trademark', 'Trademark'),
        ('Copyright', 'Copyright'),
        ('Trade Secret', 'Trade Secret'),
        ('Design', 'Design'),
        ('Driving Licence', 'Driving Licence'),
        ('Domain Name', 'Domain Name'),
    ]

    STATUS_CHOICES = [
        ('Granted', 'Granted'),
        ('Registered', 'Registered'),
        ('Pending', 'Pending'),
        ('Under Review', 'Under Review'),
        # Set automatically by the AI Document Verification Assistant
        # immediately after submission — see api/verification.py. Never
        # chosen directly by a client on create; a client-supplied value
        # is always overwritten by the verification outcome.
        ('Verified', 'Verified'),
        ('Rejected', 'Rejected'),
        ('Expired', 'Expired'),
        ('Abandoned', 'Abandoned'),
    ]

    # Public-facing id, e.g. "IP-1001" — matches the frontend's id format.
    asset_id = models.CharField(max_length=20, unique=True, blank=True)

    title = models.CharField(max_length=255)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES)
    jurisdiction = models.CharField(max_length=255)
    application_number = models.CharField(max_length=100, blank=True, default='')
    owner = models.CharField(max_length=255, blank=True, default='')

    # Free-text name of the person who filled out and submitted this asset's
    # form — typed by whoever is uploading, distinct from `owner` (the IP's
    # legal owner, e.g. a company name) and from `owner_user` (the login
    # account, which may be shared/generic). Required on create, see
    # IPAssetSerializer.validate().
    uploader_name = models.CharField(max_length=255, blank=True, default='')

    # The account that uploaded this asset. Used to restrict non-admin users
    # to seeing only the assets they personally uploaded. Admin (staff/superuser)
    # accounts can see, edit, and delete every asset regardless of who uploaded it.
    owner_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='ip_assets',
    )
    filing_date = models.DateField(null=True, blank=True)
    registration_date = models.DateField(null=True, blank=True)
    expiry_date = models.DateField(null=True, blank=True)
    description = models.TextField(blank=True, default='')

    # Soft copy of the patent/trademark/etc. document (PDF, DOC, image scan...).
    # Optional — assets can exist without a file attached. This is never
    # served directly (no direct /media/ URL is routed) — it can only be
    # reached through the short-lived signed-token endpoint in views.py, so
    # a document is never viewable by anyone except its owner or an admin,
    # even if someone has a copy of the URL.
    document = models.FileField(upload_to='ip_documents/%Y/%m/', null=True, blank=True)

    # Estimated renewal cost. Used as the default amount pre-filled when an
    # owner requests a renewal through the manual approval chain (see
    # RenewalApproval below) — purely informational otherwise.
    renewal_amount = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True,
        help_text='Estimated renewal cost, used as the default amount on a manual renewal request.',
    )
    last_renewed_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.asset_id:
            count = IPAsset.objects.count()
            self.asset_id = f'IP-{1001 + count}'
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.asset_id} — {self.title}'


class RenewalPayment(models.Model):
    """
    A record of each renewal payment made after a RenewalApproval is
    approved. In production the `status`/`amount` here would be populated
    from a real payment provider's webhook, and this table would
    essentially mirror that provider's ledger for reporting purposes.
    """
    STATUS_CHOICES = [
        ('paid', 'Paid'),
        ('failed', 'Failed'),
    ]

    asset = models.ForeignKey(IPAsset, on_delete=models.CASCADE, related_name='renewal_payments')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='renewal_payments')
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='paid')
    new_expiry_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.asset.asset_id} renewal — {self.status} ({self.created_at:%Y-%m-%d})'


class DocumentAccessLog(models.Model):
    """
    Audit trail for the secure document viewer. Every time a signed
    view-token is issued, and every time it's actually redeemed to stream
    the file, a row is written here — so an admin can see exactly who
    opened which document and when (chain-of-custody style record).
    """
    ACTION_CHOICES = [
        ('token_issued', 'Token issued'),
        ('viewed', 'Document viewed'),
        ('denied', 'Access denied'),
    ]

    asset = models.ForeignKey(IPAsset, on_delete=models.CASCADE, related_name='access_logs')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name='document_access_logs')
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    accessed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-accessed_at']

    def __str__(self):
        who = self.user.username if self.user else 'unknown'
        return f'{who} — {self.action} — {self.asset.asset_id}'


class UserProfile(models.Model):
    """
    Extends the built-in User with role-based access control and TOTP-based
    2FA. Kept as a separate one-to-one table rather than a custom User model
    so none of the existing auth/login code has to change.
    """
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('attorney', 'Attorney'),
        ('paralegal', 'Paralegal'),
        ('finance', 'Finance'),
        ('client', 'Client'),
    ]

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='client')

    # TOTP secret (base32), only present once the user has started/finished
    # enrolling in 2FA. is_2fa_enabled flips true only after they've verified
    # a code against the secret, so a half-finished setup can't lock anyone out.
    totp_secret = models.CharField(max_length=32, blank=True, default='')
    is_2fa_enabled = models.BooleanField(default=False)

    # Simple inactivity-based session control, enforced in a piece of
    # middleware — not a Django setting, so it can be tuned per-account later.
    last_active_at = models.DateTimeField(null=True, blank=True)

    # GDPR-style consent tracking.
    terms_accepted_at = models.DateTimeField(null=True, blank=True)
    terms_version = models.CharField(max_length=20, blank=True, default='')

    # GDPR "right to erasure" — set when the account requests deletion;
    # deliberately not auto-processed (see UserDataDeletionRequestView).
    deletion_requested_at = models.DateTimeField(null=True, blank=True)

    # GDPR-style "please delete my data" request. Deliberately NOT an
    # automatic delete — a real deletion is destructive and irreversible,
    # so this just flags the account for an admin to action, with a
    # timestamped record of when the request was made.
    deletion_requested_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f'{self.user.username} profile ({self.role})'


class Notification(models.Model):
    """Bell-icon feed. Created by signals/helpers elsewhere (renewal due,
    comment posted, approval requested/decided, document accessed, etc.)."""
    TYPE_CHOICES = [
        ('renewal_due', 'Renewal due'),
        ('approval_requested', 'Approval requested'),
        ('approval_decided', 'Approval decided'),
        ('comment', 'New comment'),
        ('document_access', 'Document access'),
        ('system', 'System'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='system')
    message = models.CharField(max_length=500)
    asset = models.ForeignKey(IPAsset, null=True, blank=True, on_delete=models.CASCADE, related_name='notifications')
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.username} — {self.type}'


class Comment(models.Model):
    """In-app comment thread on an individual asset."""
    asset = models.ForeignKey(IPAsset, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='comments')
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f'{self.user.username} on {self.asset.asset_id}'


class RenewalApproval(models.Model):
    """
    Approval chain for renewal payments. Anyone can request a renewal
    payment for an asset they own, and a finance/admin user approves or
    rejects it before any RenewalPayment record is created — there is no
    automatic charging path in this app.
    """
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    asset = models.ForeignKey(IPAsset, on_delete=models.CASCADE, related_name='renewal_approvals')
    requested_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='renewal_requests')
    decided_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name='renewal_decisions')
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    note = models.CharField(max_length=500, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    decided_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.asset.asset_id} approval — {self.status}'


class VerificationReport(models.Model):
    """
    Immutable audit record produced by the automated AI Document
    Verification Assistant every time an IP asset's document is submitted
    or re-submitted (see api/verification.py for the actual pipeline).

    This is the only thing that ever sets an asset's status to Verified
    or Rejected — there is no manual-approval path for it, and no API
    endpoint lets a client create, edit, or delete a row here directly;
    rows only ever come from the server-side verification call itself.
    Kept forever (never overwritten) so a full history is available for
    later auditing, even across repeated re-uploads of the same asset.
    """
    RESULT_CHOICES = [
        ('verified', 'Verified'),
        ('rejected', 'Rejected'),
    ]

    asset = models.ForeignKey(IPAsset, on_delete=models.CASCADE, related_name='verification_reports')
    # Who triggered the run (i.e. who submitted/re-submitted the document).
    # Kept for the audit trail only — never used to authorize anything.
    triggered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL,
        related_name='verification_reports',
    )

    result = models.CharField(max_length=10, choices=RESULT_CHOICES)
    confidence = models.PositiveSmallIntegerField(default=0)  # 0-100
    is_authentic = models.BooleanField(default=False)
    reason = models.TextField(blank=True, default='')
    # Short human-readable issue strings, e.g. "Owner name does not match".
    issues = models.JSONField(default=list, blank=True)
    # What the AI actually read off the document (title, owner, dates, ...).
    extracted_data = models.JSONField(default=dict, blank=True)
    # Per-field true/false/null verdict comparing extracted vs form data.
    field_matches = models.JSONField(default=dict, blank=True)
    # False only when ANTHROPIC_API_KEY isn't set on the server — lets the
    # UI distinguish "AI reviewed this and rejected it" from "AI wasn't
    # available so this needs a human to look at it".
    ai_configured = models.BooleanField(default=True)
    model_used = models.CharField(max_length=100, blank=True, default='')

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.asset.asset_id} — {self.result} ({self.confidence}%)'


class ContactMessage(models.Model):
    name = models.CharField(max_length=255)
    email = models.EmailField()
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.name} <{self.email}>'
