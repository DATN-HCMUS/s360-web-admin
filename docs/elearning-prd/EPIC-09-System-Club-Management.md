# EPIC 09 — System Club Management (Admin)

> **Status: DRAFT — Cần review trước khi implement.**
>
> Scope: Ba trang quản lý cấp hệ thống dành cho root admin — danh sách toàn bộ CLB, duyệt yêu cầu tạo CLB mới, và quản lý tổ chức (trường/đơn vị).
> Tất cả API call hiện đang **100% mock** — chưa có bất kỳ call thật nào.

---

## URLs liên quan

| URL | Page Component | Mô tả |
|-----|---------------|-------|
| `/admin/system/clubs` | `AllClubsPage.tsx` | Xem & quản lý toàn bộ CLB trong hệ thống |
| `/admin/system/club-approvals` | `ClubApprovalsPage.tsx` | Duyệt / từ chối yêu cầu tạo CLB mới |
| `/admin/system/organizations` | `ClubApprovalsPage.tsx` (tab Organizations) | Duyệt / từ chối tổ chức mới kèm theo yêu cầu CLB |

---

## Hiện trạng — Tất cả đang dùng MOCK

| API Method | File | Trạng thái | Ghi chú |
|---|---|---|---|
| `listAllClubs(filters?)` | `adminSystemApi.ts` | ❌ **MOCK** | Luôn gọi `mockSystemApi.listAllClubs` — có `// TODO` nhưng chưa implement |
| `suspendClub(clubId)` | `adminSystemApi.ts` | ❌ **MOCK** | Chỉ mutate local mock data |
| `activateClub(clubId)` | `adminSystemApi.ts` | ❌ **MOCK** | Chỉ mutate local mock data |
| `listClubRequests(filters?)` | `adminSystemApi.ts` | ❌ **MOCK** | Trả `MOCK_CLUB_REQUESTS` hardcoded |
| `approveClubRequest(requestId)` | `adminSystemApi.ts` | ❌ **MOCK** | Không gọi API |
| `rejectClubRequest(requestId, reason)` | `adminSystemApi.ts` | ❌ **MOCK** | Không gọi API, không gửi `reason` |
| `listOrganizations()` | `adminSystemApi.ts` | ❌ **MOCK** | Trả `MOCK_SYSTEM_ORGS` hardcoded |
| `approveOrganization(orgId)` | `adminSystemApi.ts` | ❌ **MOCK** | Không gọi API |
| `rejectOrganization(orgId)` | `adminSystemApi.ts` | ❌ **MOCK** | Không gọi API |

> **Note:** `adminSystemApi.ts` có cấu trúc `if (IS_DEV) return mock; return mock;` — tức là cả production cũng trả mock. Cần sửa thành gọi `apiClient` thật.

---

## 1. Trang `/admin/system/clubs` — `AllClubsPage.tsx`

### Các API cần implement

#### 1.1 `GET /admin/system/clubs` — Danh sách tất cả CLB

**Query Parameters**

| Param | Type | Required | Mô tả |
|---|---|---|---|
| `status` | `string` | No | `active` / `suspended` / `pending_approval` |
| `search` | `string` | No | Tìm theo tên CLB, tên quản lý, tên tổ chức |
| `organization_id` | `string` | No | Filter theo tổ chức |
| `page` | `number` | No | Default: `0` |
| `page_size` | `number` | No | Default: `10` |

**Response — `200 OK`**

```json
{
  "code": 200,
  "message": "Success",
  "data": {
    "clubs": [
      {
        "id": "club-1",
        "name": "CLB Lập Trình BKU",
        "description": "Câu lạc bộ lập trình Đại học Bách Khoa",
        "logo_url": null,
        "organization_id": "org-1",
        "organization_name": "Đại học Bách Khoa TP.HCM",
        "status": "active",
        "member_count": 128,
        "pending_requests": 7,
        "admin_id": "u-1",
        "admin_name": "Nguyễn Văn An",
        "admin_email": "an.nguyen@hcmut.edu.vn",
        "admin_avatar_url": null,
        "tags": ["technology", "programming"],
        "created_at": "2024-09-01T00:00:00Z"
      }
    ]
  },
  "meta": {
    "total": 42,
    "per_page": 10,
    "current_page": 0,
    "total_pages": 5
  }
}
```

> **Note:** Frontend type `SystemClub` dùng `camelCase` — cần mapper snake_case → camelCase.
> **Note:** `meta` nằm ở root response, không nằm trong `data`.

#### 1.2 `PATCH /admin/system/clubs/:id/suspend` — Đình chỉ CLB

**Request Body:** không cần body (hoặc optional `reason`)

**Response — `200 OK`**
```json
{
  "code": 200,
  "message": "Club suspended",
  "data": { "id": "club-1", "status": "suspended" }
}
```

#### 1.3 `PATCH /admin/system/clubs/:id/activate` — Kích hoạt lại CLB

**Response — `200 OK`**
```json
{
  "code": 200,
  "message": "Club activated",
  "data": { "id": "club-1", "status": "active" }
}
```

### Thay đổi frontend cần làm

| File | Thay đổi |
|---|---|
| `src/features/admin/system/api/adminSystemApi.ts` | Thay `mockSystemApi.listAllClubs` bằng `apiClient.get('/admin/system/clubs', { params: filters })` |
| `src/features/admin/system/api/adminSystemApi.ts` | Thay `mockSystemApi.suspendClub` bằng `apiClient.patch('/admin/system/clubs/:id/suspend')` |
| `src/features/admin/system/api/adminSystemApi.ts` | Thay `mockSystemApi.activateClub` bằng `apiClient.patch('/admin/system/clubs/:id/activate')` |
| `AllClubsPage.tsx` | Stats `activeCount / pendingCount / suspendedCount` hiện tính từ data page hiện tại — nên lấy từ `meta` summary trả về API |

---

## 2. Trang `/admin/system/club-approvals` — `ClubApprovalsPage.tsx` (Tab Requests)

### Các API cần implement

#### 2.1 `GET /admin/system/club-requests` — Danh sách yêu cầu tạo CLB

**Query Parameters**

| Param | Type | Required | Mô tả |
|---|---|---|---|
| `status` | `string` | No | `pending` / `approved` / `rejected` / `all` |
| `search` | `string` | No | Tìm theo tên CLB hoặc tên người yêu cầu |
| `has_new_org` | `boolean` | No | Lọc các yêu cầu có tổ chức mới cần duyệt kèm |
| `page` | `number` | No | Default: `0` |
| `page_size` | `number` | No | Default: `10` |

**Response — `200 OK`**

```json
{
  "code": 200,
  "message": "Success",
  "data": {
    "requests": [
      {
        "id": "req-cr-1",
        "submitted_at": "2025-01-15T08:30:00Z",
        "status": "pending",
        "rejection_reason": null,
        "reviewed_at": null,
        "reviewed_by": null,
        "requester": {
          "id": "u-10",
          "full_name": "Trần Quốc Bảo",
          "email": "bao.tran@student.hcmut.edu.vn",
          "avatar_url": null
        },
        "club": {
          "name": "CLB Robotic HCMUT",
          "description": "Câu lạc bộ nghiên cứu và phát triển robot...",
          "tags": ["technology", "iot", "research"],
          "logo_url": null,
          "privacy_mode": "public",
          "contact_email": "robotic@hcmut.edu.vn"
        },
        "organization": {
          "id": "org-1",
          "name": "Đại học Bách Khoa TP.HCM",
          "is_new": false,
          "description": null,
          "website": null
        }
      }
    ]
  },
  "meta": {
    "total": 8,
    "per_page": 10,
    "current_page": 0,
    "total_pages": 1
  }
}
```

#### 2.2 `POST /admin/system/club-requests/:id/approve` — Duyệt yêu cầu tạo CLB

> Khi duyệt: backend tạo CLB mới + gán role `manager_clubs` cho `requester`.
> Nếu `organization.is_new === true`, backend cũng tạo Organization mới (hoặc dùng org đã được tạo trước đó).

**Request Body:** không cần body

**Response — `200 OK`**
```json
{
  "code": 200,
  "message": "Club request approved",
  "data": {
    "request_id": "req-cr-1",
    "status": "approved",
    "club_id": "club-new-001",
    "reviewed_at": "2026-05-17T10:00:00Z"
  }
}
```

#### 2.3 `POST /admin/system/club-requests/:id/reject` — Từ chối yêu cầu

> Backend gửi notification đến `requester` với `reason`.

**Request Body**
```json
{
  "reason": "Mô tả CLB không đủ rõ ràng, vui lòng bổ sung thêm thông tin."
}
```

| Field | Rule |
|---|---|
| `reason` | Required. Max 500 ký tự. |

**Response — `200 OK`**
```json
{
  "code": 200,
  "message": "Club request rejected",
  "data": {
    "request_id": "req-cr-1",
    "status": "rejected",
    "reviewed_at": "2026-05-17T10:00:00Z"
  }
}
```

### Thay đổi frontend cần làm

| File | Thay đổi |
|---|---|
| `adminSystemApi.ts` | Thay `listClubRequests` mock bằng `apiClient.get('/admin/system/club-requests', { params })` |
| `adminSystemApi.ts` | Thay `approveClubRequest` mock bằng `apiClient.post('/admin/system/club-requests/:id/approve')` |
| `adminSystemApi.ts` | Thay `rejectClubRequest` mock bằng `apiClient.post('/admin/system/club-requests/:id/reject', { reason })` |
| `ClubApprovalsPage.tsx` | `RejectDialog` đã có UI nhập lý do — đảm bảo `reason` được truyền vào `rejectClubRequest(requestId, reason)` |

---

## 3. Trang `/admin/system/organizations` — `ClubApprovalsPage.tsx` (Tab Organizations)

> **Note:** URL `/admin/system/organizations` và `/admin/system/club-approvals` đều render cùng component `ClubApprovalsPage.tsx`. Trang có 2 tab: "Yêu cầu CLB" và "Tổ chức". Khi vào `/organizations`, có thể cần auto-switch sang tab Organizations (hiện chưa làm).

### Các API cần implement

#### 3.1 `GET /admin/system/organizations` — Danh sách tổ chức

**Response — `200 OK`**

```json
{
  "code": 200,
  "message": "Success",
  "data": {
    "organizations": [
      {
        "id": "org-1",
        "name": "Đại học Bách Khoa TP.HCM",
        "description": "HCMUT",
        "website": "https://hcmut.edu.vn",
        "status": "active",
        "club_count": 2,
        "created_at": "2023-01-01T00:00:00Z"
      },
      {
        "id": "org-5",
        "name": "Đại học Mở TP.HCM",
        "description": "OU",
        "website": "https://ou.edu.vn",
        "status": "pending",
        "club_count": 0,
        "created_at": "2025-01-20T00:00:00Z"
      }
    ]
  }
}
```

> **Note:** Frontend type `OrgStatus = 'active' | 'pending' | 'rejected'`.

#### 3.2 `POST /admin/system/organizations/:id/approve` — Duyệt tổ chức

**Response — `200 OK`**
```json
{
  "code": 200,
  "message": "Organization approved",
  "data": { "id": "org-5", "status": "active" }
}
```

#### 3.3 `POST /admin/system/organizations/:id/reject` — Từ chối tổ chức

> **Câu hỏi cần xác nhận:** Khi từ chối org, các club requests liên kết với org đó có bị reject theo không?

**Request Body** (tùy chọn)
```json
{
  "reason": "Tổ chức không đủ điều kiện hợp lệ."
}
```

**Response — `200 OK`**
```json
{
  "code": 200,
  "message": "Organization rejected",
  "data": { "id": "org-5", "status": "rejected" }
}
```

### Thay đổi frontend cần làm

| File | Thay đổi |
|---|---|
| `adminSystemApi.ts` | Thay `listOrganizations` mock bằng `apiClient.get('/admin/system/organizations')` |
| `adminSystemApi.ts` | Thay `approveOrganization` mock bằng `apiClient.post('/admin/system/organizations/:id/approve')` |
| `adminSystemApi.ts` | Thay `rejectOrganization` mock bằng `apiClient.post('/admin/system/organizations/:id/reject')` |
| `ClubApprovalsPage.tsx` | Khi vào URL `/admin/system/organizations`, tự động active tab "Tổ chức" (dùng `useLocation` để detect) |

---

## Tóm tắt toàn bộ việc cần làm (checklist)

### Backend — 9 endpoints cần tạo mới

- [ ] `GET /admin/system/clubs` — list all clubs (paginated, filterable)
- [ ] `PATCH /admin/system/clubs/:id/suspend` — suspend club
- [ ] `PATCH /admin/system/clubs/:id/activate` — activate club
- [ ] `GET /admin/system/club-requests` — list club creation requests (paginated, filterable)
- [ ] `POST /admin/system/club-requests/:id/approve` — approve + create club + assign role
- [ ] `POST /admin/system/club-requests/:id/reject` — reject + notify requester
- [ ] `GET /admin/system/organizations` — list all organizations
- [ ] `POST /admin/system/organizations/:id/approve` — approve organization
- [ ] `POST /admin/system/organizations/:id/reject` — reject organization

### Frontend — `adminSystemApi.ts` (file duy nhất cần sửa logic)

- [ ] `listAllClubs` → gọi `apiClient.get('/admin/system/clubs', { params })`
- [ ] `suspendClub` → gọi `apiClient.patch('/admin/system/clubs/:id/suspend')`
- [ ] `activateClub` → gọi `apiClient.patch('/admin/system/clubs/:id/activate')`
- [ ] `listClubRequests` → gọi `apiClient.get('/admin/system/club-requests', { params })`
- [ ] `approveClubRequest` → gọi `apiClient.post('/admin/system/club-requests/:id/approve')`
- [ ] `rejectClubRequest` → gọi `apiClient.post('/admin/system/club-requests/:id/reject', { reason })`
- [ ] `listOrganizations` → gọi `apiClient.get('/admin/system/organizations')`
- [ ] `approveOrganization` → gọi `apiClient.post('/admin/system/organizations/:id/approve')`
- [ ] `rejectOrganization` → gọi `apiClient.post('/admin/system/organizations/:id/reject')`

### Frontend — Các fix nhỏ trên UI

- [ ] `AllClubsPage.tsx`: Stats (active/pending/suspended count) cần lấy từ `meta` summary thay vì đếm từ page hiện tại
- [ ] `ClubApprovalsPage.tsx`: Khi vào `/admin/system/organizations`, auto-switch sang tab Organizations (đọc `useLocation().pathname`)
- [ ] `adminSystemApi.ts`: Bỏ điều kiện `if (IS_DEV) return mock; return mock;` — production phải gọi API thật

---

## Mapper cần thêm (camelCase ↔ snake_case)

Frontend type (`model/types.ts`) dùng `camelCase`, API trả `snake_case`. Cần thêm mapper trong `adminSystemApi.ts`:

| API field | Frontend field |
|---|---|
| `logo_url` | `logoUrl` |
| `organization_id` | `organizationId` |
| `organization_name` | `organizationName` |
| `member_count` | `memberCount` |
| `pending_requests` | `pendingRequests` |
| `admin_id` | `adminId` |
| `admin_name` | `adminName` |
| `admin_email` | `adminEmail` |
| `admin_avatar_url` | `adminAvatarUrl` |
| `created_at` | `createdAt` |
| `submitted_at` | `submittedAt` |
| `rejection_reason` | `rejectionReason` |
| `reviewed_at` | `reviewedAt` |
| `reviewed_by` | `reviewedBy` |
| `full_name` | `fullName` |
| `avatar_url` | `avatarUrl` |
| `privacy_mode` | `privacyMode` |
| `contact_email` | `contactEmail` |
| `is_new` | `isNew` |
| `club_count` | `clubCount` |

---

## Edge Cases cần xác nhận

| # | Vấn đề |
|---|---|
| 1 | **Approve club request + org mới:** Khi `organization.is_new === true`, approve club request có tự động approve org theo không, hay admin phải duyệt org riêng? |
| 2 | **Reject org → cascade:** Khi từ chối một org, các club requests đang pending liên kết với org đó xử lý thế nào? |
| 3 | **Suspend club → members:** Khi đình chỉ CLB, thành viên của CLB có bị ảnh hưởng gì không (mất quyền truy cập tài nguyên CLB)? |
| 4 | **Stats count:** `AllClubsPage` hiện đang đếm active/pending/suspended từ page data → không chính xác khi có nhiều trang. API nên trả summary counts trong `meta`. |
| 5 | **Organizations URL:** `/admin/system/organizations` và `/admin/system/club-approvals` cùng render `ClubApprovalsPage` — cần auto-switch tab dựa trên URL. |
