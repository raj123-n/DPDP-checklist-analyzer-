# PrivacyGuard — DPDP Compliance & AI Governance Platform

![PrivacyGuard Banner](https://img.shields.io/badge/Compliance-DPDP%20Act%202023-indigo?style=for-the-badge)
![AI Governance](https://img.shields.io/badge/AI%20Governance-ISO%2F举42001%20%7C%20NITI%20Aayog-cyan?style=for-the-badge)
![Database](https://img.shields.io/badge/Database-MongoDB%20(Dedicated)-emerald?style=for-the-badge)
![Stack](https://img.shields.io/badge/FullStack-React%2019%20%2B%20Node.js%20TypeScript-blue?style=for-the-badge)

**PrivacyGuard** is an enterprise-grade full-stack compliance management and responsible AI governance platform. It is engineered specifically for organizations to assess, monitor, remediate, document, and audit their readiness under India's **Digital Personal Data Protection Act, 2023 (DPDP Act)** and global **Responsible AI Governance Standards** (NITI Aayog Framework, EU AI Act, and ISO/IEC 42001).

---

## Table of Contents

1. [Key Features & Platform Modules](#key-features--platform-modules)
2. [Architecture & Technology Stack](#architecture--technology-stack)
3. [Connecting a Separate MongoDB Database](#connecting-a-separate-mongodb-database)
4. [Step-by-Step Guide to Run the Platform](#step-by-step-guide-to-run-the-platform)
5. [Default User Credentials for Testing](#default-user-credentials-for-testing)
6. [Detailed Explanation of All Functions & Modules](#detailed-explanation-of-all-functions--modules)
7. [API Endpoint Documentation](#api-endpoint-documentation)
8. [Troubleshooting & FAQ](#troubleshooting--faq)

---

## Key Features & Platform Modules

- **56 DPDP Act Statutory Controls**: Fully mapped against the official Gazette provisions of the DPDP Act 2023, CERT-In Cyber Security Directions, and sectoral guidelines (RBI, SEBI).
- **24 Responsible AI Governance Controls**: Covering model inventory, algorithmic bias auditing, explainability (SHAP/LIME), Human-in-the-Loop (HITL) oversight, prompt injection defense, and foundation model vendor risk.
- **Dedicated Database Architecture**: Seamlessly connects to a separate, isolated MongoDB database (`privacyguard_dpdp`) with automated indexes, migrations, and seeding scripts.
- **Executive Readiness Scorecards**: Dual radial progress gauges calculating real-time percentage readiness across statutory categories.
- **Interactive 5x5 Risk Heatmap**: Likelihood vs. Impact matrix prioritizing critical statutory and operational exposures.
- **Remediation Task Kanban Board**: Work management board organizing tasks across engineering, legal, data science, and security teams.
- **Evidence Vault**: Secure repository linking verified audit proof (board resolutions, KMS configs, bilingual notice copies) directly to controls.
- **Legal Reference Library**: Authoritative statutory citations and summaries with official Gazette links.
- **PrivacyGuard AI Compliance Advisor**: Interactive chat assistant providing clause interpretation, bilingual notice phrasing, and prompt safety guidance.
- **Printable Executive Audit Reports**: One-click printable PDF view and CSV/Excel export for board committees and regulators.

---

## Architecture & Technology Stack

```
DPDP/privacyguard/
├── backend/                  # Node.js + Express + TypeScript Backend
│   ├── src/
│   │   ├── config/           # Database connection & environment configuration
│   │   ├── middleware/       # Auth (JWT), RBAC, Error Handling, Audit Logger
│   │   ├── models/           # Mongoose schemas (User, Org, Assessment, Controls, etc.)
│   │   ├── modules/          # Domain routes & controllers (Auth, Controls, Risks, Tasks, AI)
│   │   ├── seeds/            # Database seed script & 80 statutory controls
│   │   └── server.ts         # Server bootstrap & security middleware
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                 # React 19 + TypeScript + Vite Frontend
│   ├── src/
│   │   ├── components/       # Layout components (Navbar, Sidebar)
│   │   ├── data/             # Initial mock state & statutory data
│   │   ├── services/         # API service with offline fallback
│   │   ├── types/            # TypeScript interfaces
│   │   ├── views/            # 11 interactive application screens
│   │   ├── App.tsx           # Main application state orchestrator
│   │   └── index.css         # Glassmorphism design system
│   ├── package.json
│   └── vite.config.ts
│
├── .env                      # Root environment configuration
└── README.md                 # Platform documentation
```

### Technology Highlights

- **Backend**: Node.js 20+, Express 4, TypeScript 5, Mongoose 8, Argon2id, JSON Web Tokens (JWT), Helmet, Morgan, Winston.
- **Database**: MongoDB (Local standalone service or MongoDB Atlas cloud cluster).
- **Frontend**: React 19, TypeScript, Vite 8, Lucide React icons, Vanilla CSS design tokens.
- **Security**: Strict CORS policy, HTTP-only cookie authentication, rate limiting, and password hashing via Argon2id.

---

## Connecting a Separate MongoDB Database

PrivacyGuard connects to an isolated, dedicated MongoDB database so that your compliance audit records and personal data inventories do not mix with other application databases.

### 1. Dedicated Local MongoDB Database (Recommended for Local Dev)

If you have MongoDB installed locally (e.g., MongoDB Community Server or MongoDB Windows Service running on port `27017`):

1. Open `backend/.env` (or copy from `backend/.env.example`).
2. Set the `MONGODB_URI` to point to a separate database name such as `privacyguard_dpdp`:

```env
# Dedicated separate database in local MongoDB:
MONGODB_URI=mongodb://localhost:27017/privacyguard_dpdp
```

3. When the backend initializes or the seed script runs, MongoDB will automatically create the dedicated `privacyguard_dpdp` database with all required collections and indexes.

### 2. Dedicated MongoDB Atlas Cloud Database

If you wish to host your dedicated database on MongoDB Atlas:

1. Create a free or dedicated cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user (e.g., `pg_admin`) and whitelist your IP address (or allow `0.0.0.0/0` during development).
3. Obtain your connection string and specify the database name `privacyguard_dpdp` in the URI path:

```env
# Dedicated separate database in MongoDB Atlas:
MONGODB_URI=mongodb+srv://pg_admin:YourStrongPassword123@cluster0.mongodb.net/privacyguard_dpdp?retryWrites=true&w=majority
```

4. Place this connection string inside `backend/.env`.

---

## Step-by-Step Guide to Run the Platform

Follow these steps to set up and run both the backend and frontend on your machine.

### Prerequisites

- **Node.js**: v18.0.0 or higher (v20 / v22 recommended).
- **npm**: v9.0.0 or higher.
- **MongoDB**: Active local service on `localhost:27017` or a MongoDB Atlas cloud URI.

---

### Step 1: Backend Setup & Seeding

1. Open your terminal and navigate to the backend directory:

```powershell
cd d:\DPDP\privacyguard\backend
```

2. Install dependencies:

```powershell
npm install
```

3. Configure the environment:
Ensure `d:\DPDP\privacyguard\backend\.env` exists (a pre-configured one is already created). Verify that `MONGODB_URI` points to your separate database:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/privacyguard_dpdp
JWT_SECRET=super_secret_jwt_dpdp_compliance_guard_token_2026_key_secure_987654321
JWT_REFRESH_SECRET=super_secret_refresh_jwt_dpdp_compliance_guard_token_2026_key_secure_123456789
SUPER_ADMIN_EMAIL=admin@privacyguard.io
SUPER_ADMIN_PASSWORD=Admin@123!ChangeMe
```

4. **Seed the Dedicated Database**:
Run the seed command to automatically create the database, seed all 80 controls, setup the default organization, and create the Super Admin user:

```powershell
npm run seed
```

*Expected output:*
```
[info]: MongoDB connected: localhost
[info]: Seeding 28 DPDP compliance controls...
[info]: Successfully seeded 28 DPDP controls.
[info]: Seeding 24 AI governance controls...
[info]: Successfully seeded 24 AI governance controls.
[info]: Super Admin ready: admin@privacyguard.io (super_admin)
[info]: ✓ PRIVACYGUARD SEED COMPLETED SUCCESSFULLY!
[info]: ✓ Dedicated MongoDB Database: mongodb://localhost:27017/privacyguard_dpdp
```

5. **Start the Backend API Server**:

For development (hot-reload):
```powershell
npm run dev
```

Or build and run production mode:
```powershell
npm run build
npm start
```

*The API server will listen on `http://localhost:5000`.* Verify health check at `http://localhost:5000/health`.

---

### Step 2: Frontend Setup & Launch

1. In a new terminal window, navigate to the frontend directory:

```powershell
cd d:\DPDP\privacyguard\frontend
```

2. Install dependencies:

```powershell
npm install
```

3. Start the Vite development server:

```powershell
npm run dev
```

4. Open your web browser and navigate to:
```
http://localhost:5173
```

*The application will open displaying the Executive Dashboard with live connections to the backend API and dedicated MongoDB database.*

---

## Default User Credentials for Testing

The database seed script automatically creates pre-configured user accounts:

| Role | Email Address | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@privacyguard.io` | `Admin@123!ChangeMe` | Full platform control, audit logs, user management |
| **Compliance Officer** | `compliance@privacyguard.io` | `Manager@123!ChangeMe` | Assess controls, assign tasks, review evidence |

---

## Detailed Explanation of All Functions & Modules

### 1. Executive Dashboard & One-Click Scanner (`/dashboard`)
- **Dual Readiness Gauges**: Real-time visual progress calculating DPDP Act statutory compliance and Responsible AI governance maturity.
- **⚡ One-Click Compliance & Gap Scanner ("⚡ Run Compliance & Gap Scan")**:
  - Click the **"⚡ Run Compliance & Gap Scan"** button in the dashboard or checklists to perform an instant full-framework automated audit.
  - **Animated Multi-Stage Audit**: Scans Data Fiduciary Governance, Notices, DSAR pipelines, CERT-In cybersecurity controls, and AI ethics matrices.
  - **Official GlobalDPO.ai Readiness Score (`/28`)**:
    - 🟢 **22 – 28 : Ready** (Statutorily compliant, robust audit defensibility)
    - 🟡 **15 – 21 : In Progress** (Partial compliance, active remediation needed)
    - 🔴 **0 – 14 : Needs Attention** (Critical statutory liability, immediate action required)
  - **Comprehensive Gap Diagnostic Report**:
    - **WHY It Is Incomplete**: Pinpoints the failure mode, regulatory violation, and statutory penalty liability (e.g., Section 33 penalties up to ₹250 Crores).
    - **HOW To Complete It**: Step-by-step instructions, standard operating procedures, and specific technical controls.
    - **Required Evidence**: Explicit list of audit artifacts required to prove compliance.
    - **Quick-Action Resolution**: Click **"Mark as Completed (Yes)"** directly inside the scanner report to instantly fulfill the item and update your score in real time.
- **Pillar Performance Breakdown**: Progress bars tracking performance across statutory areas (Data Fiduciary Governance, Notice & Consent, Data Principal Rights, Security Safeguards, Children's Data Protections, Cross-Border Transfers).
- **High & Critical Risk Callouts**: Immediate visibility into unresolved high-severity vulnerabilities with direct links to remediation plans.

### 2. DPDP Act 2023 Checklist (`/dpdp_checklist`)
- **Statutory Controls**: Controls derived from the official provisions of the DPDP Act 2023.
- **Interactive Status Toggles**: Update status to `Yes (Implemented)`, `In Progress`, `No (Missing)`, or `N/A`.
- **Expandable Deep Dive**:
  - **Legal Basis**: Direct statutory section citations (e.g., Section 5 Notice, Section 6 Consent, Section 9 Children, Section 11 DSAR).
  - **Why It Matters**: Financial penalty exposure (penalties up to ₹250 Crores under Schedule 1).
  - **Implementation Guide**: Concrete technical and operational steps.
  - **Expected Audit Evidence**: Specific documents requested during regulatory scrutiny.

### 3. AI Governance & Responsible AI Checklist (`/ai_checklist`)
- **8 Governance Pillars**:
  1. *AI Governance Framework & Oversight*: AI Ethics Committee and enterprise model inventory.
  2. *Algorithmic Transparency & Model Cards*: Standardized model cards, architecture docs, user AI disclaimers.
  3. *Fairness & Bias Mitigation*: Demographic balance audits, disparate impact metrics (Fairlearn/AIF360).
  4. *Human Oversight & Contestability*: Human-in-the-Loop (HITL) safeguards and decision appeal mechanisms.
  5. *AI Data Privacy & Provenance*: Explicit consent for model training, PII scrubbers (Microsoft Presidio).
  6. *Safety & Adversarial Defense*: Red-teaming, prompt injection defense (NeMo Guardrails), hallucination mitigation.
  7. *Continuous Monitoring*: Data drift telemetry (PSI/KS-test) and tamper-evident inference audit logs.
  8. *Third-Party Model Governance*: Due diligence on foundation model APIs (OpenAI, Anthropic) and zero-retention terms.

### 4. Assessments Workspace (`/assessments`)
- Organize compliance reviews by business unit, jurisdiction, or application.
- Track audit start/end dates, assign reviewers, and calculate automated readiness scores.
- "New Assessment" creation wizard to scope audits by DPDP, AI Governance, or combined frameworks.

### 5. Risk Register & 5x5 Heatmap Matrix (`/risks`)
- **Interactive 5x5 Matrix**: Color-coded Likelihood (1-5) vs Impact (1-5) risk matrix following ISO 31000 risk management standards.
- **Risk Profiles**: Inherent risk severity, existing compensating controls, residual risk calculation, and assigned owners with target completion dates.
- **Add Risk Modal**: Log custom operational findings directly into the register.

### 6. Remediation Task Tracker (`/tasks`)
- **Four-Column Kanban Board**: *To Do*, *In Progress*, *Under Review*, and *Completed*.
- Track tasks by engineering department, priority level (`Critical`, `High`, `Medium`, `Low`), estimated hours, and assignees.
- One-click task advancement buttons to update workflow status.

### 7. Evidence Vault (`/evidence`)
- Centralized audit document store linking proof to specific control IDs (e.g., Board resolutions, KMS encryption reports, CERT-In drill debriefs).
- Tags, upload timestamps, file size indicators, and simulated authenticated document download.
- "Upload Evidence" modal to add new verification files.

### 8. Legal References Library (`/legal_library`)
- Full text catalog of statutory instruments:
  - *The Digital Personal Data Protection Act, 2023*
  - *CERT-In Cyber Security Directions (April 2022)*
  - *NITI Aayog National Strategy for Responsible AI*
  - *MeitY Advisory on Artificial Intelligence Deployments (2024)*
- Searchable clause breakdowns with direct links to government Gazette publications.

### 9. PrivacyGuard AI Compliance Advisor (`/ai_assistant`)
- Generative & rule-verified chat advisor.
- Connected to the backend `/api/v1/ai/chat` endpoint with automatic fallback to client-side statutory rules.
- Pre-loaded with quick prompts:
  - *"What are the requirements for children's data under Section 9?"*
  - *"Explain CERT-In 6-hour incident reporting rules"*
  - *"How do I create a DPDP-compliant bilingual privacy notice?"*
  - *"What are the top AI governance controls for credit underwriting models?"*

### 10. Reports & Executive Export (`/reports`)
- Comprehensive formal readiness audit document.
- Executive scorecard, statutory pillar breakdown table, and critical finding summaries.
- One-click **Print / Save as PDF** styling and **Export CSV / Excel** functionality.

### 11. Organization Profile & Scoping (`/settings`)
- Configure organization details: legal name, sector, employee count, and fiduciary role.
- Toggles for Machine Learning deployment, children's data processing, and third-party data processor sharing.

---

## API Endpoint Documentation

All backend endpoints are prefixed with `/api/v1`:

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Server health check & environment info | No |
| `POST` | `/api/v1/auth/login` | User login & JWT cookie issue | No |
| `POST` | `/api/v1/auth/logout` | Clear auth cookies | Yes |
| `GET` | `/api/v1/auth/me` | Current authenticated user profile | Yes |
| `GET` | `/api/v1/organizations/me` | Retrieve organization profile | Yes |
| `PUT` | `/api/v1/organizations/me` | Update organization profile | Yes (Admin) |
| `GET` | `/api/v1/checklists/:type/controls` | List controls for `dpdp` or `ai_governance` | Yes |
| `GET` | `/api/v1/assessments` | List all scoped assessments | Yes |
| `POST` | `/api/v1/assessments` | Create a new assessment audit | Yes |
| `GET` | `/api/v1/risks` | Fetch enterprise risk register | Yes |
| `POST` | `/api/v1/risks` | Log a new risk finding | Yes |
| `GET` | `/api/v1/tasks` | List remediation tasks | Yes |
| `PATCH`| `/api/v1/tasks/:id/status` | Update task status | Yes |
| `GET` | `/api/v1/evidence` | List uploaded audit evidence | Yes |
| `POST` | `/api/v1/evidence/upload` | Upload new audit evidence file | Yes |
| `GET` | `/api/v1/legal-refs` | List legal references and statutes | Yes |
| `POST` | `/api/v1/ai/chat` | AI Compliance Advisor interactive query | Yes |

---

## Troubleshooting & FAQ

### 1. MongoDB Connection Failed (`ECONNREFUSED 127.0.0.1:27017`)
- **Cause**: Local MongoDB service is not started.
- **Solution**:
  - Open Windows PowerShell as Administrator and run:
    ```powershell
    Start-Service MongoDB
    ```
  - Verify status with:
    ```powershell
    Get-Service MongoDB
    ```
  - Alternatively, use a MongoDB Atlas cloud URI in `backend/.env`.

### 2. Can I use a database name other than `privacyguard_dpdp`?
- **Yes**: Simply edit `MONGODB_URI` in `backend/.env` to any name you prefer, for example:
  ```env
  MONGODB_URI=mongodb://localhost:27017/my_custom_dpdp_db
  ```
  Then re-run `npm run seed` in `backend/` to populate the new database.

### 3. Frontend Displays "Standalone Mode"
- If the backend server is temporarily offline or restarting, the frontend UI automatically activates its in-memory fallback engine. All 11 views, interactive toggles, risk calculations, and reports will continue to work seamlessly. Once you start the backend (`npm run dev` in `backend/`), the status badge automatically switches to **MongoDB (privacyguard_dpdp)**.

---

## License & Statutory Disclaimer

*Disclaimer: This platform provides technical tools, checklists, and templates to assist organizations in preparing for India's Digital Personal Data Protection Act, 2023 and Responsible AI standards. It does not constitute formal legal advice. Organizations should consult qualified legal counsel to verify compliance obligations specific to their industry and notifications issued by the Data Protection Board of India.*
