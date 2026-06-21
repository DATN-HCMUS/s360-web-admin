# EPIC 10 — Club Manager: Events & Competitions Management

> **Status: DRAFT — Cần review.**
>
> Scope: Club manager (`role: manager_clubs`) quản lý sự kiện và cuộc thi của CLB tại `/club-manager/events` và `/club-manager/competitions`.
>
> **Quan trọng:** Đây là cùng API endpoints với EPIC 06 & EPIC 07 (`/admin/events`, `/admin/competitions`) — **KHÔNG phải endpoint riêng cho club-manager**. Sự khác biệt nằm ở việc lọc theo `clubId`. Tuy nhiên, types và API client trong codebase có **một số khác biệt so với spec EPIC 06/07** — doc này làm rõ những điểm đó.

---

## URLs liên quan

| URL | Page Component | Mô tả |
|-----|---------------|-------|
| `/club-manager/events` | `EventsPage.tsx` | Danh sách sự kiện của CLB |
| `/club-manager/events/create` | `EventFormPage.tsx` | Tạo sự kiện mới |
| `/club-manager/events/:eventId/edit` | `EventFormPage.tsx` | Sửa sự kiện |
| `/club-manager/competitions` | `CompetitionsPage.tsx` | Danh sách cuộc thi của CLB |
| `/club-manager/competitions/create` | `CompetitionFormPage.tsx` | Tạo cuộc thi mới |
| `/club-manager/competitions/:competitionId/edit` | `CompetitionFormPage.tsx` | Sửa cuộc thi |
| `/club-manager/competitions/:competitionId/teams` | `CompetitionTeamsPage.tsx` | Quản lý đội đăng ký |

---

## Hiện trạng

| Thành phần | Trạng thái | Ghi chú |
|---|---|---|
| `GET /admin/events` | ❌ **MOCK** | `adminEventApi.ts` — `IS_DEV` flag bypass real call |
| `GET /admin/events/:id` | ❌ **MOCK** | Như trên |
| `POST /admin/events` | ❌ **MOCK** | Như trên |
| `PATCH /admin/events/:id` | ❌ **MOCK** | Như trên |
| `DELETE /admin/events/:id` | ❌ **MOCK** | Như trên |
| `GET /admin/competitions` | ❌ **MOCK** | `adminCompetitionApi.ts` — `IS_DEV` flag |
| `GET /admin/competitions/:id` | ❌ **MOCK** | Như trên |
| `POST /admin/competitions` | ❌ **MOCK** | Như trên |
| `PATCH /admin/competitions/:id` | ❌ **MOCK** | Như trên |
| `DELETE /admin/competitions/:id` | ❌ **MOCK** | Như trên |
| `GET /admin/competitions/:id/teams` | ❌ **MOCK** | Như trên |
| `POST /admin/competitions/teams/:teamId/approve` | ❌ **MOCK** | Như trên |
| `POST /admin/competitions/teams/:teamId/reject` | ❌ **MOCK** | Như trên |
| `adminEventApi.ts` — real API path | ✅ **Đã viết** | Non-dev path đã có nhưng bị IS_DEV bypass |
| `adminCompetitionApi.ts` — real API path | ✅ **Đã viết** | Non-dev path đã có nhưng bị IS_DEV bypass |
| Frontend types (`AdminEvent`, `AdminCompetition`, ...) | ✅ **Có sẵn** | `model/types.ts` trong cả events lẫn competitions |

> **Khác với EPIC 06/07:** `adminEventApi.ts` và `adminCompetitionApi.ts` đã có real API call cho production — chỉ cần tắt `IS_DEV` mock hoặc kết nối backend. Không cần viết lại API layer.

---

## Điểm khác biệt quan trọng giữa codebase và EPIC 06/07 spec

### Events

| Điểm | EPIC 07 spec | Codebase thực tế (`model/types.ts`) | Cần điều chỉnh |
|---|---|---|---|
| `EventType` enum | `hackathon / workshop / club_meeting / competition / event` | `workshop / seminar / competition / networking / social / other` | ⚠️ Cần thống nhất — backend dùng enum nào? |
| `EventLocationType` | `in_person / online / hybrid` | `offline / online / hybrid` | ⚠️ `in_person` vs `offline` — cần thống nhất với backend |
| Event status | `draft / upcoming / past / cancelled` | `draft / upcoming / ongoing / past / cancelled` | ✅ Code có thêm `ongoing` — hợp lý |
| Field naming | `imageUrl`, `isOpen`, `bannerGradient` | `bannerUrl`, `maxParticipants`, `registeredCount` | ✅ Code dùng camelCase khác với EPIC 07 spec |
| `date` + `time` tách biệt | EPIC 07 dùng `date` và `time` riêng | Code dùng `startAt` + `endAt` | ✅ Dùng `startAt`/`endAt` — chuẩn hơn |
| `organizer` object | Có trong EPIC 07 response | Không có trong `AdminEvent` type | ⚠️ Cần xác nhận backend có trả `clubId`/`clubName` không |

### Competitions

| Điểm | EPIC 06 spec | Codebase thực tế (`model/types.ts`) | Cần điều chỉnh |
|---|---|---|---|
| Status `registration_open` | Có trong EPIC 06 | Code dùng `registration` (không có `_open`) | ⚠️ Cần thống nhất với backend |
| `CreateCompetitionInput` vs `CreateCompetitionPayload` | EPIC 06 có payload đầy đủ | `CreateCompetitionInput` trong code rất tối giản (chỉ 9 fields) | ⚠️ Cần mở rộng `CreateCompetitionInput` cho phù hợp với form UI |
| Team approve endpoint | `POST /competitions/:id/teams/:teamId/approve` | `POST /admin/competitions/teams/:teamId/approve` (không có `:id`) | ⚠️ Xác nhận endpoint format với backend |
| `TeamStatus` | `pending / approved / rejected` | `pending / approved / rejected / disqualified` | ✅ Code có thêm `disqualified` |

---

## 1. Events API — `/admin/events`

### 1.1 `GET /admin/events` — Danh sách sự kiện

> Dùng chung cho cả system admin và club-manager — phân biệt bằng `clubId` filter.

**API call trong `adminEventApi.ts`:**
```ts
apiClient.get('/admin/events', { params: { status, search, clubId, page, pageSize } })
```

**Query Parameters**

| Param | Type | Mô tả |
|---|---|---|
| `status` | `EventStatus` | `draft / upcoming / ongoing / past / cancelled` |
| `search` | `string` | Tìm theo title |
| `clubId` | `string` | **Bắt buộc cho club-manager** — lọc theo CLB |
| `page` | `number` | Default: `0` |
| `pageSize` | `number` | Default: `10` |

**Response — `200 OK`**

> Backend phải trả về shape match với `PagedResult<AdminEvent>`:

```json
{
  "data": [
    {
      "id": "evt-001",
      "title": "Workshop ReactJS",
      "description": "...",
      "bannerUrl": "https://cdn.student360.vn/events/banner.jpg",
      "status": "upcoming",
      "type": "workshop",
      "locationType": "offline",
      "location": "Phòng Lab 301, Tòa A",
      "onlineUrl": null,
      "startAt": "2026-06-15T08:00:00Z",
      "endAt": "2026-06-15T11:00:00Z",
      "maxParticipants": 50,
      "registeredCount": 23,
      "clubId": "club-1",
      "clubName": "CLB Lập Trình BKU",
      "createdAt": "2026-05-01T00:00:00Z",
      "updatedAt": "2026-05-02T00:00:00Z"
    }
  ],
  "total": 12,
  "page": 0,
  "pageSize": 10
}
```

> **Note:** Response format là `{ data, total, page, pageSize }` — **KHÔNG phải** `{ data: { events }, meta }` như EPIC 07 spec. Frontend `PagedResult<T>` type đã định nghĩa format này.

### 1.2 `GET /admin/events/:id` — Chi tiết sự kiện

```ts
apiClient.get(`/admin/events/${eventId}`)
```

Response: single `AdminEvent` object.

### 1.3 `POST /admin/events` — Tạo sự kiện

```ts
apiClient.post('/admin/events', input)
```

**Request Body** — shape `CreateEventInput`:

```json
{
  "title": "Workshop ReactJS",
  "description": "...",
  "type": "workshop",
  "locationType": "offline",
  "location": "Phòng Lab 301",
  "onlineUrl": null,
  "startAt": "2026-06-15T08:00:00Z",
  "endAt": "2026-06-15T11:00:00Z",
  "maxParticipants": 50,
  "bannerUrl": "https://cdn.student360.vn/events/banner.jpg",
  "clubId": "club-1"
}
```

> **Lưu ý `publishMode`:** `CreateEventInput` hiện **không có** field `publishMode` (khác với EPIC 07 spec). Nếu backend cần `publishMode`, phải bổ sung vào type và form.

**Response:** `AdminEvent` object (201 Created).

### 1.4 `PATCH /admin/events/:id` — Cập nhật sự kiện

```ts
apiClient.patch(`/admin/events/${eventId}`, input)
```

Body: `UpdateEventInput = Partial<Omit<CreateEventInput, 'clubId'>>` — gửi partial fields.

### 1.5 `DELETE /admin/events/:id` — Xóa / Hủy sự kiện

```ts
apiClient.delete(`/admin/events/${eventId}`)
```

> `DeleteEvent` trong code không gửi body (không có `reason` / `notify_participants` như EPIC 07 spec). Cần xác nhận với backend nếu muốn support cancel + notify.

---

## 2. Competitions API — `/admin/competitions`

### 2.1 `GET /admin/competitions` — Danh sách cuộc thi

```ts
apiClient.get('/admin/competitions', { params: { status, search, clubId, page, pageSize } })
```

**Response** — `PagedResult<AdminCompetition>` (cùng shape với events).

### 2.2 `GET /admin/competitions/:id` — Chi tiết cuộc thi

```ts
apiClient.get(`/admin/competitions/${competitionId}`)
```

### 2.3 `POST /admin/competitions` — Tạo cuộc thi

```ts
apiClient.post('/admin/competitions', input)
```

**Request Body** — `CreateCompetitionInput` (hiện rất tối giản):

```json
{
  "name": "HUST Hackathon 2026",
  "description": "...",
  "startDate": "2026-07-01T08:00:00Z",
  "endDate": "2026-07-02T08:00:00Z",
  "registrationDeadline": "2026-06-25T23:59:00Z",
  "maxTeams": 30,
  "maxTeamSize": 4,
  "minTeamSize": 2,
  "clubId": "club-1",
  "bannerUrl": "https://cdn.student360.vn/competitions/banner.jpg"
}
```

> ⚠️ `CreateCompetitionInput` thiếu nhiều fields so với `AdminCompetition` (không có `prizeTiers`, `locationType`, `requiresApproval`, `publishMode`, v.v.). Cần mở rộng type này để form hoạt động đúng.

### 2.4 `PATCH /admin/competitions/:id` — Cập nhật cuộc thi

```ts
apiClient.patch(`/admin/competitions/${competitionId}`, input)
```

### 2.5 `DELETE /admin/competitions/:id` — Xóa / Hủy cuộc thi

```ts
apiClient.delete(`/admin/competitions/${competitionId}`)
```

### 2.6 `GET /admin/competitions/:id/teams` — Danh sách đội

```ts
apiClient.get(`/admin/competitions/${competitionId}/teams`, { params: { status, search, page, pageSize } })
```

**Response** — `PagedResult<AdminTeam>`.

### 2.7 `POST /admin/competitions/teams/:teamId/approve` — Duyệt đội

```ts
apiClient.post(`/admin/competitions/teams/${teamId}/approve`)
```

> ⚠️ Endpoint trong code **không có `competitionId`** trong path: `/admin/competitions/teams/:teamId/approve`. Nếu backend dùng `/admin/competitions/:competitionId/teams/:teamId/approve` (như EPIC 06 spec), cần sửa `adminCompetitionApi.ts`.

### 2.8 `POST /admin/competitions/teams/:teamId/reject` — Từ chối đội

```ts
apiClient.post(`/admin/competitions/teams/${teamId}/reject`, { reason })
```

---

## 3. Việc cần làm (Checklist)

### Tắt mock — chỉ cần thay `IS_DEV` logic

Vấn đề chính: cả dev lẫn prod đều trả mock vì:
```ts
// Hiện tại (SAI):
if (IS_DEV) return mockEventApi.listEvents(filters);
// ... real call bên dưới không bao giờ được chạy
```

- [ ] `adminEventApi.ts`: Xóa/sửa `if (IS_DEV) return mock` cho tất cả 5 methods — để real API call chạy
- [ ] `adminCompetitionApi.ts`: Xóa/sửa `if (IS_DEV) return mock` cho tất cả 8 methods — để real API call chạy

### Align types với backend

- [ ] **`EventType` enum:** Xác nhận backend dùng `offline` hay `in_person` → sửa `EventLocationType` cho nhất quán
- [ ] **`EventType` enum:** Xác nhận backend dùng `workshop/seminar/...` hay `hackathon/club_meeting/...` như EPIC 07
- [ ] **`CompetitionStatus`:** Xác nhận backend dùng `registration` hay `registration_open`
- [ ] **`CreateCompetitionInput`:** Mở rộng thêm `prizeTiers`, `locationType`, `requiresApproval`, `publishMode`, v.v. cho phù hợp với `CompetitionFormPage` form
- [ ] **Team endpoint path:** Xác nhận `/admin/competitions/teams/:teamId/approve` hay `/admin/competitions/:id/teams/:teamId/approve`

### Event — thiếu `publishMode`

- [ ] Bổ sung `publishMode: 'draft' | 'publish_now' | 'scheduled'` vào `CreateEventInput` nếu backend hỗ trợ
- [ ] Bổ sung `scheduledPublishAt?: string` vào `CreateEventInput` nếu cần scheduled publish
- [ ] Bổ sung UI chọn publish mode trong `EventFormPage`

### Event — thiếu màn hình Edit

- [ ] `EventFormPage.tsx` hiện dùng chung cho create và edit (check `useParams` lấy `eventId`)
- [ ] Xác nhận route `/club-manager/events/:eventId/edit` đã được wire trong `RoleBasedRoutes.tsx` ✅ (đã có)
- [ ] Kiểm tra `EventFormPage` có load event data khi `eventId` có mặt không

### Cancel Event với notify

- [ ] `deleteEvent` hiện không gửi body — nếu muốn support `reason` + `notify_participants` như EPIC 07, cần:
  - Thêm `CancelEventInput { reason?: string; notifyParticipants: boolean }` vào types
  - Sửa `deleteEvent` API method nhận thêm payload
  - Thêm confirm dialog trong `EventsPage` trước khi delete

### Competition Teams

- [ ] `CompetitionTeamsPage` dùng `useRejectTeam` — cần có modal nhập `reason` trước khi reject (kiểm tra UI đã có chưa)

---

## 4. Status Enums — codebase (dùng làm source of truth)

### EventStatus

| Value | Ý nghĩa | Tab trong EventsPage |
|---|---|---|
| `draft` | Bản nháp | "Draft" |
| `upcoming` | Sắp diễn ra | "Upcoming" |
| `ongoing` | Đang diễn ra | "Ongoing" |
| `past` | Đã kết thúc | "Past" |
| `cancelled` | Đã hủy | (không có tab riêng) |

### CompetitionStatus

| Value | Ý nghĩa | Tab trong CompetitionsPage |
|---|---|---|
| `draft` | Bản nháp | "Draft" |
| `registration` | Đang mở đăng ký | "Registration" |
| `ongoing` | Đang diễn ra | "Ongoing" |
| `completed` | Đã kết thúc | "Completed" |
| `cancelled` | Đã hủy | (không có tab riêng) |

### TeamStatus

| Value | Ý nghĩa | Tab trong CompetitionTeamsPage |
|---|---|---|
| `pending` | Chờ duyệt | "Pending" |
| `approved` | Đã duyệt | "Approved" |
| `rejected` | Từ chối | "Rejected" |
| `disqualified` | Bị loại | "All" |

---

## 5. Edge Cases cần xác nhận

| # | Vấn đề |
|---|---|
| 1 | **`IS_DEV` mock:** Cả dev và prod đều bị bypass về mock. Cần quyết định: bỏ hoàn toàn mock hay chỉ dùng khi không có backend? |
| 2 | **Team endpoint:** `/admin/competitions/teams/:teamId/approve` vs `/admin/competitions/:id/teams/:teamId/approve` — cần confirm với backend |
| 3 | **`EventLocationType` offline vs in_person:** Frontend dùng `offline`, EPIC 07 spec dùng `in_person` — cần thống nhất trước khi implement |
| 4 | **`CreateCompetitionInput` quá tối giản:** Cần mở rộng hoặc dùng `CreateCompetitionPayload` (type phong phú hơn đã có trong types.ts) |
| 5 | **Club-manager chỉ thấy CLB của mình:** API phải tự filter theo club của user hoặc client phải gửi `clubId`. Xác nhận backend có enforce authorization không (manager chỉ modify được CLB của mình)? |
| 6 | **Cancel vs Delete:** Hiện `deleteEvent` và `deleteCompetition` không phân biệt. Nếu event/competition đã có participants/teams, nên cancel (soft) thay vì delete. |
| 7 | **Banner upload:** `ImageUploadField` lưu local URI — cần `useUploadImage` hook upload CDN trước khi submit (xem flow trong competitions đã có chưa). |
