import type { AdminPost, CreateEventPostInput, PagedResult } from '../model/types';

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

export const MOCK_POSTS: AdminPost[] = [
  {
    id: 'post-1',
    title: 'Hướng dẫn học React từ A đến Z',
    content: `<h2>Giới thiệu</h2><p>React là một thư viện JavaScript phổ biến để xây dựng giao diện người dùng. Trong bài viết này, chúng ta sẽ tìm hiểu các khái niệm cơ bản đến nâng cao.</p><h2>Hooks cơ bản</h2><p>useState và useEffect là hai hooks quan trọng nhất bạn cần nắm vững khi bắt đầu học React.</p><p>Ví dụ về useState: quản lý trạng thái component đơn giản. useEffect: xử lý side effects như gọi API, subscription, v.v.</p>`,
    thumbnailUrl: 'https://picsum.photos/seed/post1/400/250',
    status: 'pending',
    author: { id: 'u1', fullName: 'Nguyễn Văn An', email: 'an.nv@hcmut.edu.vn', avatarUrl: 'https://i.pravatar.cc/40?img=1' },
    clubId: 'club-1',
    clubName: 'CLB Lập Trình BKU',
    submittedAt: '2026-05-10T09:00:00Z',
    reviewedAt: null,
    declineReason: null,
    tags: ['React', 'JavaScript', 'Frontend']
  },
  {
    id: 'post-2',
    title: 'Kinh nghiệm phỏng vấn tại các công ty công nghệ lớn',
    content: `<h2>Chuẩn bị trước khi phỏng vấn</h2><p>Việc chuẩn bị kỹ càng là chìa khóa thành công. Bạn cần nắm vững các cấu trúc dữ liệu và giải thuật cơ bản.</p><h2>Các câu hỏi thường gặp</h2><p>Data structures, system design, behavioral questions là 3 mảng chính bạn cần luyện tập.</p>`,
    thumbnailUrl: 'https://picsum.photos/seed/post2/400/250',
    status: 'pending',
    author: { id: 'u2', fullName: 'Trần Thị Bích', email: 'bich.tt@hcmut.edu.vn', avatarUrl: 'https://i.pravatar.cc/40?img=2' },
    clubId: 'club-1',
    clubName: 'CLB Lập Trình BKU',
    submittedAt: '2026-05-09T14:30:00Z',
    reviewedAt: null,
    declineReason: null,
    tags: ['Career', 'Interview', 'Tips']
  },
  {
    id: 'post-3',
    type: 'event',
    title: 'Tổng kết Hackathon mùa xuân 2026',
    content: `<h2>Kết quả</h2><p>CLB chúng ta đã tham gia và đạt giải nhì tại Hackathon mùa xuân 2026. Đây là một thành tích đáng tự hào!</p><p>Dự án của chúng ta là một ứng dụng hỗ trợ sinh viên tìm kiếm việc làm bán thời gian.</p>`,
    thumbnailUrl: 'https://picsum.photos/seed/post3/400/250',
    status: 'published',
    author: { id: 'u3', fullName: 'Lê Hoàng Cường', email: 'cuong.lh@hcmut.edu.vn', avatarUrl: 'https://i.pravatar.cc/40?img=3' },
    clubId: 'club-1',
    clubName: 'CLB Lập Trình BKU',
    submittedAt: '2026-04-20T08:00:00Z',
    reviewedAt: '2026-04-20T10:00:00Z',
    declineReason: null,
    tags: ['Hackathon', 'Event', 'Achievement'],
    attachments: [],
    pinned: true,
    eventMetadata: {
      startTime: '2026-04-18T08:00:00Z',
      endTime: '2026-04-18T17:00:00Z',
      location: 'Hội trường A5, HCMUT',
      onlinePlatform: null,
      externalRegistrationLink: 'https://forms.gle/example-hackathon'
    }
  },
  {
    id: 'post-4',
    title: 'Quảng cáo khóa học online không liên quan',
    content: `<p>Đây là nội dung quảng cáo không phù hợp với mục tiêu của CLB.</p>`,
    thumbnailUrl: null,
    status: 'declined',
    author: { id: 'u4', fullName: 'Phạm Minh Đức', email: 'duc.pm@hcmut.edu.vn', avatarUrl: 'https://i.pravatar.cc/40?img=4' },
    clubId: 'club-1',
    clubName: 'CLB Lập Trình BKU',
    submittedAt: '2026-05-05T11:00:00Z',
    reviewedAt: '2026-05-05T15:00:00Z',
    declineReason: 'Nội dung không phù hợp — mang tính quảng cáo thương mại, không phục vụ mục tiêu học thuật của CLB.',
    tags: []
  },
  {
    id: 'post-5',
    title: 'Workshop Machine Learning cơ bản — Tóm tắt nội dung',
    content: `<h2>Nội dung workshop</h2><p>Workshop kéo dài 4 giờ bao gồm các chủ đề: Linear Regression, Classification, Neural Networks cơ bản.</p><h2>Tài liệu</h2><p>Toàn bộ slide và code demo đã được upload lên drive của CLB.</p>`,
    thumbnailUrl: 'https://picsum.photos/seed/post5/400/250',
    status: 'pending',
    author: { id: 'u5', fullName: 'Võ Thị Hoa', email: 'hoa.vt@hcmut.edu.vn', avatarUrl: 'https://i.pravatar.cc/40?img=5' },
    clubId: 'club-1',
    clubName: 'CLB Lập Trình BKU',
    submittedAt: '2026-05-11T07:30:00Z',
    reviewedAt: null,
    declineReason: null,
    tags: ['Workshop', 'ML', 'AI']
  }
];

export const mockPostApi = {
  listPosts: async (filters?: {
    status?: string;
    search?: string;
    page?: number;
    pageSize?: number;
    clubId?: string;
  }): Promise<PagedResult<AdminPost>> => {
    await delay();
    let data = [...MOCK_POSTS];

    if (filters?.clubId) {
      data = data.filter((p) => p.clubId === filters.clubId);
    }
    if (filters?.status && filters.status !== 'all') {
      data = data.filter((p) => p.status === filters.status);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      data = data.filter((p) => p.title.toLowerCase().includes(q) || p.author.fullName.toLowerCase().includes(q));
    }
    data.sort((a, b) => {
      const pinnedDelta = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      if (pinnedDelta !== 0) return pinnedDelta;
      const aEvent = a.tags.some((tag) => tag.toLowerCase() === 'event') ? 1 : 0;
      const bEvent = b.tags.some((tag) => tag.toLowerCase() === 'event') ? 1 : 0;
      if (aEvent !== bEvent) return bEvent - aEvent;
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
    });

    const page = filters?.page ?? 0;
    const pageSize = filters?.pageSize ?? 10;
    const total = data.length;
    data = data.slice(page * pageSize, page * pageSize + pageSize);

    return { data, total, page, pageSize };
  },

  getPost: async (postId: string): Promise<AdminPost> => {
    await delay();
    return MOCK_POSTS.find((p) => p.id === postId) ?? MOCK_POSTS[0];
  },

  createEventPost: async (input: CreateEventPostInput): Promise<AdminPost> => {
    await delay(700);
    const post: AdminPost = {
      id: `post-${Date.now()}`,
      type: 'event',
      title: input.title,
      content: input.content,
      thumbnailUrl: input.images?.[0] ?? null,
      status: 'published',
      author: {
        id: 'manager',
        fullName: 'Quản trị viên CLB',
        email: 'club.manager@s360.edu.vn',
        avatarUrl: null
      },
      clubId: input.clubId,
      clubName: input.clubName ?? 'CLB hiện tại',
      submittedAt: new Date().toISOString(),
      reviewedAt: new Date().toISOString(),
      declineReason: null,
      tags: ['Event'],
      attachments: [...(input.images ?? []), ...(input.attachments ?? [])],
      pinned: input.pinned ?? true,
      eventMetadata: {
        startTime: input.startDateTime,
        endTime: input.endDateTime,
        location: input.location || null,
        onlinePlatform: input.onlinePlatform || null,
        externalRegistrationLink: input.registrationUrl
      }
    };
    MOCK_POSTS.unshift(post);
    return post;
  },

  approvePost: async ({ postId }: { postId: string }): Promise<AdminPost> => {
    await delay(600);
    const post = MOCK_POSTS.find((p) => p.id === postId) ?? MOCK_POSTS[0];
    return { ...post, status: 'published', reviewedAt: new Date().toISOString() };
  },

  declinePost: async ({ postId, reason }: { postId: string; reason: string }): Promise<AdminPost> => {
    await delay(600);
    const post = MOCK_POSTS.find((p) => p.id === postId) ?? MOCK_POSTS[0];
    return { ...post, status: 'declined', reviewedAt: new Date().toISOString(), declineReason: reason };
  }
};
