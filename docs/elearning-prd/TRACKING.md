# Web Admin — API Wiring Tracking Dashboard

> Cập nhật: 2026-06-21
> Scope: `s360-web-admin` — EPIC 09 (System Admin + Moderator) & EPIC 10 (Club Manager: Events, Competitions, Clubs, Posts)
> **PRD docs:** [EPIC-09](./EPIC-09-System-Club-Management.md) · [EPIC-10](./EPIC-10-ClubManager-Events-Competitions.md)

---

## Legend

| Icon | Ý nghĩa |
| ---- | ------- |
| ✅   | Real API, production-ready — không mock, không IS_DEV bypass |
| ⚠️   | Partial — mutation/write wired nhưng query load vẫn mock (không có BE GET endpoint) |
| ❌   | Chưa nối — hardcoded hoặc mock hoàn toàn |

---

## Master Checklist

### EPIC 09 — System Admin (`role: admin`) — `/admin/system/*`

| #  | Màn hình / File                                              | Chức năng                      | Status | Ghi chú |
|----|--------------------------------------------------------------|-------------------------------|--------|---------|
| 1  | `system/pages/AllClubsPage.tsx`                             | Danh sách toàn bộ CLB         | ✅     | `GET /admin/system/clubs` · mapper `published→active`, `draft→pending_approval` · page 0↔1 handled |
| 2  | `system/pages/AllClubsPage.tsx`                             | Đình chỉ CLB                  | ✅     | `PATCH /admin/system/clubs/:id/suspend` |
| 3  | `system/pages/AllClubsPage.tsx`                             | Kích hoạt lại CLB             | ✅     | `PATCH /admin/system/clubs/:id/activate` |
| 4  | `system/pages/ClubApprovalsPage.tsx`                        | Danh sách yêu cầu tạo CLB    | ✅     | `GET /admin/system/club-requests` · mapper `mapClubRequest()` |
| 5  | `system/pages/ClubApprovalsPage.tsx`                        | Duyệt yêu cầu tạo CLB        | ✅     | `POST /admin/system/club-requests/:id/approve` |
| 6  | `system/pages/ClubApprovalsPage.tsx`                        | Từ chối yêu cầu tạo CLB      | ✅     | `POST /admin/system/club-requests/:id/reject` + `{ reason }` |
| 7  | `system/pages/ClubApprovalsPage.tsx`                        | Danh sách tổ chức (tab Orgs)  | ✅     | `GET /admin/system/organizations` · mapper `mapOrganization()` |
| 8  | `system/pages/ClubApprovalsPage.tsx`                        | Duyệt tổ chức                 | ✅     | `POST /admin/system/organizations/:id/approve` |
| 9  | `system/pages/ClubApprovalsPage.tsx`                        | Từ chối tổ chức               | ✅     | `POST /admin/system/organizations/:id/reject` |

> UI fixes chưa làm (không phải API): AllClubsPage stats count từ `meta.summary` · ClubApprovalsPage auto-switch tab khi vào `/admin/system/organizations`

---

### EPIC 09 — Moderator (`role: mod`) — `/mod/*`

| #  | Màn hình / File                                  | Chức năng                      | Status | Ghi chú |
|----|--------------------------------------------------|-------------------------------|--------|---------|
| 10 | `mod/dashboard/pages/ModDashboardPage.tsx`       | Dashboard thống kê mod        | ❌     | Stats `"12"`, `"5"`, `"128"` hardcoded · BE chưa xác nhận có `GET /admin/moderator/stats` |
| 11 | `mod/queue/pages/QueuePage.tsx`                  | Hàng chờ duyệt post / report  | ✅     | `GET /admin/moderator/reports` · `PATCH .../decision` |
| 12 | `mod/queue/pages/JobsQueuePage.tsx`              | Hàng chờ duyệt job            | ✅     | `GET /admin/moderator/jobs` · `PATCH .../decision` |
| 13 | `mod/queue/pages/AppealsQueuePage.tsx`           | Hàng chờ xét khiếu nại        | ✅     | `GET /admin/moderator/appeals` · `PATCH .../review` |

---

### EPIC 10 — Club Manager Competitions — `/club-manager/competitions/*`

| #  | Màn hình / File                                              | Chức năng                  | Status | Ghi chú |
|----|--------------------------------------------------------------|---------------------------|--------|---------|
| 14 | `competitions/pages/CompetitionsPage.tsx`                   | Danh sách cuộc thi        | ✅     | `GET /admin/competitions?club_id=&limit=&page=` · mapper status + teamFormat |
| 15 | `competitions/pages/CompetitionsPage.tsx`                   | Xóa cuộc thi              | ✅     | `DELETE /admin/competitions/:id` |
| 16 | `competitions/pages/CompetitionFormPage.tsx`                | Tạo cuộc thi mới          | ✅     | `POST /admin/competitions` · `organization_id` included |
| 17 | `competitions/pages/CompetitionFormPage.tsx`                | Sửa cuộc thi              | ✅     | `PATCH /admin/competitions/:id` · load form: `GET /competitions/:id` (public endpoint, ParseIntPipe) · `clubId=''` → form fallback to selectedClub |
| 18 | `competitions/pages/CompetitionTeamsPage.tsx`               | Danh sách đội đăng ký     | ✅     | `GET /admin/competitions/:id/teams` |
| 19 | `competitions/pages/CompetitionTeamsPage.tsx`               | Duyệt đội                 | ✅     | `POST /admin/competitions/:id/teams/:teamId/approve` · path đã fix · closure inject `competitionId` |
| 20 | `competitions/pages/CompetitionTeamsPage.tsx`               | Từ chối đội               | ✅     | `POST /admin/competitions/:id/teams/:teamId/reject` |

---

### EPIC 10 — Club Manager Events — `/club-manager/events/*`

| #  | Màn hình / File                                  | Chức năng         | Status | Ghi chú |
|----|--------------------------------------------------|------------------|--------|---------|
| 21 | `events/pages/EventsPage.tsx`                   | Danh sách sự kiện | ✅     | Route restored · `GET /admin/events?club_id=&limit=&page=` |
| 22 | `events/pages/EventFormPage.tsx`                | Tạo sự kiện mới  | ✅     | Route restored · `POST /admin/events` |
| 23 | `events/pages/EventFormPage.tsx`                | Sửa sự kiện      | ✅     | Route restored · `PATCH /admin/events/:id` · load form: `GET /events/:id` (public endpoint, ParseIntPipe) · `clubId=''` → form fallback to clubs[0] |

---

### EPIC 10 — Club Manager: Clubs & Posts — `/club-manager/*`

| #  | Màn hình / File                                              | Chức năng                        | Status | Ghi chú |
|----|--------------------------------------------------------------|----------------------------------|--------|---------|
| 24 | `clubs/pages/ClubManagementPage.tsx`                        | Dashboard CLB tôi quản lý        | ✅     | `GET /clubs/managed` · `GET /clubs/:id/admin/dashboard` · path đã fix (bỏ `/admin/` prefix sai) |
| 25 | `clubs/pages/MemberRequestsPage.tsx`                        | Danh sách đơn xin vào CLB        | ✅     | `GET /clubs/:id/join-requests` · path fix: `member-requests` → `join-requests` |
| 26 | `clubs/pages/MemberRequestsPage.tsx`                        | Duyệt / từ chối đơn xin vào CLB  | ✅     | `PATCH /clubs/:clubId/join-requests/:requestId/approve\|reject` · `POST`→`PATCH` fixed · closure inject `clubId` |
| 27 | `clubs/pages/ClubSettingsPage.tsx`                          | Cài đặt CLB                      | ✅     | `GET/PATCH /clubs/:id/settings` · path fix |
| 28 | `clubs/pages/ClubFormPage.tsx`                              | Câu hỏi form xét duyệt           | ✅     | `GET/PATCH /clubs/:id/form-questions` · path fix + `PUT`→`PATCH` fixed |
| 29 | `posts/pages/PostsReviewPage.tsx`                           | Danh sách bài post chờ duyệt     | ✅     | `GET /clubs/:clubId/posts` · `clubId` bắt buộc trong URL (không phải query param) |
| 30 | `posts/pages/PostDetailPage.tsx`                            | Chi tiết + duyệt/từ chối post    | ✅     | `GET /posts/:id` · `POST /clubs/:clubId/posts/:id/approve\|decline` · `post.clubId` được pass vào call |
| 31 | `clubs/pages/MyClubRequestsPage.tsx`                        | Yêu cầu của tôi                  | ✅     | `GET /club-requests/my` · was wrongly calling `adminSystemApi.listClubRequests` (system admin endpoint) · fixed to `adminClubApi.listMyClubRequests` |

---

## Tổng kết nhanh

| Trạng thái                                       | Số lượng |
|--------------------------------------------------|----------|
| ✅ Real API, production-ready                    | **30**   |
| ❌ Chưa nối API (hardcoded)                      | **1**    |
| **Tổng**                                         | **31**   |

---

## Việc còn lại

### Cần hỏi BE team

| # | Vấn đề | Ảnh hưởng |
|---|--------|-----------|
| 1 | `GET /admin/moderator/stats` có không? | ModDashboard hardcoded stats |
| 2 | Edit event/competition: `clubId` không có trong public GET endpoint → form dùng `clubs[0]` fallback, có thể sai nếu manager quản lý nhiều club | UX edge case |

### P3 — Moderator Dashboard

- `ModDashboardPage.tsx`: thay 3 số hardcoded bằng API sau khi BE confirm endpoint

### UI Fixes (không phải API — optional)

| # | File | Việc cần làm |
|---|------|--------------|
| 1 | `AllClubsPage.tsx` | Stats `activeCount/pendingCount/suspendedCount` đếm từ page data → nên từ `meta.summary` |
| 2 | `ClubApprovalsPage.tsx` | Vào URL `/admin/system/organizations` → auto-switch sang tab Tổ chức |

---

## Bugs đã fix trong quá trình wiring

| # | Bug | Fix |
|---|-----|-----|
| 1 | `adminSystemApi` — cả 2 nhánh `if/else` đều return mock (prod luôn mock) | Rewrite toàn bộ file |
| 2 | `adminClubApi` — toàn bộ paths dùng `/admin/clubs/*` (BE controller dùng `/clubs/*`) | Fix 9 paths |
| 3 | `adminPostApi` — `GET /admin/posts` (BE không có) · approve/decline thiếu `club_id` trong URL | Fix paths, thêm `clubId` |
| 4 | `form-questions` dùng `PUT` (BE dùng `PATCH`) | Đổi method |
| 5 | `member-requests` path sai (BE dùng `join-requests`) | Fix path |
| 6 | Approve/reject join-request: `POST` sai + thiếu `club_id` trong URL | Đổi sang `PATCH /clubs/:clubId/join-requests/:id/approve` · closure inject `clubId` |
| 7 | Team approve path thiếu `:competitionId` → `/competitions/teams/:teamId/approve` | Fix → `/competitions/:id/teams/:teamId/approve` |
| 8 | Events routes bị redirect hết sang `/club-manager/posts` | Restore 3 routes trong `RoleBasedRoutes.tsx` |
| 9 | `getDashboard` path: `/clubs/:id/dashboard` → BE thực tế là `/clubs/:id/admin/dashboard` | Fix path |
| 10 | BE snake_case, FE camelCase — không có mapper | Thêm mappers trong tất cả API files |
| 11 | Page convention: FE 0-based, BE 1-based | +1 khi gửi, -1 khi nhận — toàn bộ API files |
| 12 | `listOrganizations`/`createOrganization` dùng `/admin/organizations` (BE dùng `/organizations`) | Fix paths |

---

## File Map

```
src/features/
├── admin/
│   ├── system/
│   │   ├── api/adminSystemApi.ts              ✅ DONE
│   │   ├── pages/AllClubsPage.tsx             → UI fix stats (optional)
│   │   └── pages/ClubApprovalsPage.tsx        → UI fix tab switch (optional)
│   ├── events/
│   │   ├── api/adminEventApi.ts               ✅ DONE (getEvent still mock — no BE endpoint)
│   │   └── pages/EventsPage.tsx / EventFormPage.tsx  ✅ DONE — routes restored
│   ├── competitions/
│   │   ├── api/adminCompetitionApi.ts         ✅ DONE (getCompetition still mock — no BE endpoint)
│   │   ├── hooks/useTeams.ts                  ✅ DONE — closure inject competitionId
│   │   ├── model/types.ts                     ✅ DONE — organizationId added
│   │   └── pages/ (all 3)                     ✅ DONE
│   ├── clubs/
│   │   ├── api/adminClubApi.ts                ✅ DONE — 12 paths fixed, all mocks removed
│   │   ├── hooks/useApproveRequest.ts         ✅ DONE — closure inject clubId
│   │   ├── hooks/useRejectRequest.ts          ✅ DONE — closure inject clubId
│   │   └── pages/MyClubRequestsPage.tsx       ⚠️ check wiring
│   └── posts/
│       ├── api/adminPostApi.ts                ✅ DONE — paths fixed, clubId in URL
│       ├── hooks/useApprovePost.ts            ✅ DONE — supports closure + per-call clubId
│       ├── hooks/useDeclinePost.ts            ✅ DONE — supports closure + per-call clubId
│       ├── pages/PostsReviewPage.tsx          ✅ DONE — pass clubId to hooks
│       └── pages/PostDetailPage.tsx           ✅ DONE — pass post.clubId to mutateAsync
├── mod/
│   ├── dashboard/pages/ModDashboardPage.tsx   ❌ P3 — nối stats API (cần BE confirm)
│   └── queue/ (3 files)                       ✅ no action needed
└── routes/RoleBasedRoutes.tsx                 ✅ DONE — 3 events routes restored
```
