import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import LinkIcon from '@mui/icons-material/Link';
import { DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import type { AdminFunctionSkillMapping, AdminMasterDataItem, FunctionSkillType } from '../model/types';
import { useTranslation } from 'react-i18next';

type StudioSkillFilterMode = 'all' | 'linked' | 'unlinked';

interface TaxonomySkillPanelProps {
  search: string;
  onSearchChange: (value: string) => void;
  filterMode: StudioSkillFilterMode;
  onFilterModeChange: (mode: StudioSkillFilterMode) => void;
  selectedFunctionId: string;
  selectedIndustryName?: string | null;
  selectedFunctionName?: string | null;
  coreCount: number;
  supportCount: number;
  skills: AdminMasterDataItem[];
  totalSkillsCount: number;
  skillMappingBySkillId: Map<string, AdminFunctionSkillMapping>;
  onApplySkillType: (skillId: string, nextType: FunctionSkillType | null) => void;
  isMutating: boolean;
  isLoading: boolean;
  isError: boolean;
}

export default function TaxonomySkillPanel({
  search,
  onSearchChange,
  filterMode,
  onFilterModeChange,
  selectedFunctionId,
  selectedIndustryName,
  selectedFunctionName,
  coreCount,
  supportCount,
  skills,
  totalSkillsCount,
  skillMappingBySkillId,
  onApplySkillType,
  isMutating,
  isLoading,
  isError
}: TaxonomySkillPanelProps) {
  const { t } = useTranslation();
  return (
    <Card variant="outlined" sx={{ borderRadius: 4, overflow: 'hidden' }}>
      <Box sx={{ px: 2, pt: 1.5, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="overline" sx={{ fontSize: 10, letterSpacing: 1, color: 'text.secondary' }}>
          {t('admin.masterData.step3Label', 'Bước 3')}
        </Typography>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {t('admin.skills.title', 'Kỹ năng')}
          </Typography>
          {selectedFunctionId && (
            <Stack direction="row" spacing={0.75}>
              <Chip size="small" label={t('admin.masterData.coreChipCount', '{{count}} cốt lõi', { count: coreCount })} color="success" variant="outlined" sx={{ height: 22, fontSize: 11 }} />
              <Chip size="small" label={t('admin.masterData.supportChipCount', '{{count}} hỗ trợ', { count: supportCount })} color="info" variant="outlined" sx={{ height: 22, fontSize: 11 }} />
            </Stack>
          )}
        </Stack>
        {selectedFunctionName ? (
          <Typography variant="caption" color="text.secondary" noWrap>
            {selectedIndustryName} {'\u2192'} {selectedFunctionName}
          </Typography>
        ) : (
          <Typography variant="caption" color="text.disabled">
            {t('admin.masterData.clickLinkedFunction', 'Click vào một vị trí đã liên kết để phân loại kỹ năng')}
          </Typography>
        )}
      </Box>

      {!selectedFunctionId ? (
        <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ py: 8, px: 3 }}>
          <LinkIcon sx={{ fontSize: 40, color: 'text.disabled' }} />
          <Typography variant="body2" color="text.secondary" textAlign="center">
            {t('admin.masterData.selectLinkedFunctionDesc', 'Chọn một vị trí đã liên kết ở Bước 2 để gán kỹ năng Cốt lõi hoặc Hỗ trợ.')}
          </Typography>
        </Stack>
      ) : (
        <>
          <Box sx={{ px: 2, py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Stack spacing={1}>
              <TextField
                placeholder={t('taxonomy.searchSkills', 'Tìm kiếm kỹ năng...')}
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                size="small"
                fullWidth
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                      </InputAdornment>
                    ),
                    endAdornment: search ? (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={() => onSearchChange('')}>
                          <ClearIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      </InputAdornment>
                    ) : null
                  }
                }}
              />
              <ToggleButtonGroup
                size="small"
                exclusive
                value={filterMode}
                onChange={(_, value) => value && onFilterModeChange(value)}
                sx={{ '& .MuiToggleButton-root': { py: 0.3, px: 1.5, fontSize: 12 } }}
              >
                <ToggleButton value="all">{t('common.all', 'Tất cả')}</ToggleButton>
                <ToggleButton value="linked">{t('admin.masterData.coreOrSupport', 'Cốt lõi / Hỗ trợ')}</ToggleButton>
                <ToggleButton value="unlinked">{t('admin.masterData.unlinked', 'Chưa gán')}</ToggleButton>
              </ToggleButtonGroup>
            </Stack>
          </Box>

          {isLoading && <DataLoadingState message={t('taxonomy.loadingMappings', 'Đang tải dữ liệu liên kết...')} sx={{ py: 5 }} />}
          {isError && <DataErrorState message={t('taxonomy.failedLoadMappings', 'Không thể tải dữ liệu liên kết')} sx={{ p: 1.5 }} />}

          {!isLoading && (
            <Box sx={{ maxHeight: 520, overflowY: 'auto' }}>
              {skills.length === 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 2 }}>
                  {t('admin.masterData.noSkillMatchFilter', 'Không có kỹ năng nào khớp với bộ lọc hiện tại.')}
                </Typography>
              )}

              {skills.map((skill, index) => {
                const mapped = skillMappingBySkillId.get(skill.id);
                const currentType = mapped?.type ?? null;

                return (
                  <Box
                    key={skill.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      px: 1.5,
                      py: 0.75,
                      borderLeft: '3px solid',
                      borderLeftColor: currentType === 'core' ? 'success.main' : currentType === 'support' ? 'info.main' : 'transparent',
                      borderBottom: index === skills.length - 1 ? 'none' : '1px solid',
                      borderColor: 'divider',
                      transition: 'border-color 0.12s'
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        fontWeight={currentType ? 600 : 400}
                        noWrap
                        color={currentType ? 'text.primary' : 'text.secondary'}
                      >
                        {skill.name}
                      </Typography>
                      <Typography variant="caption" color="text.disabled" noWrap>
                        {skill.code}
                      </Typography>
                    </Box>

                    <ToggleButtonGroup
                      size="small"
                      exclusive
                      value={currentType}
                      onChange={(_, newType) => onApplySkillType(skill.id, newType as FunctionSkillType | null)}
                      disabled={isMutating}
                      sx={{
                        flexShrink: 0,
                        '& .MuiToggleButton-root': { py: 0.3, px: 1.25, fontSize: 11 },
                        '& .MuiToggleButton-root.Mui-selected[value="core"]': {
                          bgcolor: 'success.main',
                          color: '#fff',
                          '&:hover': { bgcolor: 'success.dark' }
                        },
                        '& .MuiToggleButton-root.Mui-selected[value="support"]': {
                          bgcolor: 'info.main',
                          color: '#fff',
                          '&:hover': { bgcolor: 'info.dark' }
                        }
                      }}
                    >
                      <ToggleButton value="core">{t('admin.masterData.core', 'Cốt lõi')}</ToggleButton>
                      <ToggleButton value="support">{t('admin.masterData.support', 'Hỗ trợ')}</ToggleButton>
                    </ToggleButtonGroup>
                  </Box>
                );
              })}
            </Box>
          )}

          {totalSkillsCount > skills.length && (
            <Box sx={{ px: 2, py: 0.75, borderTop: '1px solid', borderColor: 'divider' }}>
              <Typography variant="caption" color="text.disabled">
                {t('admin.masterData.showingSkillsCount', 'Hiển thị {{shown}} trên {{total}} — tìm kiếm để thu hẹp kết quả', { shown: skills.length, total: totalSkillsCount })}
              </Typography>
            </Box>
          )}
        </>
      )}
    </Card>
  );
}
