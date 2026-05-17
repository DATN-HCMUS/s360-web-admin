import type {
  AdminClub,
  AdminClubDashboard,
  AdminMemberRequest,
  AdminClubSettings,
  AdminFormQuestion,
  Organization,
  CreateClubPayload,
  UpdateClubSettingsInput,
  UpdateFormQuestionsInput,
  MemberRequestFilters,
  PagedResult
} from '../model/types';

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

export const MOCK_ORGANIZATIONS: Organization[] = [
  {
    id: 'org-1',
    name: 'Trường ĐH Bách Khoa TP.HCM (HCMUT)',
    description: 'Trường đại học kỹ thuật hàng đầu tại TP.HCM',
    contactEmail: 'contact@hcmut.edu.vn',
    contactPhone: '028 3864 7256',
    websiteUrl: 'https://hcmut.edu.vn',
    address: '268 Lý Thường Kiệt, P.14, Q.10, TP.HCM'
  },
  {
    id: 'org-2',
    name: 'Trường ĐH Công nghệ Thông tin (UIT)',
    description: 'Đại học chuyên về CNTT trực thuộc ĐHQG TP.HCM',
    contactEmail: 'info@uit.edu.vn',
    websiteUrl: 'https://uit.edu.vn',
    address: 'Khu phố 6, P. Linh Trung, TP. Thủ Đức'
  },
  {
    id: 'org-3',
    name: 'Trường ĐH Khoa học Tự nhiên (HCMUS)',
    description: 'Đại học khoa học cơ bản thuộc ĐHQG TP.HCM',
    contactEmail: 'info@hcmus.edu.vn',
    websiteUrl: 'https://hcmus.edu.vn',
    address: '227 Nguyễn Văn Cừ, P.4, Q.5, TP.HCM'
  }
];

export const MOCK_CLUBS: AdminClub[] = [
  {
    id: 'club-1',
    name: 'CLB Lập Trình BKU',
    description: 'Câu lạc bộ lập trình của trường Bách Khoa TP.HCM',
    logoUrl: 'https://i.pravatar.cc/80?img=10',
    coverUrl: null,
    privacyMode: 'private',
    approvalMode: 'manual',
    memberCount: 128,
    pendingRequestCount: 7,
    postCount: 45,
    eventCount: 12,
    organizationId: 'org-1',
    organizationName: 'Trường ĐH Bách Khoa TP.HCM (HCMUT)',
    contactEmail: 'clblaptrinh@hcmut.edu.vn',
    tags: ['technology', 'academic'],
    createdAt: '2024-09-01T00:00:00Z',
    updatedAt: '2026-05-10T00:00:00Z'
  },
  {
    id: 'club-2',
    name: 'CLB Khởi Nghiệp HCMUT',
    description: 'Câu lạc bộ hỗ trợ sinh viên khởi nghiệp',
    logoUrl: 'https://i.pravatar.cc/80?img=11',
    coverUrl: null,
    privacyMode: 'public',
    approvalMode: 'auto',
    memberCount: 64,
    pendingRequestCount: 2,
    postCount: 20,
    eventCount: 5,
    organizationId: 'org-1',
    organizationName: 'Trường ĐH Bách Khoa TP.HCM (HCMUT)',
    contactEmail: 'startup@hcmut.edu.vn',
    tags: ['business', 'social'],
    createdAt: '2024-10-15T00:00:00Z',
    updatedAt: '2026-05-08T00:00:00Z'
  }
];

const MOCK_REQUESTS: AdminMemberRequest[] = [
  {
    id: 'req-1',
    clubId: 'club-1',
    userId: 'u1',
    user: {
      id: 'u1',
      fullName: 'Nguyễn Văn An',
      email: 'an.nv@hcmut.edu.vn',
      avatarUrl: 'https://i.pravatar.cc/40?img=1',
      university: 'HCMUT'
    },
    status: 'pending',
    answers: [
      { questionId: 'q1', question: 'Tại sao bạn muốn tham gia?', answer: 'Tôi muốn học hỏi và phát triển kỹ năng lập trình.' },
      { questionId: 'q2', question: 'Bạn có kinh nghiệm gì?', answer: 'Python, JavaScript, 1 năm kinh nghiệm.' }
    ],
    submittedAt: '2026-05-09T08:30:00Z',
    reviewedAt: null,
    reviewNote: null
  },
  {
    id: 'req-2',
    clubId: 'club-1',
    userId: 'u2',
    user: {
      id: 'u2',
      fullName: 'Trần Thị Bích',
      email: 'bich.tt@hcmut.edu.vn',
      avatarUrl: 'https://i.pravatar.cc/40?img=2',
      university: 'HCMUT'
    },
    status: 'pending',
    answers: [{ questionId: 'q1', question: 'Tại sao bạn muốn tham gia?', answer: 'Tôi yêu thích lập trình từ nhỏ.' }],
    submittedAt: '2026-05-08T14:00:00Z',
    reviewedAt: null,
    reviewNote: null
  },
  {
    id: 'req-3',
    clubId: 'club-1',
    userId: 'u3',
    user: {
      id: 'u3',
      fullName: 'Lê Hoàng Cường',
      email: 'cuong.lh@hcmut.edu.vn',
      avatarUrl: 'https://i.pravatar.cc/40?img=3',
      university: 'UIT'
    },
    status: 'approved',
    answers: [],
    submittedAt: '2026-05-01T09:00:00Z',
    reviewedAt: '2026-05-02T10:00:00Z',
    reviewNote: null
  },
  {
    id: 'req-4',
    clubId: 'club-1',
    userId: 'u4',
    user: {
      id: 'u4',
      fullName: 'Phạm Minh Đức',
      email: 'duc.pm@hcmut.edu.vn',
      avatarUrl: 'https://i.pravatar.cc/40?img=4',
      university: 'HCMUT'
    },
    status: 'rejected',
    answers: [{ questionId: 'q1', question: 'Tại sao bạn muốn tham gia?', answer: 'Muốn networking.' }],
    submittedAt: '2026-04-28T11:00:00Z',
    reviewedAt: '2026-04-29T09:00:00Z',
    reviewNote: 'Đơn chưa đủ thông tin cần thiết.'
  },
  {
    id: 'req-5',
    clubId: 'club-1',
    userId: 'u5',
    user: {
      id: 'u5',
      fullName: 'Võ Thị Hoa',
      email: 'hoa.vt@hcmut.edu.vn',
      avatarUrl: 'https://i.pravatar.cc/40?img=5',
      university: 'HCMUT'
    },
    status: 'pending',
    answers: [{ questionId: 'q1', question: 'Tại sao bạn muốn tham gia?', answer: 'Muốn học thêm về AI/ML.' }],
    submittedAt: '2026-05-10T07:00:00Z',
    reviewedAt: null,
    reviewNote: null
  }
];

const MOCK_SETTINGS: AdminClubSettings = {
  clubId: 'club-1',
  privacyMode: 'private',
  approvalMode: 'manual',
  requireAdminApproval: true,
  whoCanJoin: 'students_only',
  applicationFormEnabled: true,
  allowMemberPosts: true,
  allowMemberEvents: false,
  maxMembers: 200
};

const MOCK_FORM_QUESTIONS: AdminFormQuestion[] = [
  { id: 'q1', clubId: 'club-1', order: 1, label: 'Tại sao bạn muốn tham gia CLB?', type: 'paragraph', required: true, options: null },
  {
    id: 'q2',
    clubId: 'club-1',
    order: 2,
    label: 'Bạn có kinh nghiệm lập trình không?',
    type: 'multiple_choice',
    required: true,
    options: ['Chưa có', 'Cơ bản', 'Trung bình', 'Nâng cao']
  },
  { id: 'q3', clubId: 'club-1', order: 3, label: 'Link GitHub của bạn (nếu có)', type: 'short_text', required: false, options: null },
  { id: 'q4', clubId: 'club-1', order: 4, label: 'Upload CV / Portfolio', type: 'file_attachment', required: false, options: null }
];

// Mock API implementations
export const mockClubApi = {
  listOrganizations: async (_search?: string): Promise<Organization[]> => {
    await delay(300);
    if (_search) {
      const q = _search.toLowerCase();
      return MOCK_ORGANIZATIONS.filter((o) => o.name.toLowerCase().includes(q));
    }
    return MOCK_ORGANIZATIONS;
  },

  createOrganization: async (input: Partial<Organization>): Promise<Organization> => {
    await delay(600);
    return { ...input, id: `org-${Date.now()}` } as Organization;
  },

  createClub: async (input: CreateClubPayload): Promise<AdminClub> => {
    await delay(800);
    return {
      id: `club-${Date.now()}`,
      name: input.name,
      description: input.description,
      logoUrl: input.logoUrl ?? null,
      coverUrl: input.bannerUrl ?? null,
      privacyMode: 'public',
      approvalMode: input.visibilityMode === 'publish_now' ? 'auto' : 'manual',
      memberCount: 1,
      pendingRequestCount: 0,
      postCount: 0,
      eventCount: 0,
      organizationId: input.organizationId,
      organizationName: input.organizationName,
      contactEmail: input.contactEmail,
      tags: input.tags,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  },

  listManagedClubs: async (): Promise<AdminClub[]> => {
    await delay();
    return MOCK_CLUBS;
  },

  getDashboard: async (clubId: string): Promise<AdminClubDashboard> => {
    await delay();
    const club = MOCK_CLUBS.find((c) => c.id === clubId) ?? MOCK_CLUBS[0];
    return {
      club,
      stats: {
        totalMembers: club.memberCount,
        pendingRequests: club.pendingRequestCount,
        totalPosts: club.postCount,
        totalEvents: club.eventCount
      },
      recentRequests: MOCK_REQUESTS.slice(0, 5)
    };
  },

  getSettings: async (_clubId: string): Promise<AdminClubSettings> => {
    await delay();
    return MOCK_SETTINGS;
  },

  updateSettings: async ({ input }: { clubId: string; input: UpdateClubSettingsInput }): Promise<AdminClubSettings> => {
    await delay(600);
    return { ...MOCK_SETTINGS, ...input };
  },

  getFormQuestions: async (_clubId: string): Promise<AdminFormQuestion[]> => {
    await delay();
    return MOCK_FORM_QUESTIONS;
  },

  updateFormQuestions: async ({ input }: { clubId: string; input: UpdateFormQuestionsInput }): Promise<AdminFormQuestion[]> => {
    await delay(600);
    return input.questions as AdminFormQuestion[];
  },

  listMemberRequests: async (_clubId: string, filters?: MemberRequestFilters): Promise<PagedResult<AdminMemberRequest>> => {
    await delay();
    let data = [...MOCK_REQUESTS];

    if (filters?.status && filters.status !== 'all') {
      data = data.filter((r) => r.status === filters.status);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      data = data.filter((r) => r.user.fullName.toLowerCase().includes(q) || r.user.email.toLowerCase().includes(q));
    }

    const page = filters?.page ?? 0;
    const pageSize = filters?.pageSize ?? 10;
    const total = data.length;
    data = data.slice(page * pageSize, page * pageSize + pageSize);

    return { data, total, page, pageSize };
  },

  getMemberRequest: async (requestId: string): Promise<AdminMemberRequest> => {
    await delay();
    return MOCK_REQUESTS.find((r) => r.id === requestId) ?? MOCK_REQUESTS[0];
  },

  approveRequest: async ({ requestId }: { requestId: string }): Promise<AdminMemberRequest> => {
    await delay(600);
    const req = MOCK_REQUESTS.find((r) => r.id === requestId) ?? MOCK_REQUESTS[0];
    return { ...req, status: 'approved', reviewedAt: new Date().toISOString() };
  },

  rejectRequest: async ({ requestId, reason }: { requestId: string; reason?: string }): Promise<AdminMemberRequest> => {
    await delay(600);
    const req = MOCK_REQUESTS.find((r) => r.id === requestId) ?? MOCK_REQUESTS[0];
    return { ...req, status: 'rejected', reviewedAt: new Date().toISOString(), reviewNote: reason ?? null };
  }
};
