import type { AdminEvent, PagedResult } from '../model/types';

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

export const MOCK_EVENTS: AdminEvent[] = [
  {
    id: 'event-1',
    title: 'Workshop React & TypeScript nâng cao',
    description:
      'Workshop dành cho thành viên đã có nền tảng React cơ bản, tập trung vào TypeScript, custom hooks và performance optimization.',
    bannerUrl: 'https://picsum.photos/seed/ev1/600/340',
    status: 'upcoming',
    type: 'workshop',
    locationType: 'offline',
    location: 'HCMUT — Tòa B4, Phòng 301',
    onlineUrl: null,
    startAt: '2026-05-20T08:00:00Z',
    endAt: '2026-05-20T12:00:00Z',
    maxParticipants: 40,
    registeredCount: 28,
    clubId: 'club-1',
    clubName: 'CLB Lập Trình BKU',
    createdAt: '2026-05-01T00:00:00Z',
    updatedAt: '2026-05-10T00:00:00Z'
  },
  {
    id: 'event-2',
    title: 'Hackathon Mùa Hè 2026',
    description: 'Cuộc thi lập trình 24 giờ liên tục với chủ đề "AI for Education". Giải thưởng lên đến 50 triệu đồng.',
    bannerUrl: 'https://picsum.photos/seed/ev2/600/340',
    status: 'upcoming',
    type: 'competition',
    locationType: 'hybrid',
    location: 'HCMUT — Hội trường A3',
    onlineUrl: 'https://meet.google.com/hack-2026',
    startAt: '2026-06-15T06:00:00Z',
    endAt: '2026-06-16T06:00:00Z',
    maxParticipants: 200,
    registeredCount: 156,
    clubId: 'club-1',
    clubName: 'CLB Lập Trình BKU',
    createdAt: '2026-04-20T00:00:00Z',
    updatedAt: '2026-05-05T00:00:00Z'
  },
  {
    id: 'event-3',
    title: 'Buổi gặp gỡ & networking tháng 5',
    description: 'Gặp gỡ, kết nối và chia sẻ kinh nghiệm giữa các thành viên CLB. Light food & drinks provided.',
    bannerUrl: 'https://picsum.photos/seed/ev3/600/340',
    status: 'ongoing',
    type: 'networking',
    locationType: 'offline',
    location: 'Coffee House — 123 Đinh Tiên Hoàng, Q.1',
    onlineUrl: null,
    startAt: '2026-05-11T14:00:00Z',
    endAt: '2026-05-11T17:00:00Z',
    maxParticipants: 30,
    registeredCount: 30,
    clubId: 'club-1',
    clubName: 'CLB Lập Trình BKU',
    createdAt: '2026-05-04T00:00:00Z',
    updatedAt: '2026-05-09T00:00:00Z'
  },
  {
    id: 'event-4',
    title: 'Seminar: Xu hướng AI/ML 2026',
    description: 'Diễn giả khách mời từ Google Việt Nam chia sẻ về các xu hướng AI mới nhất và cơ hội nghề nghiệp.',
    bannerUrl: 'https://picsum.photos/seed/ev4/600/340',
    status: 'past',
    type: 'seminar',
    locationType: 'online',
    location: null,
    onlineUrl: 'https://meet.google.com/seminar-ai',
    startAt: '2026-04-05T09:00:00Z',
    endAt: '2026-04-05T11:00:00Z',
    maxParticipants: 100,
    registeredCount: 87,
    clubId: 'club-1',
    clubName: 'CLB Lập Trình BKU',
    createdAt: '2026-03-20T00:00:00Z',
    updatedAt: '2026-04-06T00:00:00Z'
  },
  {
    id: 'event-5',
    title: 'Khoá học Git & GitHub cho người mới',
    description: 'Hướng dẫn sử dụng Git và GitHub từ cơ bản — dành cho thành viên mới tham gia CLB.',
    bannerUrl: null,
    status: 'draft',
    type: 'workshop',
    locationType: 'offline',
    location: 'HCMUT — Phòng máy tính B1-09',
    onlineUrl: null,
    startAt: '2026-05-25T13:00:00Z',
    endAt: '2026-05-25T17:00:00Z',
    maxParticipants: 25,
    registeredCount: 0,
    clubId: 'club-1',
    clubName: 'CLB Lập Trình BKU',
    createdAt: '2026-05-11T00:00:00Z',
    updatedAt: '2026-05-11T00:00:00Z'
  }
];

export const mockEventApi = {
  listEvents: async (filters?: {
    status?: string;
    search?: string;
    page?: number;
    pageSize?: number;
    clubId?: string;
  }): Promise<PagedResult<AdminEvent>> => {
    await delay();
    let data = [...MOCK_EVENTS];

    if (filters?.clubId) {
      data = data.filter((e) => e.clubId === filters.clubId);
    }
    if (filters?.status && filters.status !== 'all') {
      data = data.filter((e) => e.status === filters.status);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      data = data.filter((e) => e.title.toLowerCase().includes(q));
    }

    const page = filters?.page ?? 0;
    const pageSize = filters?.pageSize ?? 20;
    const total = data.length;
    data = data.slice(page * pageSize, page * pageSize + pageSize);

    return { data, total, page, pageSize };
  },

  getEvent: async (eventId: string): Promise<AdminEvent> => {
    await delay();
    return MOCK_EVENTS.find((e) => e.id === eventId) ?? MOCK_EVENTS[0];
  },

  createEvent: async (input: Partial<AdminEvent>): Promise<AdminEvent> => {
    await delay(600);
    return { ...MOCK_EVENTS[0], ...input, id: `event-${Date.now()}` } as AdminEvent;
  },

  updateEvent: async ({ eventId, input }: { eventId: string; input: Partial<AdminEvent> }): Promise<AdminEvent> => {
    await delay(600);
    const event = MOCK_EVENTS.find((e) => e.id === eventId) ?? MOCK_EVENTS[0];
    return { ...event, ...input };
  },

  deleteEvent: async (_: { eventId: string }): Promise<void> => {
    await delay(600);
  }
};
