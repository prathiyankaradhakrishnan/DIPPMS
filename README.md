# DIPPMS
A full-stack Digital Intellectual Property Portfolio Management System (DIPPMS) built with React and Django REST Framework. Features IP asset registration, AI-powered document verification, secure document management, role-based access, renewal tracking, analytics, and notifications.
[README_DIPPMS.md](https://github.com/user-attachments/files/35971412/README_DIPPMS.md)
# Digital Intellectual Property Portfolio Management System (DIPPMS)

A full-stack web application for registering, organizing, monitoring, and managing digital intellectual property (IP) assets. DIPPMS provides a centralized portfolio for assets such as patents, trademarks, copyrights, trade secrets, designs, driving licences, and domain names, with role-based access, document verification, renewal tracking, and audit-friendly document access.

> **Project note:** The uploaded source code uses the internal project name **Forge** in some UI/backend labels and folder names. This README uses the project title **Digital Intellectual Property Portfolio Management System (DIPPMS)**. Update visible in-app branding separately if you want every screen to display DIPPMS.

## Table of contents

- [Overview](#overview)
- [Key features](#key-features)
- [Technology stack](#technology-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment configuration](#environment-configuration)
- [Demo accounts](#demo-accounts)
- [How the application works](#how-the-application-works)
- [API overview](#api-overview)
- [Security notes](#security-notes)
- [Build and deployment](#build-and-deployment)
- [Limitations and future improvements](#limitations-and-future-improvements)
- [Contributing](#contributing)
- [License](#license)

## Overview

Managing intellectual property involves keeping important information and supporting documents organized while monitoring filing status, ownership, jurisdiction, and renewal deadlines. When these records are scattered across spreadsheets and folders, it can become difficult to track the portfolio and control access to confidential documents.

DIPPMS addresses this by providing a centralized web-based system. Users can submit IP asset details and supporting documents, view their own portfolio, monitor renewal dates, and receive portfolio insights. Administrators have broader access to manage records and review system activity.

The application is built with a React frontend and a Django REST Framework backend. The backend currently uses SQLite by default.

## Key features

### 1. IP asset registration and portfolio management
- Create and maintain records for patents, trademarks, copyrights, trade secrets, designs, driving licences, and domain names.
- Store details such as asset title, type, status, jurisdiction, application number, owner, uploader, filing date, registration date, expiry date, description, and supporting document.
- Assign each record a public asset identifier, for example `IP-1001`.
- View portfolio records in a centralized registry.
- Support asset creation, viewing, updating, and deletion according to user permissions.

### 2. Role-based access
- Authenticated users can upload assets and view the assets associated with their account.
- Regular users cannot edit or delete portfolio records.
- Admin users can view and manage records across user accounts.
- The backend enforces permissions; access restrictions are not limited to hiding frontend controls.

### 3. AI-assisted document verification
- On asset submission, the backend can inspect supported PDF, DOCX, and image documents.
- The verification workflow compares information extracted from the document with the details entered in the asset form.
- The verification result considers authenticity signals, completeness, confidence, and important field matches.
- A verification report is retained for each verification run.
- The asset is marked as `Verified` or `Rejected` by the verification workflow.
- This feature uses the Anthropic API when `ANTHROPIC_API_KEY` is configured. Without a configured key, the verification workflow cannot perform the full AI check and reports that manual review is needed.

### 4. Renewal tracking and approvals
- Track expiry dates and identify assets that need renewal attention.
- View renewal information and portfolio statistics.
- Allow an asset owner to submit a renewal approval request.
- Allow authorized finance/admin users to approve or reject a request.
- Record renewal payment information after approval.
- The project does **not** automatically charge a payment method or integrate a live payment gateway.

### 5. Secure document viewing and access logs
- Uploaded documents are not intended to be exposed through permanent public media links.
- An authenticated user requests a short-lived signed viewing token.
- The backend checks whether the requester owns the asset or has administrator access.
- Document access events are recorded for audit purposes.
- Administrators can review document access logs.

### 6. Authentication and account security
- JWT-based authentication using Django REST Framework SimpleJWT.
- Token refresh endpoint.
- Optional time-based one-time password (TOTP) two-factor authentication endpoints.
- Login and assistant request throttling.
- Content Security Policy middleware and security-related Django settings.

### 7. Dashboard, analytics, and notifications
- Dashboard statistics for total assets, active/registered assets, assets needing attention, and pending records.
- Portfolio charts and registry views.
- Notification feed for relevant account and portfolio events.
- Admin-oriented views for client requests, approvals, and security information.

### 8. Portfolio assistant
- A floating assistant can answer portfolio questions using the signed-in user's asset information.
- When configured, the backend uses the Anthropic API to generate responses.
- The frontend includes local quick-answer fallbacks for selected portfolio questions if the AI service is unavailable or not configured.

### 9. Additional pages
- Home, About, FAQ, Contact, Terms, and Privacy pages.
- Login, registration, and admin login pages.
- Protected dashboard, portfolio, requests, and security pages.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, React Router, Vite, Recharts, JavaScript, CSS |
| Backend | Python, Django, Django REST Framework |
| Authentication | SimpleJWT, TOTP-based two-factor authentication |
| Database (current default) | SQLite |
| Document protection | Python Cryptography / Fernet |
| AI integration | Anthropic API (optional; requires an API key) |
| Document processing | python-docx and backend verification utilities |
| Spreadsheet export | openpyxl |
| Production application server | Gunicorn |

**Database clarification:** The provided backend settings configure SQLite (`db.sqlite3`). PostgreSQL is not configured in the uploaded source version. A PostgreSQL setup would require additional configuration and a database driver.

## Project structure

```text
DIPPMS/
├── README.md
├── forge-ui/
│   ├── public/
│   ├── src/
│   │   ├── api/                 # Frontend API client
│   │   ├── components/          # Shared UI and portfolio components
│   │   ├── context/             # Authentication, assets, and theme state
│   │   ├── data/                # Sample frontend data
│   │   ├── pages/               # Application pages
│   │   ├── styles/              # Global theme styles
│   │   └── utils/               # Portfolio helper functions
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
└── forge-backend/
    ├── api/
    │   ├── management/commands/ # Demo data seeding command
    │   ├── admin.py
    │   ├── crypto.py            # Document encryption helpers
    │   ├── middleware.py       # Security middleware
    │   ├── models.py            # Database models
    │   ├── permissions.py       # Access control
    │   ├── serializers.py
    │   ├── totp.py              # Two-factor authentication helpers
    │   ├── verification.py      # AI document verification
    │   ├── views.py
    │   └── urls.py
    ├── backend/
    │   ├── settings.py
    │   └── urls.py
    ├── .env.example
    ├── manage.py
    └── requirements.txt
```

## Getting started

### Prerequisites

Install the following before running the project:

- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
cd YOUR-REPOSITORY
```

Replace the URL with your GitHub repository URL.

### 2. Set up the backend

Open a terminal in the project root.

**Windows PowerShell:**

```powershell
cd forge-backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_assets
python manage.py runserver
```

**macOS / Linux:**

```bash
cd forge-backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_assets
python manage.py runserver
```

The backend will be available at:

`http://127.0.0.1:8000/`

The seed command creates demo users and sample IP assets for local testing. It does not need to be run in a production environment.

### 3. Set up the frontend

Open a **second terminal** from the project root:

```bash
cd forge-ui
npm install
```

Create a local environment file by copying `.env.example` to `.env.local`.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux:**

```bash
cp .env.example .env.local
```

The default API setting should be:

```env
VITE_API_BASE=http://localhost:8000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will normally be available at:

`http://localhost:5173/`

Keep both backend and frontend terminals running while using the local application.

### 4. Production frontend build

From the `forge-ui` folder:

```bash
npm run build
```

Vite creates the production build in the `dist/` directory. To preview it locally:

```bash
npm run preview
```

## Environment configuration

Do not commit real API keys, passwords, encryption keys, or production secrets to GitHub.

### Frontend

The frontend reads its backend API base URL from:

```env
VITE_API_BASE=http://localhost:8000/api
```

For deployment, change this to the URL of the deployed backend before building the frontend.

### Backend

The backend includes `.env.example` as a reference. Configure the corresponding environment variables in your local shell or deployment platform:

| Variable | Purpose |
|---|---|
| `SECRET_KEY` | Django secret key; use a strong private value |
| `DEBUG` | Set to `False` in production |
| `ALLOWED_HOSTS` | Comma-separated backend hostnames |
| `CORS_ALLOW_ALL` | Development CORS setting; disable broad access in production |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origins |
| `ANTHROPIC_API_KEY` | Optional key for AI assistant and document verification |
| `ANTHROPIC_MODEL` | Anthropic model identifier |
| `DOCUMENT_ENCRYPTION_KEY` | Fernet key used for uploaded-document encryption |
| `LOGIN_THROTTLE_RATE` | Login rate limit |
| `ASSISTANT_THROTTLE_RATE` | Assistant request rate limit |
| `INACTIVITY_TIMEOUT_MINUTES` | Optional inactivity timeout |
| `SECURE_SSL_REDIRECT` | Enable when deployed behind HTTPS |
| `SESSION_COOKIE_SECURE` | Secure session cookie setting |
| `CSRF_COOKIE_SECURE` | Secure CSRF cookie setting |
| `SECURE_HSTS_SECONDS` | HSTS duration for HTTPS deployments |

Generate a Fernet encryption key with:

```bash
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

Keep the same encryption key available for as long as encrypted documents need to be read. Losing or changing the key can make previously encrypted documents inaccessible.

## Demo accounts

The backend seed command currently creates these local demo accounts:

| Role | Username | Password |
|---|---|---|
| Administrator | `admin` | `admin123` |
| Regular member | `member` | `member123` |

**Security warning:** These are development/demo credentials only. Never use them on a public deployment. Change or remove demo accounts and use strong private passwords before hosting the application.

## How the application works

1. A user registers or signs in through the React interface.
2. The frontend communicates with the Django REST API.
3. The backend authenticates requests using JWT access tokens.
4. A user submits an IP asset record and, optionally, its supporting document.
5. The backend stores the record and runs the configured document verification workflow.
6. The verification outcome and report are stored for later review.
7. The user views their own portfolio, dashboard, renewal information, and notifications.
8. Administrators can manage records across accounts and access administrative audit information.
9. Renewal requests follow an approval process; a renewal record is created only after an authorized decision.

## API overview

The backend API is rooted at `/api/`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/register/` | Register an account |
| POST | `/api/token/` | Obtain JWT tokens / login |
| POST | `/api/token/refresh/` | Refresh an access token |
| GET | `/api/me/` | Get current account information |
| GET, POST | `/api/assets/` | List or create IP assets |
| GET, PUT, PATCH, DELETE | `/api/assets/{id}/` | Retrieve or manage an asset, subject to permissions |
| GET | `/api/assets/{id}/document-token/` | Request a short-lived document-view token |
| GET | `/api/assets/{id}/verification-reports/` | Read verification history |
| GET, POST | `/api/assets/{id}/comments/` | Read or add asset comments |
| POST | `/api/assets/{id}/request-renewal-approval/` | Request renewal approval |
| GET | `/api/renewal-approvals/` | List renewal approval requests |
| POST | `/api/renewal-approvals/{id}/decide/` | Approve or reject a renewal request |
| GET | `/api/renewal-payments/` | View renewal payment records |
| GET | `/api/notifications/` | List notifications |
| POST | `/api/assistant/` | Ask the portfolio assistant |
| POST | `/api/contact/` | Submit the contact form |
| GET | `/api/document-access-logs/` | View document access logs (authorized users) |

Most portfolio endpoints require:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

The `{id}` path parameter uses the asset's public identifier, such as `IP-1001`. See `forge-backend/api/urls.py` and `forge-backend/api/views.py` for the current endpoint implementation and permissions.

## Security notes

This repository is a development/academic project baseline, not a security-certified production service. Before deploying it publicly:

- Replace the development Django secret key.
- Set `DEBUG=False` and configure `ALLOWED_HOSTS`.
- Restrict CORS to the exact frontend domain.
- Replace demo accounts and passwords.
- Set a persistent, securely stored document encryption key.
- Use HTTPS and enable the appropriate secure cookie, SSL, and HSTS settings.
- Configure secure production storage and backups for uploaded documents and the database.
- Review authentication, authorization, file validation, rate limits, logging, and error handling.
- Never commit `.env` files or credentials.
- Review AI verification results before relying on them for legal or business decisions. AI output is an aid, not a legal determination.

## Build and deployment

The project is split into two deployable parts:

- **Frontend:** Build with `npm run build` inside `forge-ui`, then deploy the generated `dist/` directory to a static hosting provider.
- **Backend:** Deploy `forge-backend` to a Python-compatible hosting provider. The repository includes a `Procfile` and Gunicorn dependency.

Set the frontend API URL and backend environment variables in the hosting provider's configuration. Configure the production database and persistent document storage before accepting real user records. The checked-in backend configuration currently defaults to SQLite; production database configuration is a deployment task.

## Limitations and future improvements

Potential next steps for the project include:

- Configure PostgreSQL for production or multi-user hosted deployments.
- Add automated tests for authentication, role permissions, asset CRUD, verification, and renewals.
- Add deployment-specific storage for uploaded documents.
- Improve monitoring, backups, and audit-log retention.
- Integrate a real payment provider if online renewal payments are required.
- Add richer reporting and export options.
- Improve accessibility, responsive behavior, and user guidance.
- Add a review workflow for AI verification exceptions and unsupported document formats.

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Commit your changes with a clear message.
4. Push the branch and open a pull request describing the change.

## License

No license file was included with the supplied project archive. Add a `LICENSE` file and select a license before allowing others to reuse, modify, or distribute the project.
