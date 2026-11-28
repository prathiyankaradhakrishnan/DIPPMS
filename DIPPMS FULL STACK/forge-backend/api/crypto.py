"""
Encryption-at-rest for uploaded IP documents (filings, certificates, etc.).
Uses `cryptography`'s Fernet (AES-128-CBC + HMAC, authenticated) — the one
new pip dependency this security pass adds. See requirements.txt.
"""
from cryptography.fernet import Fernet, InvalidToken
from django.conf import settings

# Every encrypted file is prefixed with this so we never try to double-encrypt
# (or decrypt) something already in the wrong state.
MAGIC_PREFIX = b'FGEV1:'


def _fernet():
    return Fernet(settings.DOCUMENT_ENCRYPTION_KEY)


def is_encrypted(data: bytes) -> bool:
    return data.startswith(MAGIC_PREFIX)


def encrypt_bytes(data: bytes) -> bytes:
    if is_encrypted(data):
        return data
    return MAGIC_PREFIX + _fernet().encrypt(data)


def decrypt_bytes(data: bytes) -> bytes:
    if not is_encrypted(data):
        return data  # tolerate pre-existing unencrypted files already on disk
    token = data[len(MAGIC_PREFIX):]
    try:
        return _fernet().decrypt(token)
    except InvalidToken:
        # Wrong/rotated key — fail closed rather than serving garbage bytes.
        raise
