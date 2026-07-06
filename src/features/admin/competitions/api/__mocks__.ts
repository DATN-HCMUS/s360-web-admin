import type { AdminCompetition, AdminTeam, PagedResult } from '../model/types';

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

export const MOCK_COMPETITIONS: AdminCompetition[] = [
  {
    id: 'comp-1',
    name: 'BKU Code Championship 2026',
    description: 'Cuộc thi lập trình thường niên của CLB, dành cho tất cả sinh viên HCMUT. Đề thi theo dạng competitive programming.',
    bannerUrl: 'https://picsum.photos/seed/comp1/600/340',
    status: 'registration',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-03T00:00:00Z',
    registrationDeadline: '2026-05-25T23:59:00Z',
    maxTeams: 50,
    maxTeamSize: 3,
    minTeamSize: 2,
    teamCount: 18,
    approvedTeamCount: 15,
    clubId: 'club-1',
    clubName: 'CLB Lập Trình BKU',
    createdAt: '2026-04-01T00:00:00Z',
    updatedAt: '2026-05-10T00:00:00Z'
  },
  {
    id: 'comp-2',
    name: 'AI Hackathon — Mùa Hè',
    description: 'Hackathon tập trung vào ứng dụng AI trong giải quyết vấn đề thực tế. Hợp tác với VinAI Research.',
    bannerUrl: 'https://picsum.photos/seed/comp2/600/340',
    status: 'draft',
    startDate: '2026-07-10T00:00:00Z',
    endDate: '2026-07-11T00:00:00Z',
    registrationDeadline: '2026-07-05T23:59:00Z',
    maxTeams: 30,
    maxTeamSize: 4,
    minTeamSize: 2,
    teamCount: 0,
    approvedTeamCount: 0,
    clubId: 'club-1',
    clubName: 'CLB Lập Trình BKU',
    createdAt: '2026-05-01T00:00:00Z',
    updatedAt: '2026-05-11T00:00:00Z'
  },
  {
    id: 'comp-3',
    name: 'Web Dev Battle Spring 2026',
    description: 'Thi xây dựng web app trong 48 giờ. Chủ đề: EdTech.',
    bannerUrl: 'https://picsum.photos/seed/comp3/600/340',
    status: 'completed',
    startDate: '2026-03-15T00:00:00Z',
    endDate: '2026-03-17T00:00:00Z',
    registrationDeadline: '2026-03-10T23:59:00Z',
    maxTeams: 20,
    maxTeamSize: 3,
    minTeamSize: 2,
    teamCount: 20,
    approvedTeamCount: 20,
    clubId: 'club-1',
    clubName: 'CLB Lập Trình BKU',
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-03-18T00:00:00Z'
  }
];

const MOCK_TEAMS: AdminTeam[] = [
  {
    id: 'team-1',
    competitionId: 'comp-1',
    name: 'Code Crushers',
    status: 'pending',
    captainId: 'u1',
    registeredAt: '2026-05-10T10:00:00Z',
    reviewedAt: null,
    rejectReason: null,
    members: [
      {
        userId: 'u1',
        fullName: 'Nguyễn Văn An',
        email: 'an.nv@hcmut.edu.vn',
        avatarUrl: 'https://i.pravatar.cc/40?img=1',
        isCaptain: true
      },
      {
        userId: 'u2',
        fullName: 'Trần Thị Bích',
        email: 'bich.tt@hcmut.edu.vn',
        avatarUrl: 'https://i.pravatar.cc/40?img=2',
        isCaptain: false
      }
    ]
  },
  {
    id: 'team-2',
    competitionId: 'comp-1',
    name: 'Algorithm Masters',
    status: 'approved',
    captainId: 'u3',
    registeredAt: '2026-05-08T09:00:00Z',
    reviewedAt: '2026-05-09T10:00:00Z',
    rejectReason: null,
    members: [
      {
        userId: 'u3',
        fullName: 'Lê Hoàng Cường',
        email: 'cuong.lh@hcmut.edu.vn',
        avatarUrl: 'https://i.pravatar.cc/40?img=3',
        isCaptain: true
      },
      {
        userId: 'u4',
        fullName: 'Phạm Minh Đức',
        email: 'duc.pm@hcmut.edu.vn',
        avatarUrl: 'https://i.pravatar.cc/40?img=4',
        isCaptain: false
      },
      { userId: 'u5', fullName: 'Võ Thị Hoa', email: 'hoa.vt@hcmut.edu.vn', avatarUrl: 'https://i.pravatar.cc/40?img=5', isCaptain: false }
    ]
  },
  {
    id: 'team-3',
    competitionId: 'comp-1',
    name: 'Bug Hunters',
    status: 'pending',
    captainId: 'u6',
    registeredAt: '2026-05-11T07:00:00Z',
    reviewedAt: null,
    rejectReason: null,
    members: [
      {
        userId: 'u6',
        fullName: 'Đặng Quốc Hùng',
        email: 'hung.dq@hcmut.edu.vn',
        avatarUrl: 'https://i.pravatar.cc/40?img=6',
        isCaptain: true
      },
      {
        userId: 'u7',
        fullName: 'Lý Minh Khoa',
        email: 'khoa.lm@hcmut.edu.vn',
        avatarUrl: 'https://i.pravatar.cc/40?img=7',
        isCaptain: false
      }
    ]
  },
  {
    id: 'team-4',
    competitionId: 'comp-1',
    name: 'Stack Overflow',
    status: 'rejected',
    captainId: 'u8',
    registeredAt: '2026-05-07T15:00:00Z',
    reviewedAt: '2026-05-08T09:00:00Z',
    rejectReason: 'Số lượng thành viên không hợp lệ theo quy định (chỉ có 1 người).',
    members: [
      {
        userId: 'u8',
        fullName: 'Ngô Thanh Long',
        email: 'long.nt@hcmut.edu.vn',
        avatarUrl: 'https://i.pravatar.cc/40?img=8',
        isCaptain: true
      }
    ]
  },
  {
    id: 'team-5',
    competitionId: 'comp-1',
    name: 'Neural Network',
    status: 'approved',
    captainId: 'u9',
    registeredAt: '2026-05-06T11:00:00Z',
    reviewedAt: '2026-05-07T10:00:00Z',
    rejectReason: null,
    members: [
      { userId: 'u9', fullName: 'Bùi Thị Mai', email: 'mai.bt@hcmut.edu.vn', avatarUrl: 'https://i.pravatar.cc/40?img=9', isCaptain: true },
      { userId: 'u10', fullName: 'Hồ Văn Tú', email: 'tu.hv@hcmut.edu.vn', avatarUrl: 'https://i.pravatar.cc/40?img=10', isCaptain: false }
    ]
  }
];

export const mockCompetitionApi = {
  listCompetitions: async (filters?: {
    status?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PagedResult<AdminCompetition>> => {
    await delay();
    let data = [...MOCK_COMPETITIONS];

    if (filters?.status && filters.status !== 'all') {
      data = data.filter((c) => c.status === filters.status);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      data = data.filter((c) => c.name.toLowerCase().includes(q));
    }

    const page = filters?.page ?? 0;
    const pageSize = filters?.pageSize ?? 10;
    const total = data.length;
    data = data.slice(page * pageSize, page * pageSize + pageSize);

    return { data, total, page, pageSize };
  },

  getCompetition: async (competitionId: string): Promise<AdminCompetition> => {
    await delay();
    return MOCK_COMPETITIONS.find((c) => c.id === competitionId) ?? MOCK_COMPETITIONS[0];
  },

  createCompetition: async (input: Partial<AdminCompetition>): Promise<AdminCompetition> => {
    await delay(600);
    return { ...MOCK_COMPETITIONS[0], ...input, id: `comp-${Date.now()}` } as AdminCompetition;
  },

  updateCompetition: async ({
    competitionId,
    input
  }: {
    competitionId: string;
    input: Partial<AdminCompetition>;
  }): Promise<AdminCompetition> => {
    await delay(600);
    const comp = MOCK_COMPETITIONS.find((c) => c.id === competitionId) ?? MOCK_COMPETITIONS[0];
    return { ...comp, ...input };
  },

  deleteCompetition: async (_: { competitionId: string }): Promise<void> => {
    await delay(600);
  },

  listTeams: async (
    competitionId: string,
    filters?: { status?: string; search?: string; page?: number; pageSize?: number }
  ): Promise<PagedResult<AdminTeam>> => {
    await delay();
    let data = MOCK_TEAMS.filter((t) => t.competitionId === competitionId);

    if (filters?.status && filters.status !== 'all') {
      data = data.filter((t) => t.status === filters.status);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      data = data.filter((t) => t.name.toLowerCase().includes(q));
    }

    const page = filters?.page ?? 0;
    const pageSize = filters?.pageSize ?? 10;
    const total = data.length;
    data = data.slice(page * pageSize, page * pageSize + pageSize);

    return { data, total, page, pageSize };
  },

  approveTeam: async ({ teamId }: { teamId: string }): Promise<AdminTeam> => {
    await delay(600);
    const team = MOCK_TEAMS.find((t) => t.id === teamId) ?? MOCK_TEAMS[0];
    return { ...team, status: 'approved', reviewedAt: new Date().toISOString() };
  },

  rejectTeam: async ({ teamId, reason }: { teamId: string; reason?: string }): Promise<AdminTeam> => {
    await delay(600);
    const team = MOCK_TEAMS.find((t) => t.id === teamId) ?? MOCK_TEAMS[0];
    return { ...team, status: 'rejected', reviewedAt: new Date().toISOString(), rejectReason: reason ?? null };
  }
};
