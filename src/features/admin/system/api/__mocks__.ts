import type {
  ClubCreationRequest,
  ClubRequestFilters,
  PagedResult,
  SystemClub,
  SystemClubFilters,
  SystemOrganization
} from '../model/types';

const delay = (ms = 500) => new Promise((r) => setTimeout(r, ms));

// ── Mock system clubs ──────────────────────────────────────────────────────
export const MOCK_SYSTEM_CLUBS: SystemClub[] = [
  {
    id: 'club-1',
    name: 'CLB Lập Trình BKU',
    description: 'Câu lạc bộ lập trình Đại học Bách Khoa',
    logoUrl: '',
    organizationId: 'org-1',
    organizationName: 'Đại học Bách Khoa TP.HCM',
    status: 'active',
    memberCount: 128,
    pendingRequests: 7,
    adminId: 'u-1',
    adminName: 'Nguyễn Văn An',
    adminEmail: 'an.nguyen@hcmut.edu.vn',
    tags: ['technology', 'programming'],
    createdAt: '2024-09-01T00:00:00Z'
  },
  {
    id: 'club-2',
    name: 'CLB Âm Nhạc UIT',
    description: 'Câu lạc bộ âm nhạc Đại học CNTT',
    logoUrl: '',
    organizationId: 'org-2',
    organizationName: 'Đại học CNTT TP.HCM',
    status: 'active',
    memberCount: 65,
    pendingRequests: 2,
    adminId: 'u-2',
    adminName: 'Trần Thị Bình',
    adminEmail: 'binh.tran@uit.edu.vn',
    tags: ['music', 'social'],
    createdAt: '2024-10-15T00:00:00Z'
  },
  {
    id: 'club-3',
    name: 'CLB Thể Thao HCMUS',
    description: 'CLB thể thao tổng hợp HCMUS',
    logoUrl: '',
    organizationId: 'org-3',
    organizationName: 'Đại học Khoa học Tự nhiên TP.HCM',
    status: 'active',
    memberCount: 210,
    pendingRequests: 0,
    adminId: 'u-3',
    adminName: 'Lê Hoàng Cường',
    adminEmail: 'cuong.le@hcmus.edu.vn',
    tags: ['sports', 'social'],
    createdAt: '2024-08-20T00:00:00Z'
  },
  {
    id: 'club-4',
    name: 'CLB Nghiên Cứu AI',
    description: 'Nghiên cứu và ứng dụng AI',
    logoUrl: '',
    organizationId: 'org-1',
    organizationName: 'Đại học Bách Khoa TP.HCM',
    status: 'suspended',
    memberCount: 45,
    pendingRequests: 0,
    adminId: 'u-4',
    adminName: 'Phạm Minh Đức',
    adminEmail: 'duc.pham@hcmut.edu.vn',
    tags: ['ai', 'research'],
    createdAt: '2024-11-01T00:00:00Z'
  },
  {
    id: 'club-5',
    name: 'CLB Thiện Nguyện Xanh',
    description: 'Hoạt động xã hội và thiện nguyện',
    logoUrl: '',
    organizationId: 'org-4',
    organizationName: 'Đại học Kinh tế TP.HCM',
    status: 'pending_approval',
    memberCount: 0,
    pendingRequests: 0,
    adminId: 'u-5',
    adminName: 'Võ Thị Hoa',
    adminEmail: 'hoa.vo@uel.edu.vn',
    tags: ['social', 'volunteer'],
    createdAt: '2025-01-10T00:00:00Z'
  },
  {
    id: 'club-6',
    name: 'CLB Khởi Nghiệp UEH',
    description: 'Hỗ trợ sinh viên khởi nghiệp',
    logoUrl: '',
    organizationId: 'org-4',
    organizationName: 'Đại học Kinh tế TP.HCM',
    status: 'active',
    memberCount: 89,
    pendingRequests: 3,
    adminId: 'u-6',
    adminName: 'Nguyễn Thị Lan',
    adminEmail: 'lan.nguyen@uel.edu.vn',
    tags: ['business', 'startup'],
    createdAt: '2024-07-05T00:00:00Z'
  }
];

// ── Mock organizations ─────────────────────────────────────────────────────
export const MOCK_SYSTEM_ORGS: SystemOrganization[] = [
  {
    id: 'org-1',
    name: 'Đại học Bách Khoa TP.HCM',
    description: 'HCMUT',
    website: 'https://hcmut.edu.vn',
    status: 'active',
    clubCount: 2,
    createdAt: '2023-01-01T00:00:00Z'
  },
  {
    id: 'org-2',
    name: 'Đại học CNTT TP.HCM',
    description: 'UIT',
    website: 'https://uit.edu.vn',
    status: 'active',
    clubCount: 1,
    createdAt: '2023-01-01T00:00:00Z'
  },
  {
    id: 'org-3',
    name: 'Đại học Khoa học Tự nhiên TP.HCM',
    description: 'HCMUS',
    website: 'https://hcmus.edu.vn',
    status: 'active',
    clubCount: 1,
    createdAt: '2023-01-01T00:00:00Z'
  },
  {
    id: 'org-4',
    name: 'Đại học Kinh tế TP.HCM',
    description: 'UEH',
    website: 'https://ueh.edu.vn',
    status: 'active',
    clubCount: 2,
    createdAt: '2023-01-01T00:00:00Z'
  },
  {
    id: 'org-5',
    name: 'Đại học Mở TP.HCM',
    description: 'OU',
    website: 'https://ou.edu.vn',
    status: 'pending',
    clubCount: 0,
    createdAt: '2025-01-20T00:00:00Z'
  }
];

// ── Mock club creation requests ────────────────────────────────────────────
export const MOCK_CLUB_REQUESTS: ClubCreationRequest[] = [
  {
    id: 'req-cr-1',
    submittedAt: '2025-01-15T08:30:00Z',
    status: 'pending',
    requester: { id: 'u-10', fullName: 'Trần Quốc Bảo', email: 'bao.tran@student.hcmut.edu.vn' },
    club: {
      name: 'CLB Robotic HCMUT',
      description: 'Câu lạc bộ nghiên cứu và phát triển robot tại Bách Khoa. Hướng tới các cuộc thi robotic quốc gia và quốc tế.',
      tags: ['technology', 'iot', 'research'],
      privacyMode: 'public',
      contactEmail: 'robotic@hcmut.edu.vn'
    },
    organization: { id: 'org-1', name: 'Đại học Bách Khoa TP.HCM', isNew: false }
  },
  {
    id: 'req-cr-2',
    submittedAt: '2025-01-18T14:20:00Z',
    status: 'pending',
    requester: { id: 'u-11', fullName: 'Nguyễn Thị Mai', email: 'mai.nguyen@student.ou.edu.vn' },
    club: {
      name: 'CLB Nhiếp Ảnh Mở',
      description: 'CLB nhiếp ảnh và sáng tạo nội dung số, dành cho sinh viên yêu thích nghệ thuật ảnh.',
      tags: ['design', 'social'],
      privacyMode: 'public',
      contactEmail: 'photo.ou@gmail.com'
    },
    organization: {
      id: undefined,
      name: 'Đại học Mở TP.HCM',
      isNew: true,
      description: 'Trường đại học công lập tại TP.HCM, đa ngành đa lĩnh vực.',
      website: 'https://ou.edu.vn'
    }
  },
  {
    id: 'req-cr-3',
    submittedAt: '2025-01-20T09:00:00Z',
    status: 'pending',
    requester: { id: 'u-12', fullName: 'Lê Văn Hùng', email: 'hung.le@student.tdtu.edu.vn' },
    club: {
      name: 'CLB Kinh Doanh Số TDT',
      description: 'CLB nghiên cứu kinh doanh số, marketing online và thương mại điện tử.',
      tags: ['business', 'technology'],
      privacyMode: 'public',
      contactEmail: 'bizdigital.tdt@gmail.com'
    },
    organization: {
      id: undefined,
      name: 'Đại học Tôn Đức Thắng',
      isNew: true,
      description: 'Trường đại học ngoài công lập uy tín tại TP.HCM.',
      website: 'https://tdtu.edu.vn'
    }
  },
  {
    id: 'req-cr-4',
    submittedAt: '2025-01-10T11:00:00Z',
    status: 'approved',
    reviewedAt: '2025-01-12T09:00:00Z',
    reviewedBy: 'Admin',
    requester: { id: 'u-6', fullName: 'Nguyễn Thị Lan', email: 'lan.nguyen@uel.edu.vn' },
    club: {
      name: 'CLB Khởi Nghiệp UEH',
      description: 'Hỗ trợ sinh viên khởi nghiệp',
      tags: ['business'],
      privacyMode: 'public'
    },
    organization: { id: 'org-4', name: 'Đại học Kinh tế TP.HCM', isNew: false }
  },
  {
    id: 'req-cr-5',
    submittedAt: '2025-01-05T10:00:00Z',
    status: 'rejected',
    rejectionReason: 'Mô tả CLB không rõ ràng, vui lòng cung cấp thêm thông tin về hoạt động.',
    reviewedAt: '2025-01-07T14:00:00Z',
    reviewedBy: 'Admin',
    requester: { id: 'u-13', fullName: 'Phạm Văn Kiên', email: 'kien.pham@student.hcmut.edu.vn' },
    club: {
      name: 'CLB Test',
      description: 'test club',
      tags: [],
      privacyMode: 'public'
    },
    organization: { id: 'org-1', name: 'Đại học Bách Khoa TP.HCM', isNew: false }
  }
];

// ── Mock API ───────────────────────────────────────────────────────────────
export const mockSystemApi = {
  listAllClubs: async (filters?: SystemClubFilters): Promise<PagedResult<SystemClub>> => {
    await delay();
    let data = [...MOCK_SYSTEM_CLUBS];
    if (filters?.status && filters.status !== 'all') data = data.filter((c) => c.status === filters.status);
    if (filters?.organizationId) data = data.filter((c) => c.organizationId === filters.organizationId);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      data = data.filter(
        (c) =>
          c.name.toLowerCase().includes(q) || c.adminName.toLowerCase().includes(q) || (c.organizationName ?? '').toLowerCase().includes(q)
      );
    }
    const page = filters?.page ?? 0;
    const pageSize = filters?.pageSize ?? 20;
    const total = data.length;
    return { data: data.slice(page * pageSize, page * pageSize + pageSize), total, page, pageSize };
  },

  suspendClub: async (clubId: string): Promise<void> => {
    await delay(300);
    const club = MOCK_SYSTEM_CLUBS.find((c) => c.id === clubId);
    if (club) club.status = 'suspended';
  },

  activateClub: async (clubId: string): Promise<void> => {
    await delay(300);
    const club = MOCK_SYSTEM_CLUBS.find((c) => c.id === clubId);
    if (club) club.status = 'active';
  },

  listClubRequests: async (filters?: ClubRequestFilters): Promise<PagedResult<ClubCreationRequest>> => {
    await delay();
    let data = [...MOCK_CLUB_REQUESTS];
    if (filters?.status && filters.status !== 'all') data = data.filter((r) => r.status === filters.status);
    if (filters?.hasNewOrg) data = data.filter((r) => r.organization.isNew);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      data = data.filter(
        (r) =>
          r.club.name.toLowerCase().includes(q) ||
          r.requester.fullName.toLowerCase().includes(q) ||
          r.organization.name.toLowerCase().includes(q)
      );
    }
    const page = filters?.page ?? 0;
    const pageSize = filters?.pageSize ?? 20;
    const total = data.length;
    return { data: data.slice(page * pageSize, page * pageSize + pageSize), total, page, pageSize };
  },

  approveClubRequest: async (requestId: string): Promise<void> => {
    await delay(400);
    const req = MOCK_CLUB_REQUESTS.find((r) => r.id === requestId);
    if (req) {
      req.status = 'approved';
      req.reviewedAt = new Date().toISOString();
      req.reviewedBy = 'Admin';
    }
  },

  rejectClubRequest: async (requestId: string, reason: string): Promise<void> => {
    await delay(400);
    const req = MOCK_CLUB_REQUESTS.find((r) => r.id === requestId);
    if (req) {
      req.status = 'rejected';
      req.rejectionReason = reason;
      req.reviewedAt = new Date().toISOString();
      req.reviewedBy = 'Admin';
    }
  },

  listOrganizations: async (): Promise<SystemOrganization[]> => {
    await delay();
    return [...MOCK_SYSTEM_ORGS];
  },

  approveOrganization: async (orgId: string): Promise<void> => {
    await delay(300);
    const org = MOCK_SYSTEM_ORGS.find((o) => o.id === orgId);
    if (org) org.status = 'active';
  },

  rejectOrganization: async (orgId: string): Promise<void> => {
    await delay(300);
    const org = MOCK_SYSTEM_ORGS.find((o) => o.id === orgId);
    if (org) org.status = 'rejected';
  }
};
