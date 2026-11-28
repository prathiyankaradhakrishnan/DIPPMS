"""
Pure-stdlib TOTP (RFC 6238) helper — no new pip dependency required.
Compatible with Google Authenticator, Authy, 1Password, etc.
"""
import base64
import hashlib
import hmac
import os
import struct
import time
import urllib.parse


def generate_secret(num_bytes=10):
    """Base32 secret, no padding — what gets shown to the user / put in the QR code."""
    return base64.b32encode(os.urandom(num_bytes)).decode('utf-8').rstrip('=')


def _hotp(secret, counter, digits=6):
    padded = secret + '=' * ((8 - len(secret) % 8) % 8)
    key = base64.b32decode(padded, casefold=True)
    msg = struct.pack('>Q', counter)
    digest = hmac.new(key, msg, hashlib.sha1).digest()
    offset = digest[-1] & 0x0F
    code = (struct.unpack('>I', digest[offset:offset + 4])[0] & 0x7FFFFFFF) % (10 ** digits)
    return str(code).zfill(digits)


def totp_now(secret, digits=6, period=30, for_time=None):
    counter = int((for_time if for_time is not None else time.time()) // period)
    return _hotp(secret, counter, digits)


def verify_totp(secret, code, digits=6, period=30, valid_window=1):
    """valid_window=1 accepts the previous/current/next 30s step, to tolerate
    clock drift between the server and the user's phone."""
    if not secret or not code:
        return False
    code = str(code).strip().replace(' ', '')
    now = time.time()
    for step in range(-valid_window, valid_window + 1):
        candidate = totp_now(secret, digits, period, now + step * period)
        if hmac.compare_digest(candidate, code):
            return True
    return False


def provisioning_uri(secret, account_name, issuer='Forge IP Platform'):
    """otpauth:// URI — render this as a QR code on the frontend."""
    label = urllib.parse.quote(f'{issuer}:{account_name}')
    query = urllib.parse.urlencode({'secret': secret, 'issuer': issuer, 'digits': 6, 'period': 30})
    return f'otpauth://totp/{label}?{query}'
