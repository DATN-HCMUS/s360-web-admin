export type MasterDataStatus = 'active' | 'inactive' | 'deprecated';

export type MasterDataStatusColor = 'default' | 'success' | 'warning';

export type FunctionSkillType = 'core' | 'support';

export const getMasterDataStatusLabel = (value: MasterDataStatus): string => {
  if (value === 'active') return 'Đang hoạt động';
  if (value === 'inactive') return 'Ngừng hoạt động';
  return 'Ngừng sử dụng';
};

export const getMasterDataStatusColor = (value: MasterDataStatus): MasterDataStatusColor => {
  if (value === 'active') return 'success';
  if (value === 'inactive') return 'warning';
  return 'default';
};

export const getFunctionSkillTypeLabel = (value: FunctionSkillType): string => {
  if (value === 'core') return 'Cốt lõi';
  return 'Hỗ trợ';
};
