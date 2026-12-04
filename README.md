# PrivacyGuard — DPDP Compliance & AI Governance Platform

The project source code, backend, frontend, and complete documentation are located in the [`privacyguard/`](./privacyguard) directory.

Please refer to the comprehensive [**`privacyguard/README.md`**](./privacyguard/README.md) for full instructions, architectural breakdown, function explanations, and database connection details.

## Quick Start Summary

### 1. Dedicated MongoDB Database Setup
Configured in `privacyguard/backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/privacyguard_dpdp
```

### 2. Run Database Seeding
```powershell
cd d:\DPDP\privacyguard\backend
npm run seed
```

### 3. Run Backend API Server
```powershell
cd d:\DPDP\privacyguard\backend
npm run dev
# Server runs on http://localhost:5000
```

### 4. Run Frontend Web Application
```powershell
cd d:\DPDP\privacyguard\frontend
npm run dev
npm run dev
# App opens on http://localhost:5173
```

### Default Login Credentials
- **Super Admin**: `admin@privacyguard.io` / `Admin@123!ChangeMe`
- **Compliance Officer**: `compliance@privacyguard.io` / `Manager@123!ChangeMe`
