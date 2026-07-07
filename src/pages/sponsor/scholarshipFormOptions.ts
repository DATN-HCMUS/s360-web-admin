export const MAJOR_OPTIONS: string[] = [
  'Sinh học',
  'Công nghệ Sinh học',
  'Vật lý học',
  'Vật lý học / Công nghệ vật liệu điện tử & tin học / Công nghệ bán dẫn',
  'Hóa học',
  'Khoa học Vật liệu',
  'Địa chất học / Khoa học quản lý & kinh tế đất đai',
  'Hải dương học',
  'Khoa học Môi trường',
  'Toán học / Toán tin / Toán ứng dụng',
  'Khoa học Dữ liệu',
  'Khoa học Máy tính',
  'Trí tuệ Nhân tạo',
  'Công nghệ Thông tin',
  'Nhóm ngành Máy tính và CNTT',
  'Công nghệ Kỹ thuật Hóa học',
  'Công nghệ Vật liệu',
  'Công nghệ Kỹ thuật Môi trường',
  'Kỹ thuật Điện tử - Viễn thông',
  'Kỹ thuật Điện tử - Viễn thông / Thiết kế vi mạch',
  'Kỹ thuật Hạt nhân',
  'Vật lý Y khoa',
  'Kỹ thuật Địa chất',
  'Quản lý Tài nguyên và Môi trường'
];

export const MAJOR_SELECT_OPTIONS: string[] = ['all', ...MAJOR_OPTIONS];

export const UNIVERSITY_OPTIONS: string[] = [
  'Đại học Quốc gia TP.HCM',
  'Trường Đại học Khoa học Tự nhiên - ĐHQG-HCM',
  'Trường Đại học Bách khoa - ĐHQG-HCM',
  'Trường Đại học Khoa học Xã hội và Nhân văn - ĐHQG-HCM',
  'Trường Đại học Công nghệ Thông tin - ĐHQG-HCM',
  'Trường Đại học Kinh tế - Luật - ĐHQG-HCM',
  'Trường Đại học Quốc tế - ĐHQG-HCM',
  'Trường Đại học Sư phạm TP.HCM',
  'Trường Đại học Sài Gòn',
  'Trường Đại học Kinh tế TP.HCM',
  'Trường Đại học Tài chính - Marketing',
  'Trường Đại học Công nghiệp TP.HCM',
  'Trường Đại học Mở TP.HCM',
  'Trường Đại học Tôn Đức Thắng',
  'Trường Đại học Nguyễn Tất Thành',
  'Trường Đại học Văn Lang',
  'Trường Đại học Hoa Sen',
  'Trường Đại học HUTECH',
  'Trường Đại học Công nghệ Sài Gòn'
];

export const UNIVERSITY_SELECT_OPTIONS: string[] = ['all', ...UNIVERSITY_OPTIONS];

export const STRICT_DOCUMENT_TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'pdf', label: 'PDF (.pdf)' },
  { value: 'word', label: 'Word (.doc, .docx)' },
  { value: 'image', label: 'Hình ảnh (.jpg, .png, ...)' },
  { value: 'other', label: 'Khác' }
];

export const LEVEL_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'college', label: 'Cao đẳng' },
  { value: 'undergraduate', label: 'Đại học' },
  { value: 'graduate', label: 'Sau đại học' },
  { value: 'phd', label: 'Tiến sĩ' }
];

export const LEVEL_SELECT_OPTIONS: Array<{ value: string; label: string }> = [{ value: 'all', label: 'Tất cả' }, ...LEVEL_OPTIONS];

export const GPA_SCALE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '4', label: 'Hệ 4' },
  { value: '10', label: 'Hệ 10' }
];
