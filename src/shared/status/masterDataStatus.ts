export type MasterDataStatus = 'active' | 'inactive' | 'deprecated';

export type MasterDataStatusColor = 'default' | 'success' | 'warning';

export type FunctionSkillType = 'core' | 'support';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getMasterDataStatusLabel = (value: MasterDataStatus, t?: any): string => {
  if (t) {
    if (value === 'active') return t('admin.masterData.statusActive', 'Đang hoạt động');
    if (value === 'inactive') return t('admin.masterData.statusInactive', 'Ngừng hoạt động');
    if (value === 'deprecated') return t('admin.masterData.statusDeprecated', 'Ngừng sử dụng');
  }
  if (value === 'active') return 'Đang hoạt động';
  if (value === 'inactive') return 'Ngừng hoạt động';
  return 'Ngừng sử dụng';
};

export const getMasterDataStatusColor = (value: MasterDataStatus): MasterDataStatusColor => {
  if (value === 'active') return 'success';
  if (value === 'inactive') return 'warning';
  return 'default';
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getFunctionSkillTypeLabel = (value: FunctionSkillType, t?: any): string => {
  if (t) {
    if (value === 'core') return t('admin.masterData.skillCore', 'Cốt lõi');
    return t('admin.masterData.skillSupport', 'Hỗ trợ');
  }
  if (value === 'core') return 'Cốt lõi';
  return 'Hỗ trợ';
};
