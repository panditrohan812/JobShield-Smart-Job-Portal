# JobShield – Smart & Secure Job Portal

**JobShield** is a full-stack MERN (MongoDB, Express.js, React, Node.js) job portal built to provide secure role-based hiring workflows, transparent job matching, and rule-based safety checks for jobseekers, employers, and administrators.

---

## 1. Project Overview & Objectives

Modern job boards often expose candidates to unverified companies, misleading experience requirements, and opaque recommendations. **JobShield** addresses these challenges with:

- **Full-Stack Persistence:** Real-time job listings, user profiles, applications, and company verification statuses stored in MongoDB.
- **Secure Cookie-Based Authentication:** JWT authentication delivered via `HttpOnly` cookies with `bcryptjs` password hashing and server-enforced role-based access control (RBAC).
- **Transparent Job Intelligence:** Classical NLP (TF-IDF + Cosine Similarity) combined with explicit rule-based skill, preference consistency, and fraud warning checks so users can see _why_ a score or warning was generated.
- **Safe HTML Rendering:** Sanitized job descriptions using `DOMPurify` to prevent Cross-Site Scripting (XSS).

---

## 2. Major Features (All 10 Core Modules)

1. **Smart Job Matching** — Ranks active MongoDB jobs for authenticated jobseekers using skill overlap, TF-IDF cosine similarity, and career preference alignment, displaying transparent score breakdowns on the Dashboard.
2. **Skill Gap Analyzer** — Compares a jobseeker's saved profile skills against a listing's `requiredSkills` on the Job Details page, showing matched skills, missing skills, and match percentage.
3. **Job Requirement Consistency Checker** — Performs two checks:
   - _Backend Preference Consistency:_ Compares a job's experience, salary, location, and work mode against the jobseeker's saved preferences.
   - _Client-Side Experience Verification:_ Extracts experience patterns from the job description (`src/utils/experienceAnalyzer.js`) and checks whether they conflict with the listing's structured experience field.
4. **Company Verification** — Allows employers to submit organization details (`pending` by default) and track review status and admin verification notes, while admins verify or reject submissions.
5. **Fraud Detection (Warning Signals)** — Scans job descriptions for suspicious payment/fee phrases and cross-checks the company's verification status, labeling unverified/missing companies cleanly as `"Unable to Verify"` rather than falsely flagging them as fraudulent.
6. **Jobseeker, Employer & Admin Roles** — Separate public registration flows for Jobseekers (`/register`) and Employers (`/register-employer`) with server-enforced roles, `ProtectedRoute` guards on the frontend, and `protect` + `authorizeRoles` middleware on the backend. Public admin registration is disabled.
7. **Job Management** — Public browsing, search, multi-filter (`workMode`, `jobType`, `location`, `tag`), sorting, client-side pagination, and saved bookmarks (`/saved-jobs`), paired with Admin CRUD (create, edit, soft-deactivate active jobs).
8. **Job Applications** — Jobseekers can apply through `ApplyModal` (with PDF/DOC/DOCX type and 5 MB size validation), prevent duplicate applications per job, track status stages (`pending`, `reviewed`, `shortlisted`, `accepted`, `rejected`, `cancelled`), and cancel `pending` applications in `/applications`.
9. **User Profile & Settings** — Authenticated users update their name and technical skills in MongoDB (`Profile`), jobseekers manage career preferences (`experience`, `expectedSalary`, `preferredLocation`, `preferredWorkMode`), and `Settings` provides Light/Dark theme switching and local bookmark management.
10. **Admin Dashboard** — Role-restricted `/admin` console with Overview KPIs, Job Listings CRUD, Company Verification review (Verify / Reject with notes), and Application status updates/deletion.

---

## 3. Technology Stack

### Frontend

- **React 18** + **Vite** (`vite` dev server with `/api` proxy to Express)
- **Tailwind CSS** (responsive SaaS UI + dark mode)
- **Redux Toolkit** & **React Redux** (centralized state, async thunks, selectors)
- **React Router DOM** (`v6` routing and `ProtectedRoute` guards)
- **Lucide React** (icons)
- **DOMPurify** (sanitizing HTML job descriptions)

### Backend

- **Node.js** & **Express.js**
- **MongoDB** & **Mongoose** (schemas, references, unique indexes)
- **JWT (`jsonwebtoken`) with `HttpOnly` cookies** (`cookie-parser`)
- **bcryptjs** (password hashing with salt)
- **CORS** (`credentials: true` for cookie exchange) & **dotenv**

---

## 4. Project Folder Structure

```text
Job Finder - Application/
├── backend/
│   ├── controllers/
│   │   ├── applicationController.js   # Apply, cancel, admin status/delete
│   │   ├── authController.js          # Jobseeker/employer register, login, logout
│   │   ├── companyController.js       # Employer submit/list, admin verify/reject
│   │   ├── consistencyController.js   # Rule-based preference consistency check
│   │   ├── fraudController.js         # Rule-based fraud signals + company check
│   │   ├── jobController.js           # Public active jobs/search + admin CRUD
│   │   ├── jobMatchController.js      # Smart matching (skills + TF-IDF + prefs)
│   │   ├── skillGapController.js      # Rule-based skill overlap analyzer
│   │   └── userController.js          # Profile & jobseeker preferences CRUD
│   ├── middleware/
│   │   └── authMiddleware.js          # protect (JWT cookie) & authorizeRoles
│   ├── models/
│   │   ├── Application.js
│   │   ├── Company.js
│   │   ├── Job.js
│   │   └── user.js
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   ├── authRoutes.js
│   │   ├── companyRoutes.js
│   │   ├── consistencyRoutes.js
│   │   ├── fraudRoutes.js
│   │   ├── jobMatchRoutes.js
│   │   ├── jobRoutes.js
│   │   ├── skillGapRoutes.js
│   │   └── userRoutes.js
│   ├── scripts/
│   │   ├── createAdmin.js             # Local development admin seed helper
│   │   └── createEmployer.js          # Local development employer seed helper
│   ├── utils/
│   │   └── textSimilarity.js          # Classical NLP TF-IDF + Cosine Similarity
│   ├── package.json
│   └── server.js                      # Express app, CORS, routes, MongoDB boot
├── src/
│   ├── api/                           # Fetch wrappers with credentials: 'include'
│   │   ├── adminApi.js
│   │   ├── applicationsApi.js
│   │   ├── authApi.js
│   │   ├── companyApi.js
│   │   ├── intelligenceApi.js
│   │   ├── jobsApi.js
│   │   └── userApi.js
│   ├── app/
│   │   └── store.js                   # Redux Toolkit store configuration
│   ├── components/
│   │   ├── auth/ProtectedRoute.jsx    # Session check + role guard
│   │   ├── common/                    # Button, EmptyState, ErrorState
│   │   ├── jobs/                      # ApplyModal, JobCard, JobFilters, JobList, JobSearchBar, JobSkeleton
│   │   └── layout/                    # DashboardLayout, Navbar, Sidebar
│   ├── data/
│   │   └── fallbackJobs.js            # Optional offline demo dataset
│   ├── features/
│   │   ├── applications/applicationsSlice.js
│   │   ├── auth/authSlice.js
│   │   ├── intelligence/intelligenceSlice.js
│   │   ├── jobs/                      # jobsSelectors.js, jobsSlice.js, jobsThunks.js
│   │   ├── profile/profileSlice.js
│   │   ├── savedJobs/savedJobsSlice.js
│   │   └── settings/settingsSlice.js
│   ├── pages/
│   │   ├── AdminDashboard.jsx
│   │   ├── CompanyVerification.jsx
│   │   ├── Dashboard.jsx
│   │   ├── EmployerRegister.jsx
│   │   ├── FindJobs.jsx
│   │   ├── JobDetails.jsx
│   │   ├── Login.jsx
│   │   ├── MyApplications.jsx
│   │   ├── NotFound.jsx
│   │   ├── Profile.jsx
│   │   ├── Register.jsx
│   │   ├── SavedJobs.jsx
│   │   └── Settings.jsx
│   ├── utils/
│   │   ├── experienceAnalyzer.js
│   │   ├── experienceAnalyzer.test.js
│   │   ├── localStorage.js
│   │   └── normalizeJob.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

---

## 5. Installation & Setup Instructions

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** running locally (or an accessible MongoDB connection URI)

### 1. Install Frontend Dependencies (Project Root)

```bash
npm install
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
cd ..
```

---

## 6. Environment Variables

Create a `.env` file inside the `backend/` folder (`backend/.env`) using safe placeholder values (never commit real secrets or credentials):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/jobshield
JWT_SECRET=replace_with_a_long_random_secret_string
CLIENT_URL=http://localhost:5173
```

- `PORT`: Port for the Express API server (defaults to `5000` in `backend/server.js`, matching `vite.config.js` proxy target `http://localhost:5000`).
- `MONGO_URI`: MongoDB connection string for the `jobshield` database.
- `JWT_SECRET`: Secret key used to sign and verify JWT authentication cookies.
- `CLIENT_URL`: Allowed frontend origin for CORS with `credentials: true` (defaults to `http://localhost:5173`).

---

## 7. How to Start Frontend and Backend

Run the backend and frontend in two separate terminals:

**Terminal 1 — Start Backend API (`http://localhost:5000`):**

```bash
cd backend
npm run dev
```

_(Or `npm start` to run `node server.js` without `nodemon`.)_

**Terminal 2 — Start Frontend (`http://localhost:5173`):**

```bash
npm run dev
```

Vite proxies requests from `http://localhost:5173/api/*` to `http://localhost:5000/api/*` via `vite.config.js`, allowing `HttpOnly` cookies to work seamlessly in local development.

---

## 8. User Roles & Permissions

| Role                        | Registration Path                                         | Key Capabilities                                                                                                                                                                                                             | Access Restrictions                                                                                          |
| --------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Guest (Unauthenticated)** | —                                                         | Browse Dashboard & Find Jobs, search/filter listings, view Job Details, run Fraud Signal Check, bookmark jobs locally (`/saved-jobs`).                                                                                       | Cannot apply, cancel applications, save profile/preferences, view Smart Matches, or run protected analyzers. |
| **Jobseeker**               | `/register` (`POST /api/auth/register`)                   | All guest capabilities + Smart Job Matches, Skill Gap Analyzer, Preference Consistency Checker, apply to active jobs, cancel `pending` applications (`/applications`), manage profile, skills, and preferences (`/profile`). | Cannot access `/company-verification` or `/admin`.                                                           |
| **Employer**                | `/register-employer` (`POST /api/auth/register-employer`) | Submit company verification requests and view own company statuses/notes (`/company-verification`), update own profile name/skills (`/profile`).                                                                             | Cannot register as admin, post/edit jobs, view other employers' companies, or apply for jobs.                |
| **Admin**                   | Pre-seeded only (no public signup)                        | Full `/admin` dashboard: Create/Edit/Deactivate jobs, Verify/Reject company submissions with notes, view all applications, update application statuses, and delete applications.                                             | Cannot apply as a jobseeker or access jobseeker-only endpoints.                                              |

---

## 9. API Overview

### Authentication (`/api/auth`)

- `POST /api/auth/register` — Register a Jobseeker account (`role` forced to `"jobseeker"`).
- `POST /api/auth/register-employer` — Register an Employer account (`role` forced to `"employer"`).
- `POST /api/auth/login` — Validate credentials and issue an `HttpOnly` JWT cookie (`token`).
- `POST /api/auth/logout` — Clear the `token` cookie.

### Users (`/api/users`)

- `GET /api/users/profile` — Get the authenticated user's profile (excluding `password`).
- `PUT /api/users/profile` — Update authenticated user's `name` and `skills`.
- `PUT /api/users/preferences` — _(Jobseeker only)_ Update `experience`, `expectedSalary`, `preferredLocation`, and `preferredWorkMode`.
- `GET /api/users/admin-dashboard` — _(Admin only)_ Protected admin route check.

### Jobs (`/api/jobs`)

- `GET /api/jobs` — Fetch all active jobs (`isActive: true`).
- `GET /api/jobs/search` — Query active jobs by `keyword`, `location`, `workMode`, `experience`, and `skill`.
- `GET /api/jobs/:id` — Fetch a single active job by MongoDB `ObjectId`.
- `POST /api/jobs` — _(Admin only)_ Create a new job listing.
- `PUT /api/jobs/:id` — _(Admin only)_ Update an existing job listing.
- `DELETE /api/jobs/:id` — _(Admin only)_ Soft-deactivate a job (`isActive: false`).

### Applications (`/api/applications`)

- `POST /api/applications/:jobId` — _(Jobseeker only)_ Submit an application to an active job.
- `GET /api/applications/my-applications` — _(Jobseeker only)_ Fetch the logged-in user's applications.
- `PUT /api/applications/cancel/:id` — _(Jobseeker only)_ Cancel own `pending` application.
- `GET /api/applications/admin/all` — _(Admin only)_ Fetch all applications across users/jobs.
- `PUT /api/applications/:id` — _(Admin only)_ Update application status (`pending`, `reviewed`, `shortlisted`, `rejected`, `accepted`, `cancelled`).
- `DELETE /api/applications/:id` — _(Admin only)_ Permanently delete an application.

### Companies (`/api/companies`)

- `POST /api/companies` — _(Employer only)_ Submit a company for verification (`verificationStatus: "pending"`).
- `GET /api/companies/my-companies` — _(Employer only)_ Fetch companies owned by the logged-in employer.
- `GET /api/companies/admin/all` — _(Admin only)_ Fetch all company verification submissions.
- `PUT /api/companies/admin/verify/:id` — _(Admin only)_ Mark a company `verified` or `rejected` with an optional `verificationNote`.

### Intelligence & Safety Checks

- `GET /api/fraud/check/:id` — _(Public)_ Rule-based fraud warning check and company verification lookup for an active job.
- `GET /api/skill-gap/:jobId` — _(Jobseeker only)_ Rule-based skill gap comparison.
- `GET /api/consistency/:jobId` — _(Jobseeker only)_ Rule-based preference mismatch check.
- `GET /api/job-matches` — _(Jobseeker only)_ Ranked job recommendations using skill overlap, TF-IDF cosine similarity, and preference alignment.

---

## 10. Database Models Overview

| Model           | File                            | Key Fields & Constraints                                                                                                                                                                                                                                                                            |
| --------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **User**        | `backend/models/user.js`        | `name`, `email` (unique, lowercase, trimmed), `password` (bcrypt hash), `role` (`jobseeker`, `employer`, `admin`), `skills` (`[String]`), `preferences` (`experience`, `expectedSalary`, `preferredLocation`, `preferredWorkMode`), `timestamps`.                                                   |
| **Job**         | `backend/models/Job.js`         | `title`, `companyName`, `description`, `requiredSkills` (`[String]`), `experience`, `salary`, `location`, `workMode` (`remote`, `onsite`, `hybrid`), `jobType` (`full-time`, `part-time`, `internship`, `contract`), `postedBy` (ref `User`), `isActive` (`Boolean`, default `true`), `timestamps`. |
| **Application** | `backend/models/Application.js` | `job` (ref `Job`), `applicant` (ref `User`), `coverLetter`, `resume` (filename string), `status` (`pending`, `reviewed`, `shortlisted`, `rejected`, `accepted`, `cancelled`), `timestamps`. Compound unique index on `{ job: 1, applicant: 1 }` prevents duplicate applications.                    |
| **Company**     | `backend/models/Company.js`     | `companyName`, `website`, `industry`, `description`, `location`, `owner` (ref `User`), `verificationStatus` (`pending`, `verified`, `rejected`), `verificationNote`, `timestamps`.                                                                                                                  |

---

## 11. Smart Matching Explanation

`GET /api/job-matches` (`backend/controllers/jobMatchController.js`) ranks active MongoDB jobs by combining three transparent signals:

1. **Skill Match Percentage (Rule-Based):** Compares normalized `user.skills` against each job's `requiredSkills`.
2. **Text Similarity Score (Classical NLP — TF-IDF + Cosine Similarity):** `backend/utils/textSimilarity.js` tokenizes the candidate's skills and preferences alongside each job's title, skills, description, location, and work mode, computes smoothed Inverse Document Frequency (`log((N + 1) / (df + 1)) + 1`), builds TF-IDF vectors, and calculates Cosine Similarity (`0–100%`).
3. **Preference Alignment Score (Rule-Based):** Checks `preferredWorkMode`, `preferredLocation`, `experience`, and `expectedSalary` when configured.

**Weighted Overall Indicator:**

- When preferences are configured: `55%` Skill Match + `30%` TF-IDF Similarity + `15%` Preference Alignment
- When no preferences are configured: `65%` Skill Match + `35%` TF-IDF Similarity

---

## 12. Honest Note on Classical NLP vs. Generative AI

- **TF-IDF + Cosine Similarity** used in Smart Job Matching is **Classical Natural Language Processing (NLP) / Information Retrieval** based on term-frequency weighting and vector geometry. It is **not** Generative AI, an LLM, or a trained neural network / supervised Machine Learning model.
- Match scores are informational indicators to assist job discovery, not guarantees of job suitability or hiring outcomes.

---

## 13. Rule-Based Analyzers (Fraud, Skill Gap, Consistency)

- **Fraud Detection (`fraudController.js`):** Deterministic **rule-based** check that scans job descriptions for known payment/fee warning phrases (`"registration fee"`, `"pay money"`, `"upfront payment"`, `"processing fee"`) and checks the `Company` verification status. Warning signals are indicators only—not proof of fraud—and companies without a verification record return `"Unable to Verify"` without inflating risk scores.
- **Skill Gap Analyzer (`skillGapController.js`):** Deterministic **rule-based** case-insensitive set intersection/difference between `user.skills` and `job.requiredSkills`.
- **Consistency Checker (`consistencyController.js` & `src/utils/experienceAnalyzer.js`):** Deterministic **rule-based** checks comparing job fields against saved jobseeker preferences on the backend and parsing description experience ranges against structured listing experience on the frontend.

---

## 14. Testing & Build Verification

### Backend Syntax Verification

Check all backend JavaScript files (Windows PowerShell):

```powershell
Get-ChildItem -Path "backend" -Recurse -Filter "*.js" | Where-Object { $_.FullName -notmatch '\\node_modules\\' } | ForEach-Object { node -c $_.FullName }
```

### Frontend Production Build Verification

```bash
npm run build
```

To preview the production bundle locally:

```bash
npm run preview
```

### Recommended Manual Smoke-Test Checklist

1. **Guest:** Open `/dashboard`, `/jobs`, and `/jobs/:id`; verify listings load from MongoDB and Fraud Safety Check displays.
2. **Jobseeker:** Register at `/register`, log in at `/login`, update skills & preferences in `/profile`, verify Smart Job Matches on `/dashboard`, inspect Skill Gap & Consistency on `/jobs/:id`, apply via `ApplyModal` (including changing PDF resume and validation errors), and cancel a pending application in `/applications`.
3. **Employer:** Register at `/register-employer`, log in, submit a company on `/company-verification`, and verify only your own submissions appear.
4. **Admin:** Log in with an admin account, open `/admin`, test Job CRUD, Verify/Reject a company submission with a note, and update/delete an application.

---

## 15. Current Limitations

- **Filename-Only Resume Recording:** `ApplyModal` validates resume file extension/MIME type (`.pdf`, `.doc`, `.docx`) and size (`<= 5 MB`) on the client, and submits the selected filename string (`Application.resume`) to MongoDB. Actual binary file upload/storage (`multipart/form-data`) and file download are not implemented.
- **Client-Side Notification Toggles:** The notification switches in `/settings` (`Email Notifications`, `New Job Posting Alerts`, `Personalized Job Recommendations`) persist locally in Redux/`localStorage`; no backend email or push notification service is connected.
- **Admin-Only Job Posting:** Creating, editing, and deactivating jobs (`POST/PUT/DELETE /api/jobs`) are restricted to `admin` users; `employer` accounts manage Company Verification requests rather than posting jobs directly.

---

## 16. Future Improvements

- Real binary resume upload and download support using `multer` with secure file storage.
- Optional verified-employer job posting workflow (allowing verified employers to manage their own job listings).
- Automated unit, API integration (`Supertest`), and UI end-to-end (`Vitest` / `Playwright`) test suites.
- Rate limiting (`express-rate-limit`) on authentication routes and backend email notifications for application updates and job alerts.
- Reading initial admin/employer seed credentials from environment variables or interactive CLI prompts instead of hardcoded development literals in `backend/scripts/`.

## 17. ## 🚀 Live Deployment

- **Frontend:** https://jobshield-frontend-deploy.vercel.app/
- **Backend API:** https://jobshield-smart-job-portal.onrender.com/
- **Jobs API:** https://jobshield-smart-job-portal.onrender.com/api/jobs
