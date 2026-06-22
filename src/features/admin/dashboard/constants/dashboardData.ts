export const HOT_INDUSTRIES = [
  { name: 'Công nghệ thông tin', applications: 4820, jobs: 312, growth: 24 },
  { name: 'Tài chính – Ngân hàng', applications: 3210, jobs: 198, growth: 11 },
  { name: 'Kỹ thuật & Sản xuất', applications: 2590, jobs: 175, growth: 8 },
  { name: 'Marketing & Truyền thông', applications: 2140, jobs: 143, growth: 16 },
  { name: 'Bán lẻ & FMCG', applications: 1870, jobs: 129, growth: 5 },
  { name: 'Giáo dục & Đào tạo', applications: 1540, jobs: 96, growth: 19 }
];

export const HOT_IT_ROLES = [
  { role: 'Lập trình viên Backend', pct: 28 },
  { role: 'Lập trình viên Frontend', pct: 21 },
  { role: 'Kỹ sư dữ liệu / AI', pct: 17 },
  { role: 'Kỹ sư DevOps / Cloud', pct: 14 },
  { role: 'Lập trình viên di động', pct: 11 },
  { role: 'Nhân sự kiểm thử phần mềm', pct: 9 }
];

export const HOT_ROLES_BY_INDUSTRY = {
  'Công nghệ thông tin': HOT_IT_ROLES,
  'Tài chính – Ngân hàng': [
    { role: 'Chuyên viên tín dụng', pct: 24 },
    { role: 'Phân tích tài chính', pct: 20 },
    { role: 'Giao dịch viên', pct: 17 },
    { role: 'Quản trị rủi ro', pct: 15 },
    { role: 'Kế toán tổng hợp', pct: 13 },
    { role: 'Kiểm toán nội bộ', pct: 11 }
  ],
  'Kỹ thuật & Sản xuất': [
    { role: 'Kỹ sư sản xuất', pct: 26 },
    { role: 'Kỹ sư cơ điện', pct: 21 },
    { role: 'Quản lý chất lượng (QA/QC)', pct: 18 },
    { role: 'Kỹ sư bảo trì', pct: 14 },
    { role: 'Lập kế hoạch sản xuất', pct: 12 },
    { role: 'Giám sát chuyền', pct: 9 }
  ],
  'Marketing & Truyền thông': [
    { role: 'Chuyên viên tiếp thị số', pct: 27 },
    { role: 'Chuyên viên tiếp thị nội dung', pct: 22 },
    { role: 'Chuyên viên tiếp thị hiệu suất', pct: 18 },
    { role: 'Chuyên viên mạng xã hội', pct: 14 },
    { role: 'Chuyên viên quan hệ công chúng', pct: 11 },
    { role: 'Chuyên viên thương hiệu', pct: 8 }
  ],
  'Bán lẻ & FMCG': [
    { role: 'Giám sát bán hàng', pct: 25 },
    { role: 'Nhân viên kinh doanh', pct: 23 },
    { role: 'Chuyên viên tiếp thị thương mại', pct: 17 },
    { role: 'Quản lý cửa hàng', pct: 14 },
    { role: 'Nhân viên trưng bày hàng hóa', pct: 12 },
    { role: 'Chăm sóc khách hàng', pct: 9 }
  ],
  'Giáo dục & Đào tạo': [
    { role: 'Giảng viên/Trainer', pct: 29 },
    { role: 'Chuyên viên học vụ', pct: 20 },
    { role: 'Tư vấn tuyển sinh', pct: 17 },
    { role: 'Thiết kế chương trình', pct: 13 },
    { role: 'Điều phối đào tạo', pct: 12 },
    { role: 'Chuyên viên khảo thí', pct: 9 }
  ]
} as const;

export const MONTHLY_TRENDS = {
  categories: ['T6/24', 'T7/24', 'T8/24', 'T9/24', 'T10/24', 'T11/24', 'T12/24', 'T1/25', 'T2/25', 'T3/25', 'T4/25', 'T5/25'],
  jobs: [110, 128, 142, 156, 170, 155, 130, 145, 162, 184, 203, 221],
  applications: [820, 950, 1080, 1220, 1340, 1190, 1050, 1130, 1280, 1460, 1610, 1740]
};
