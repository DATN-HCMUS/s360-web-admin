# TEST PLAN — S360 App (End-to-End UI Testing)

> Scope: Student App (`s360-frontend`) · Web Admin (`s360-web-admin`) · Backend (`s360-backend`)
> Ngày: 2026-06-21 | Testing: Manual UI

---

## Legend

| Icon | Ý nghĩa |
|------|---------|
| ✅   | Đã wired API — có thể test thật |
| ⚠️   | Partial / edge case — cần chú ý |
| ❌   | Chưa wired — sẽ thấy hardcoded/mock |

---

## PHẦN 1 — AUTHENTICATION & ONBOARDING

### Flow 1.1 — Student Đăng ký / Đăng nhập (Frontend App)

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Mở app → màn `/login` | Form email + password hiển thị | ✅ |
| 2 | Nhập sai password | Thông báo lỗi "Sai mật khẩu" | ✅ |
| 3 | Đăng ký tài khoản mới `/register` | Form nhiều bước (profile setup) | ✅ |
| 4 | Xác thực email `/verify-email` | Nhận OTP → verify → redirect login | ✅ |
| 5 | Forgot password → nhận email reset | Link reset hoạt động | ✅ |
| 6 | Đăng nhập thành công → vào Home tab | Token lưu, profile load | ✅ |

### Flow 1.2 — Admin / Club Manager Login (Web Admin)

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Vào `/auth/login` trên web-admin | Form login admin | ✅ |
| 2 | Đăng nhập với role `admin` | Redirect `/admin/dashboard` | ✅ |
| 3 | Đăng nhập với role `manager_clubs` | Redirect `/club-manager/clubs` | ✅ |
| 4 | Đăng nhập với role `mod` | Redirect `/mod/dashboard` | ✅ |
| 5 | Token hết hạn → tự redirect `/auth/login` | 401 interceptor hoạt động | ✅ |

---

## PHẦN 2 — CLUB MANAGEMENT (Web Admin)

### Flow 2.1 — System Admin: Quản lý toàn bộ CLB

**Route: `/admin/system/clubs`**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Vào trang → danh sách CLB load | `GET /admin/system/clubs` trả về, hiển thị table | ✅ |
| 2 | Search CLB theo tên | Filter gọi API với `search=` | ✅ |
| 3 | Filter theo trạng thái (Active / Suspended / Pending) | Danh sách thay đổi theo filter | ✅ |
| 4 | Nhấn "Đình chỉ" 1 CLB | `PATCH /admin/system/clubs/:id/suspend` → CLB → Suspended | ✅ |
| 5 | Nhấn "Kích hoạt lại" CLB bị suspend | `PATCH /admin/system/clubs/:id/activate` → CLB → Active | ✅ |
| 6 | Pagination | Chuyển trang đúng (FE 0-based ↔ BE 1-based) | ✅ |

**Route: `/admin/system/club-approvals` — Tab "Yêu cầu tạo CLB"**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 7 | Vào tab → load danh sách yêu cầu pending | `GET /admin/system/club-requests` | ✅ |
| 8 | Xem chi tiết 1 yêu cầu | Tên CLB, mô tả, tags, tổ chức hiển thị đúng | ✅ |
| 9 | Duyệt yêu cầu | `POST /admin/system/club-requests/:id/approve` → status approved | ✅ |
| 10 | Từ chối yêu cầu + lý do | `POST /admin/system/club-requests/:id/reject` + `{ reason }` | ✅ |

**Route: `/admin/system/club-approvals` — Tab "Tổ chức"**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 11 | Chuyển sang tab Tổ chức | `GET /admin/system/organizations` load | ✅ |
| 12 | Duyệt tổ chức | `POST /admin/system/organizations/:id/approve` | ✅ |
| 13 | Từ chối tổ chức | `POST /admin/system/organizations/:id/reject` | ✅ |

---

### Flow 2.2 — Club Manager: Quản lý CLB của mình

**Route: `/club-manager/clubs`**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Load trang | `GET /clubs/managed` → danh sách CLB đang quản lý | ✅ |
| 2 | Chọn CLB → xem dashboard | `GET /clubs/:id/admin/dashboard` → stats members, posts, events | ✅ |

**Route: `/club-manager/my-requests`**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 3 | Load trang | `GET /club-requests/my` → danh sách yêu cầu tạo CLB của chính user | ✅ |
| 4 | Filter theo status (Chờ duyệt / Đã duyệt / Bị từ chối) | Danh sách lọc đúng | ✅ |
| 5 | Search theo tên CLB / tổ chức / tag | Filter hoạt động | ✅ |
| 6 | Card "pending" → cảnh báo "CLB đang chờ duyệt" | Warning alert đúng màu | ✅ |
| 7 | Card "rejected" → hiển thị lý do từ chối | `rejectionReason` hiển thị | ✅ |
| 8 | Card "approved" → thông báo thành công | Success alert | ✅ |

---

### Flow 2.3 — Club Manager: Member Requests (Đơn xin vào CLB)

**Route: `/club-manager/clubs` → section Member Requests**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Load đơn xin vào CLB | `GET /clubs/:id/join-requests?status=pending` | ✅ |
| 2 | Xem câu trả lời form của member | `application_data` hiển thị từng câu hỏi + đáp án | ✅ |
| 3 | Duyệt đơn | `PATCH /clubs/:clubId/join-requests/:requestId/approve` → status approved | ✅ |
| 4 | Từ chối đơn + nhập lý do | `PATCH /clubs/:clubId/join-requests/:requestId/reject` + `{ reason }` | ✅ |
| 5 | Filter theo status (pending / approved / rejected) | Danh sách thay đổi | ✅ |

---

### Flow 2.4 — Club Manager: Cài đặt CLB

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Vào Club Settings | `GET /clubs/:id/settings` load | ✅ |
| 2 | Đổi privacy (public ↔ private) + save | `PATCH /clubs/:id/settings` → toast success | ✅ |
| 3 | Bật/tắt application form | Toggle → save | ✅ |
| 4 | Vào Form Questions | `GET /clubs/:id/form-questions` load danh sách câu hỏi | ✅ |
| 5 | Thêm câu hỏi mới → save | `PATCH /clubs/:id/form-questions` | ✅ |
| 6 | Sắp xếp lại thứ tự câu hỏi → save | Thứ tự lưu đúng | ✅ |

---

## PHẦN 3 — POSTS (Bài viết CLB)

### Flow 3.1 — Club Manager: Duyệt bài post (Web Admin)

**Route: `/club-manager/posts` (với clubId từ ClubManagementPage)**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Load trang với clubId | `GET /clubs/:clubId/posts?status=pending` | ✅ |
| 2 | Load trang standalone (không có clubId) | Empty state — không crash, hiển thị hướng dẫn chọn CLB | ⚠️ |
| 3 | Tab filter: Pending / Published / Declined / All | `status=` param thay đổi theo tab | ✅ |
| 4 | Search bài post theo tiêu đề | `search=` param | ✅ |
| 5 | Nhấn "Approve" trên card | `POST /clubs/:clubId/posts/:id/approve` → status Published | ✅ |
| 6 | Nhấn "Decline" → dialog nhập lý do | `POST /clubs/:clubId/posts/:id/decline` + `{ reason }` | ✅ |
| 7 | Nhấn vào bài post → PostDetailPage | Navigate `/club-manager/posts/:postId` | ✅ |

**Route: `/club-manager/posts/:postId`**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 8 | Load detail | `GET /posts/:id` → nội dung đầy đủ | ✅ |
| 9 | Approve từ detail page | `POST /clubs/:post.clubId/posts/:id/approve` (dùng `post.clubId`) | ✅ |
| 10 | Decline từ detail page + lý do | `POST /clubs/:post.clubId/posts/:id/decline` | ✅ |

### Flow 3.2 — Moderator: Queue duyệt report (Web Admin)

**Route: `/mod/posts`**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Load queue | `GET /admin/moderator/reports` | ✅ |
| 2 | Duyệt / từ chối report | `PATCH /admin/moderator/reports/:id/decision` | ✅ |

### Flow 3.3 — Student: Xem & tương tác bài post (Frontend App)

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Club detail → tab Posts (member) | Danh sách posts đầy đủ | ✅ |
| 2 | Club detail → tab Posts (non-member) | Teaser view / locked content | ⚠️ |
| 3 | Nhấn vào post → thread detail | Comments + reactions load | ✅ |
| 4 | Comment trên post | `POST /posts/:id/comments` | ✅ |
| 5 | React bài post | `POST /posts/:id/reactions` | ✅ |
| 6 | Bookmark post | `POST /posts/:id/bookmarks` | ✅ |
| 7 | My Posts | Danh sách posts của bản thân | ✅ |
| 8 | Saved Posts | `GET /posts/bookmarks` | ✅ |

---

## PHẦN 4 — EVENTS (Sự kiện)

### Flow 4.1 — Club Manager: Quản lý sự kiện (Web Admin)

**Route: `/club-manager/events`**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Load danh sách | `GET /admin/events?club_id=&limit=&page=` | ✅ |
| 2 | Tạo sự kiện mới → form | Navigate `/club-manager/events/create` | ✅ |
| 3 | Điền form + submit | `POST /admin/events` → redirect về list | ✅ |
| 4 | Nhấn Edit → form load data | `GET /events/:id` (public endpoint, id là số nguyên) | ✅ |
| 5 | Edit form: CLB selector | Nếu manager 1 CLB → auto-select, nhiều CLB → dropdown | ⚠️ |
| 6 | Save edit | `PATCH /admin/events/:id` | ✅ |
| 7 | Xóa sự kiện | `DELETE /admin/events/:id` → confirm dialog → xóa | ✅ |
| 8 | Pagination | Chuyển trang đúng | ✅ |

### Flow 4.2 — Student: Xem & Đăng ký sự kiện (Frontend App)

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Home tab → sự kiện trending | Top events, Hot badge nếu deadline <24h | ✅ |
| 2 | Club detail → tab Events | Events của CLB hiển thị | ✅ |
| 3 | Nhấn vào event → Event detail | Info đầy đủ, slot còn lại | ✅ |
| 4 | Nhấn "Đăng ký" (còn slot) | Enroll thành công | ✅ |
| 5 | Sự kiện hết slot | Button disabled / "Hết chỗ" | ✅ |
| 6 | Đã đăng ký → "Hủy đăng ký" | Cancel enrollment | ✅ |

---

## PHẦN 5 — COMPETITIONS (Cuộc thi)

### Flow 5.1 — Club Manager: Quản lý cuộc thi (Web Admin)

**Route: `/club-manager/competitions`**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Load danh sách | `GET /admin/competitions?club_id=&limit=&page=` | ✅ |
| 2 | Status mapper đúng | `registration_open` → "Đang đăng ký", `finished` → "Đã kết thúc" | ✅ |
| 3 | Tạo cuộc thi mới + organization_id | `POST /admin/competitions` | ✅ |
| 4 | Edit form load | `GET /competitions/:id` (public, id số nguyên) · CLB fallback về selectedClub | ✅ |
| 5 | Save edit | `PATCH /admin/competitions/:id` | ✅ |
| 6 | Xóa cuộc thi | `DELETE /admin/competitions/:id` | ✅ |

**Route: `/club-manager/competitions/:id/teams`**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 7 | Load danh sách đội | `GET /admin/competitions/:id/teams` | ✅ |
| 8 | Filter theo status (pending / approved / rejected) | Danh sách đúng | ✅ |
| 9 | Duyệt đội | `POST /admin/competitions/:id/teams/:teamId/approve` | ✅ |
| 10 | Từ chối đội + lý do | `POST /admin/competitions/:id/teams/:teamId/reject` | ✅ |

### Flow 5.2 — Student: Đăng ký cuộc thi (Frontend App)

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Club detail → tab Competitions | Load competitions của CLB | ✅ |
| 2 | Competition detail | Info, deadline, format (solo/team) | ✅ |
| 3 | Đăng ký solo (individual) | API enroll | ✅ |
| 4 | Tạo team | API create team | ✅ |
| 5 | Join team | API join existing team | ✅ |
| 6 | Xem status đội (pending approval) | Dashboard đội hiển thị | ✅ |

---

## PHẦN 6 — CLUBS (Student Side)

### Flow 6.1 — Student: Tìm & Tham gia CLB

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Clubs tab → danh sách CLB | Search + filter hoạt động | ✅ |
| 2 | "Clubs I manage" section | CLB có admin badge | ✅ |
| 3 | Vào Club detail | 5 tabs: Posts, Events, Competitions, Members, About | ✅ |
| 4 | Non-member xem Posts tab | Teaser view (locked content, không xem full) | ⚠️ |
| 5 | Nhấn "Tham gia" CLB public | Join ngay, không cần duyệt | ✅ |
| 6 | Nhấn "Gửi đơn" CLB private | Form điền câu hỏi → submit → pending | ✅ |
| 7 | Kiểm tra trạng thái đơn | `/clubs → My Requests` hiển thị status | ✅ |
| 8 | Sau khi được duyệt → vào CLB | Full access Posts tab | ✅ |
| 9 | Rời CLB | Xác nhận → leave | ✅ |

---

## PHẦN 7 — MODERATOR (Web Admin)

**Route: `/mod/dashboard`**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 1 | Load dashboard | Stats hiển thị (hiện hardcoded — acceptable tạm thời) | ❌ |

**Route: `/mod/posts`**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 2 | Load report queue | `GET /admin/moderator/reports` | ✅ |
| 3 | Approve / reject report | `PATCH .../decision` | ✅ |

**Route: `/mod/jobs`**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 4 | Load job queue | `GET /admin/moderator/jobs` | ✅ |
| 5 | Duyệt / từ chối job | `PATCH .../decision` | ✅ |

**Route: `/mod/appeals`**

| # | Bước | Expected | Status |
|---|------|----------|--------|
| 6 | Load appeals queue | `GET /admin/moderator/appeals` | ✅ |
| 7 | Review appeal | `PATCH .../review` | ✅ |

---

## PHẦN 8 — CROSS-CUTTING & EDGE CASES

### 8.1 — Phân quyền (Role Guard)

| # | Test Case | Expected | Status |
|---|-----------|----------|--------|
| 1 | User không có role `admin` vào `/admin/*` | Redirect hoặc 403 | ✅ |
| 2 | User không có role `manager_clubs` vào `/club-manager/*` | Redirect | ✅ |
| 3 | Club manager chỉ thấy CLB của mình | API enforce `accountId` — không thấy CLB người khác | ✅ |
| 4 | Non-member không xem full posts CLB private | Teaser / lock screen | ⚠️ |

### 8.2 — Pagination

| # | Test Case | Expected | Status |
|---|-----------|----------|--------|
| 5 | Danh sách dài → chuyển trang 2, 3 | Data đúng trang, không duplicate | ✅ |
| 6 | FE page=0 → BE nhận page=1 | Trang 1 load đúng data (tất cả list endpoints) | ✅ |
| 7 | Search + pagination kết hợp | Kết quả search giữ nguyên khi chuyển trang | ✅ |

### 8.3 — Error States

| # | Test Case | Expected | Status |
|---|-----------|----------|--------|
| 8 | API fail (mạng off) | Error state UI, không crash, có retry | ✅ |
| 9 | Approve/reject → server error | Toast error hiển thị | ✅ |
| 10 | Token hết hạn giữa session | Auto redirect `/auth/login` | ✅ |
| 11 | Form submit thiếu field bắt buộc | Validation error inline | ✅ |

### 8.4 — Mapper Sanity (Quan trọng — các bugs đã được fix ở đây)

| # | Test Case | Expected | Status |
|---|-----------|----------|--------|
| 12 | Competition status `registration_open` từ BE | Hiển thị "Đang đăng ký" (không phải raw string) | ✅ |
| 13 | Competition status `finished` từ BE | Hiển thị "Đã kết thúc" | ✅ |
| 14 | Competition team format `individual` từ BE | Hiển thị "Solo" | ✅ |
| 15 | CLB status `published` từ BE (System Admin) | Hiển thị "Active" | ✅ |
| 16 | CLB status `draft` từ BE (System Admin) | Hiển thị "Pending Approval" | ✅ |
| 17 | Member join-request approve | Call đúng `PATCH /clubs/:clubId/join-requests/...` (không phải `/admin/clubs/...`) | ✅ |
| 18 | Post approve từ PostDetailPage | Dùng `post.clubId` trong URL (không phải undefined) | ✅ |
| 19 | Post list với clubId | Call `GET /clubs/:clubId/posts` (không phải `/admin/posts`) | ✅ |
| 20 | Form questions save | Dùng `PATCH` (không phải `PUT`) | ✅ |

---

## PRIORITY TESTING ORDER

### P0 — Test ngay (core flows, đã wired xong)

```
[ ] Login cả 3 roles (admin, manager_clubs, mod)
[ ] System Admin: CLB list + suspend/activate
[ ] System Admin: Duyệt/từ chối yêu cầu tạo CLB + tổ chức
[ ] Club Manager: My Requests (GET /club-requests/my)
[ ] Club Manager: Member join requests (approve/reject)
[ ] Post review: approve/decline (cả list và detail page)
[ ] Competition: list + CRUD + team approve/reject
[ ] Moderator: Jobs queue + Appeals queue
```

### P1 — Test sau khi P0 green

```
[ ] Events: list + CRUD + edit form load (GET /events/:id)
[ ] Club settings + form questions (GET/PATCH)
[ ] Student: join CLB flow (public + private with form)
[ ] Student: Club detail 5 tabs
[ ] Student: Post interactions (comment, react, bookmark)
[ ] Pagination trên tất cả list screens
```

### P2 — Edge cases & UX

```
[ ] Edit event/competition: clubId fallback khi manager quản lý nhiều CLB
[ ] PostsReviewPage standalone (không có clubId prop) → empty state
[ ] Non-member xem CLB private → lock screen đúng
[ ] Error states: network off, 500 error, expired token
[ ] Mapper sanity: tất cả 20 cases ở mục 8.4
```

### P3 — Sau khi có BE confirm

```
[ ] Moderator dashboard stats (đang hardcoded, cần BE confirm /admin/moderator/stats)
[ ] AllClubsPage: stats count từ meta.summary (nếu BE trả)
```

---

## KNOWN ISSUES / LIMITATIONS

| # | Issue | Ảnh hưởng | Workaround |
|---|-------|-----------|------------|
| 1 | Edit event/competition form: `clubId` không có trong `GET /events/:id` (public endpoint) | Form có thể không pre-select đúng CLB nếu manager quản lý nhiều CLB | Form fallback về `clubs[0]` — user chọn lại thủ công |
| 2 | `ModDashboardPage` stats hardcoded (`"12"`, `"5"`, `"128"`) | Không phản ánh data thật | Cần BE confirm endpoint `GET /admin/moderator/stats` |
| 3 | `PostsReviewPage` standalone không có `clubId` → empty list | Route `/club-manager/posts` không có club context | Truy cập từ ClubManagementPage với clubId prop |
| 4 | `AllClubsPage` stats count từ page data (không phải tổng thực) | Số liệu có thể sai nếu nhiều trang | Cần BE trả `meta.summary` |
| 5 | `ClubApprovalsPage`: vào URL `/admin/system/organizations` không auto-switch tab | User phải click tab thủ công | UI fix nhỏ, chưa implement |
