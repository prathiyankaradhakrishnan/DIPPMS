from pathlib import Path
from datetime import timedelta
import os

BASE_DIR = Path(__file__).resolve().parent.parent

# Demo-only secret key — replace before any real deployment.
# Set SECRET_KEY in your environment for production; this default only
# applies when it's unset (local/dev).
SECRET_KEY = os.environ.get('SECRET_KEY', 'django-insecure-forge-demo-key-change-me')

DEBUG = os.environ.get('DEBUG', 'True') == 'True'

ALLOWED_HOSTS = [h for h in os.environ.get('ALLOWED_HOSTS', 'localhost,127.0.0.1').split(',') if h]

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    'rest_framework',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',

    'api',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
    # Adds a Content-Security-Policy header to every response — see
    # api/middleware.py. Plain stdlib, no new pip dependency.
    'api.middleware.ContentSecurityPolicyMiddleware',
]

ROOT_URLCONF = 'backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'backend.wsgi.application'

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

STATIC_URL = 'static/'
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# --- Uploaded files (patent/trademark document soft copies) ---
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'
# Demo-only — 10MB cap on any single uploaded document.
DATA_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024
FILE_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024

# --- CORS: allow the Vite dev server to call this API ---
# Wide open for local development/demo — avoids failures if Vite picks a
# different port (5174, etc.) when 5173 is already in use. For a real
# deployment, set CORS_ALLOW_ALL=False and CORS_ALLOWED_ORIGINS (comma
# separated) to your actual frontend URL(s).
CORS_ALLOW_ALL_ORIGINS = os.environ.get('CORS_ALLOW_ALL', 'True') == 'True'
CORS_ALLOWED_ORIGINS = [
    o for o in os.environ.get(
        'CORS_ALLOWED_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173'
    ).split(',') if o
]

# --- DRF ---
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    # IsAuthenticatedAndActive is a drop-in superset of IsAuthenticated — it
    # only *adds* behavior when INACTIVITY_TIMEOUT_MINUTES is set below, so
    # this doesn't change anything for existing views out of the box.
    'DEFAULT_PERMISSION_CLASSES': (
        'api.permissions.IsAuthenticatedAndActive',
    ),
    'DEFAULT_THROTTLE_CLASSES': (
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.UserRateThrottle',
    ),
    'DEFAULT_THROTTLE_RATES': {
        'anon': '100/hour',
        'user': '1000/hour',
        # Brute-force protection: login attempts per IP, assistant-endpoint
        # calls per account. See LoginRateThrottle/AssistantRateThrottle.
        'login': os.environ.get('LOGIN_THROTTLE_RATE', '5/min'),
        'assistant': os.environ.get('ASSISTANT_THROTTLE_RATE', '20/min'),
    },
}

# --- Session / token inactivity control ---
# 0 (default) = disabled, matching current behavior exactly. Set e.g. to 30
# to force re-login after 30 minutes of no API activity, even if the JWT
# itself hasn't expired yet.
INACTIVITY_TIMEOUT_MINUTES = int(os.environ.get('INACTIVITY_TIMEOUT_MINUTES', '0'))

# --- Encryption at rest for uploaded documents (see api/crypto.py) ---
# Must be a valid Fernet key (32 url-safe base64-encoded bytes). Generate one
# with: python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
# and set it as DOCUMENT_ENCRYPTION_KEY in your environment before real use —
# this default is demo-only and is NOT stable across restarts in a real deploy.
import base64 as _base64
DOCUMENT_ENCRYPTION_KEY = os.environ.get(
    'DOCUMENT_ENCRYPTION_KEY',
    # Demo-only fallback so the app runs out of the box. Generate a real one
    # with: python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
    # and set DOCUMENT_ENCRYPTION_KEY before any real deployment — if this
    # key ever changes, previously-encrypted documents can no longer be read.
    _base64.urlsafe_b64encode(b'forge-demo-key-32-bytes-long!!!!').decode(),
)

# --- Security headers ---
# HSTS/SSL-redirect are opt-in via env because they actively break plain-http
# local development if left on by default — turn these on once you're
# actually serving over HTTPS.
SECURE_SSL_REDIRECT = os.environ.get('SECURE_SSL_REDIRECT', 'False') == 'True'
SECURE_HSTS_SECONDS = int(os.environ.get('SECURE_HSTS_SECONDS', '0'))
SECURE_HSTS_INCLUDE_SUBDOMAINS = SECURE_HSTS_SECONDS > 0
SECURE_HSTS_PRELOAD = SECURE_HSTS_SECONDS > 0
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = 'same-origin'
X_FRAME_OPTIONS = 'DENY'
SESSION_COOKIE_SECURE = os.environ.get('SESSION_COOKIE_SECURE', 'False') == 'True'
CSRF_COOKIE_SECURE = os.environ.get('CSRF_COOKIE_SECURE', 'False') == 'True'

# --- Forge Assistant (AI dock) ---
# Set this in your environment to enable real AI-generated answers:
#   export ANTHROPIC_API_KEY=sk-ant-...          (macOS/Linux)
#   $env:ANTHROPIC_API_KEY = "sk-ant-..."         (Windows PowerShell)
# If unset, the /api/assistant/ endpoint still works but replies with a
# canned "not configured" message instead of calling the model.
ANTHROPIC_API_KEY = os.environ.get('ANTHROPIC_API_KEY', '').strip()
ANTHROPIC_MODEL = os.environ.get('ANTHROPIC_MODEL', 'claude-sonnet-4-6').strip()

# --- Simple JWT ---
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=1),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    # Rotation + blacklisting: every refresh issues a brand new refresh
    # token and immediately blacklists the old one, so a stolen refresh
    # token is only usable once before it stops working.
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
}
