# s360-web-admin — Overview

## Purpose
Web dashboard cho HR, Admin, Manager, Moderator. Quản lý tuyển dụng, xem AI-suggested candidates, quản lý nội dung và người dùng.

## Stack
- React 18, TypeScript
- Vite (bundler)
- MUI v7 (UI components)
- Redux Toolkit (state)
- React Router v7
- Tiptap (rich text editor)
- ApexCharts (charts)
- Port dev: **4000**

## Features by Role

| Role | Features |
|------|---------|
| **HR** | Quản lý job postings, xem AI suggested candidates, record feedback, quản lý applications |
| **Admin** | Quản lý users, roles, system settings, AI index backfill |
| **Manager** | Overview dashboard, reports, analytics |
| **Moderator** | Review content, clubs, posts |

## Key Modules

| Module | Path | Description |
|--------|------|-------------|
| `auth` | `src/features/auth` | Admin login, token refresh |
| `hr` | `src/features/hr` | Job management, candidate matching UI |
| `admin` | `src/features/admin` | System administration |
| `manager` | `src/features/manager` | Manager dashboard |
| `mod` | `src/features/mod` | Moderation tools |

## AI Matching Integration
- HR chọn job → gọi `GET /api/admin/hr/jobs/:id/suggested-candidates`
- Hiển thị candidates với match_score, skill_score, inferred_skills
- HR click "Giải thích" → gọi `POST /explain/:job_id/:user_id` → show Vietnamese RAG explanation
- HR accept/reject → gọi `POST /match-feedback`

## Key Dependencies

| Package | Purpose |
|---------|---------|
| `@mui/material` v7 | UI components |
| `@reduxjs/toolkit` | State management |
| `react-router-dom` v7 | Routing |
| `@tiptap/react` | Rich text editor (job description) |
| `apexcharts` | Analytics charts |
| `axios` | HTTP client |
