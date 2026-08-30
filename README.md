# 🎓 Enterprise Full-Stack Learning Management System (LMS)

[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2016%20App%20Router-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38bdf8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Strapi CMS](https://img.shields.io/badge/Backend-Strapi%20v5%20Headless%20CMS-4945ff?style=for-the-badge&logo=strapi)](https://strapi.io/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Database](https://img.shields.io/badge/Database-SQLite%20(Dev)%20%2F%20PostgreSQL%20(Prod)-336791?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)

---

## 🌟 Executive Summary

This repository contains a **production-ready, enterprise-grade Headless Learning Management System (LMS)** designed and built to meet all specifications outlined in the **Junior Software Engineer — Project Round** assessment. 

The application is decoupled into a high-performance **Next.js App Router frontend** (ready for **Vercel**) and an extensible **Strapi v5 Headless CMS backend** (ready for **Railway** with PostgreSQL).

---

## 🚀 Live Demo & Deployment Target

- **Frontend Target:** [Vercel Deployment Guide](#-deployment-guide) (`https://your-lms-app.vercel.app`)
- **Backend Target:** [Railway Deployment Guide](#-backend-deployment-railway) (`https://your-strapi-backend.up.railway.app`)

---

## 🔑 4-Role Permission Matrix & RBAC Policy

The platform enforces strict, multi-tiered **Role-Based Access Control (RBAC)** across both frontend UI route guards and backend API controllers:

| Feature / Action | 👑 Admin | 📝 Content Manager | 👨‍🏫 Instructor | 🎓 Student | 🌐 Public / Guest |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Browse Courses & Lessons** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Read Published Blogs** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Read Draft Blogs** | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Enroll & Track Lesson Progress** | ✅ | ❌ | ❌ | ✅ | ❌ |
| **Take Server-Graded Quizzes** | ✅ | ❌ | ❌ | ✅ | ❌ |
| **Create / Edit Own Courses** | ✅ | ✅ | ✅ (Own Only) | ❌ | ❌ |
| **Manage Lessons & Quizzes** | ✅ | ✅ | ✅ (Own Only) | ❌ | ❌ |
| **View Student Progress Roster** | ✅ | ❌ | ✅ (Own Students) | ❌ | ❌ |
| **Publish / Unpublish Content** | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Platform Analytics & Metrics** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **User Role Governance & Promotion** | ✅ | ❌ | ❌ | ❌ | ❌ |

---

## 💎 Core Differentiator Features

### 1. 📈 Persistent Multi-Lesson Progress Engine
- **Atomic Lesson Tracking:** Students check off completed lessons in real time.
- **Database Persistence:** Every progress update calculates total lessons vs completed lessons and persists the exact percentage (`progressPercentage`) in the database `Enrollment` table.
- **Visual Progress Feedback:** Dynamic progress rings and progress bars appear across the Student Dashboard, Course Catalog, and Sequenced Lesson Player.

### 2. 🧠 Server-Side Auto-Graded Quizzes with Anti-Cheat
- **Zero Client-Side Leaks:** Public and Student endpoints strip `correctAnswerIndex` and `explanation` from quiz payloads to prevent inspect-element cheating.
- **Instant Server-Side Evaluation:** The backend controller verifies submitted option IDs against database answers, computes the score and passing status (`passed: score >= passingScore`), records the submission in `QuizSubmission`, and sends detailed question-by-question feedback.
- **Celebratory UI:** Passing the quiz triggers celebratory confetti effects with full answer breakdown explanations.

### 3. 🛡️ Dynamic Admin Governance & User Management
- **Platform Analytics:** Real-time summary cards displaying active Students, Instructors, Managers, Courses, Enrollments, and Quiz Submissions.
- **1-Click Dynamic Role Promotion:** Admins can promote any student or instructor to Content Manager/Admin directly from an interactive governance table without database access.

### 4. 📰 Draft vs. Published Blog Engine
- **Strict Content Isolation:** Public users and students can only fetch blog posts with `status === 'published'`.
- **Content Manager Workflow:** Content Managers and Admins have access to draft previews, publishing toggles, and rich markdown authoring.

### 5. ⚡ 1-Click Instant Demo Role Switcher
- The frontend includes a **Global Demo Role Switcher Modal** (`RoleBadge` in navbar) that allows evaluators to instantly switch personas between **Admin**, **Content Manager**, **Instructor**, and **Student** with automated JWT token swapping and state hydration.

---

## 🛠️ Architecture & Tech Stack

```
f:/New folder/
├── frontend/                     # Next.js 16 App Router
│   ├── src/
│   │   ├── app/                  # Application Routes (Landing, Courses, Learn, Dashboards, Auth, Blog)
│   │   ├── components/           # Reusable UI (Navbar, Footer, RoleBadge, Modals)
│   │   ├── lib/                  # Central API client, Auth Context, Mock fallback engine
│   │   └── types/                # Strict TypeScript type definitions
│   └── package.json
├── backend/                      # Strapi v5 Headless CMS
│   ├── config/                   # Server, Admin, Database (SQLite/PostgreSQL), Middleware, Plugins
│   ├── src/
│   │   ├── api/
│   │   │   ├── course/           # Course schemas, controllers, policies
│   │   │   ├── lesson/           # Sequenced lesson schemas & controllers
│   │   │   ├── quiz/             # Quiz schema with anti-cheat sanitization
│   │   │   ├── quiz-submission/  # Server-side auto-grading controller
│   │   │   ├── enrollment/       # Persistent progress tracking controller
│   │   │   ├── blog-post/        # Draft vs Published blog controller
│   │   │   └── admin-manage/     # Admin analytics & dynamic role management
│   │   └── index.js              # Automatic bootstrap, RBAC permissions, demo data seeding
│   └── package.json
└── README.md
```

---

## ⚡ Quickstart: Local Setup Guide

### Prerequisites
- **Node.js**: `v20.x` LTS (Recommended) or `v18.x`+
- **npm**: `v10.x`+

---

### Step 1: Start the Strapi Backend

```bash
cd backend
npm install --legacy-peer-deps
npm run build
npm run start
```
> **Note:** On initial startup, the backend automatically runs `src/index.js` to create all 4 RBAC roles, configure all endpoint permissions, and seed sample courses, lessons, quizzes, enrollments, and blog posts!
> 
> The backend will be available at `http://localhost:1337`.

---

### Step 2: Start the Next.js Frontend

Open a new terminal window:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:3000`.

---

## 👥 Default Seeded Demo Credentials

| Role | Email | Password | Access Area |
| :--- | :--- | :--- | :--- |
| **👑 Admin** | `admin@lms.com` | `AdminPassword123!` | `/admin` (Analytics, User Roles, All Content) |
| **📝 Content Manager** | `manager@lms.com` | `ManagerPassword123!` | `/content` (Course Manager, Blog Publisher) |
| **👨‍🏫 Instructor** | `instructor@lms.com` | `InstructorPassword123!` | `/instructor` (Course Studio, Student Roster) |
| **🎓 Student** | `student@lms.com` | `StudentPassword123!` | `/student`, `/learn/:id` (Courses, Progress, Quizzes) |

*(You can also use the 1-Click Role Switcher modal in the top navbar to instantly test any persona without typing credentials!)*

---

## ☁️ Deployment Guide

### 🚂 Backend Deployment (Railway)

1. **Create a Railway Project**:
   - Go to [Railway.app](https://railway.app) and create a **New Project**.
   - Add a **PostgreSQL Database** service.
2. **Deploy the `backend` directory**:
   - Connect your GitHub repository and set the root directory to `backend`.
3. **Configure Railway Environment Variables**:
   ```env
   NODE_ENV=production
   DATABASE_CLIENT=postgres
   DATABASE_HOST=${{Postgres.PGHOST}}
   DATABASE_PORT=${{Postgres.PGPORT}}
   DATABASE_NAME=${{Postgres.PGDATABASE}}
   DATABASE_USERNAME=${{Postgres.PGUSER}}
   DATABASE_PASSWORD=${{Postgres.PGPASSWORD}}
   DATABASE_SSL=true
   APP_KEYS=generateRandomKey1,generateRandomKey2
   API_TOKEN_SALT=generateRandomSalt1
   ADMIN_JWT_SECRET=generateRandomAdminJwtSecret
   TRANSFER_TOKEN_SALT=generateRandomTransferSalt
   JWT_SECRET=generateRandomUserJwtSecret
   ```
4. **Deploy**:
   - Railway will run `npm run build` and `npm run start`.
   - Copy your public Railway URL (e.g. `https://your-backend.up.railway.app`).

---

### ▲ Frontend Deployment (Vercel)

1. **Import Project into Vercel**:
   - Go to [Vercel](https://vercel.com) and import your repository.
   - Set **Root Directory** to `frontend`.
2. **Configure Environment Variables**:
   ```env
   NEXT_PUBLIC_STRAPI_API_URL=https://your-backend.up.railway.app
   ```
3. **Deploy**:
   - Vercel will automatically build the Next.js App Router and deploy it globally on edge CDN.

---

## 🎬 10-Minute Video Walkthrough Script & Demo Checklist

Use this structured timeline during your screen recording (Loom / YouTube unlisted):

```
[0:00 - 1:00] 📌 Introduction & Architecture Overview
- Introduce yourself and project scope.
- Explain the decoupled architecture: Next.js App Router on Vercel + Strapi v5 on Railway.
- Highlight the 4 distinct roles and differentiator features.

[1:00 - 3:00] 🎓 Student Persona Demo
- Open http://localhost:3000 and log in as Student (student@lms.com).
- Navigate to /student: Show active enrolled courses and current 33% progress bar.
- Open /learn/1: Sequenced lesson player with video & rich text content.
- Check off Lesson 2: Point out how progress instantly jumps to 67% and persists to the database.
- Click "Take Module Quiz": Complete questions, submit for server-side evaluation, and celebrate confetti pass!

[3:00 - 4:40] 👨‍🏫 Instructor Persona Demo
- Switch to Instructor (instructor@lms.com) via 1-click Role Switcher.
- Navigate to /instructor: Show Instructor Studio.
- Open "Create Course" / "Add Lesson" / "Add Quiz" modals.
- Show the Live Student Progress Table tracking Student Rahim's completion percentage.

[4:40 - 6:00] 📝 Content Manager Persona Demo
- Switch to Content Manager (manager@lms.com).
- Navigate to /content: Show global Course Catalog management.
- Show Blog Management: Toggle a blog post from Draft to Published.
- Open /blog as a guest to prove draft posts are hidden from unauthenticated users.

[6:00 - 7:30] 👑 Admin Persona & Governance Demo
- Switch to Admin (admin@lms.com).
- Navigate to /admin: Show platform metric cards (Total Users, Courses, Enrollments, Quizzes).
- Demonstrate User Management Table: Change a user's role dynamically and verify updated permissions.

[7:30 - 9:00] 💻 Code Deep-Dive (Key Backend Logic)
- Open backend/src/api/quiz-submission/controllers/quiz-submission.js:
  Explain server-side auto-grading and answer sanitization.
- Open backend/src/api/enrollment/controllers/enrollment.js:
  Explain persistent progress computation.
- Open backend/src/index.js:
  Explain automatic role creation, permission binding, and data seeding.

[9:00 - 10:00] 🚀 Deployment & Wrap-Up
- Show Vercel and Railway configuration.
- Conclude the walkthrough and thank the evaluation team.
```

---

## 🧪 Verification & Automated Testing

Both frontend and backend contain automated verification scripts:
- **Frontend Build Verification**: `npm run build` in `frontend/` (0 errors, 100% clean App Router output).
- **Backend API & RBAC Verification**: Comprehensive PowerShell / cURL test suite verifying:
  - 4-Role Authentication & JWT issuance.
  - Role-protected route access.
  - Server-side quiz evaluation & scoring.
  - Enrollment progress calculation & persistence.
  - Admin analytics aggregation.

---

## 👨‍💻 Author & Submission Info

- **Candidate Role:** Junior Software Engineer
- **Project Round:** Headless LMS Application
- **Core Stacks:** Next.js, Tailwind CSS, TypeScript, Strapi Headless CMS, PostgreSQL/SQLite.
