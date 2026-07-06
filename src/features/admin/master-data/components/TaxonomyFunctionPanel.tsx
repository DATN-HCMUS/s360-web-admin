import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import { DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import type { AdminMasterDataItem } from '../model/types';
import { useTranslation } from 'react-i18next';

interface FunctionSkillStats {
  total: number;
  core: number;
  support: number;
}

interface TaxonomyFunctionPanelProps {
  search: string;
  onSearchChange: (value: string) => void;
  functions: AdminMasterDataItem[];
  selectedIndustryName?: string | null;
  selectedFunctionId: string;
  linkedFunctionIds: Set<string>;
  totalFunctionCount: number;
  skillStatsByFunction: Map<string, FunctionSkillStats>;
  onSelectFunction: (functionId: string) => void;
  onToggleLink: (functionId: string) => void;
  isMutating: boolean;
  isLoading: boolean;
  isError: boolean;
}

export default function TaxonomyFunctionPanel({
  search,
  onSearchChange,
  functions,
  selectedIndustryName,
  selectedFunctionId,
  linkedFunctionIds,
  totalFunctionCount,
  skillStatsByFunction,
  onSelectFunction,
  onToggleLink,
  isMutating,
  isLoading,
  isError
}: TaxonomyFunctionPanelProps) {
  const { t } = useTranslation();
  const linkedCount = linkedFunctionIds.size;
  const freeCount = Math.max(totalFunctionCount - linkedCount, 0);

  return (
    <Card variant="outlined" sx={{ borderRadius: 4, overflow: 'hidden' }}>
      <Box sx={{ px: 2, pt: 1.5, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="overline" sx={{ fontSize: 10, letterSpacing: 1, color: 'text.secondary' }}>
          {t('admin.masterData.step2Label', 'Bước 2')}
        </Typography>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {t('admin.masterData.tabFunctions', 'Vị trí công việc')}
          </Typography>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <Chip
              size="small"
              label={t('admin.masterData.linkedCount', '{{count}} đã liên kết', { count: linkedCount })}
              color={linkedCount > 0 ? 'success' : 'default'}
              variant="outlined"
              sx={{ height: 22, fontSize: 11 }}
            />
            <Chip size="small" label={t('admin.masterData.freeCount', '{{count}} chưa liên kết', { count: freeCount })} variant="outlined" sx={{ height: 22, fontSize: 11 }} />
          </Stack>
        </Stack>
        {selectedIndustryName ? (
          <Typography variant="caption" color="text.secondary" noWrap>
            {selectedIndustryName}
          </Typography>
        ) : (
          <Typography variant="caption" color="text.disabled">
            {t('admin.masterData.pickIndustryFirst', 'Chọn một ngành nghề trước')}
          </Typography>
        )}
      </Box>

      <Box sx={{ px: 2, py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
        <TextField
          placeholder={t('taxonomy.searchFunctions', 'Tìm kiếm vị trí...')}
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
      </Box>

      {isLoading && <DataLoadingState message={t('taxonomy.loadingMappings', 'Đang tải dữ liệu liên kết...')} sx={{ py: 5 }} />}
      {isError && <DataErrorState message={t('taxonomy.failedLoadMappings', 'Không thể tải dữ liệu liên kết')} sx={{ p: 1.5 }} />}

      {!isLoading && (
        <Box sx={{ maxHeight: 520, overflowY: 'auto' }}>
          {functions.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 2 }}>
              {t('admin.masterData.noFunctionMatch', 'Không tìm thấy vị trí phù hợp.')}
            </Typography>
          )}

          {functions.map((item) => {
            const isLinked = linkedFunctionIds.has(item.id);
            const isFocused = selectedFunctionId === item.id;
            const skillStats = skillStatsByFunction.get(item.id) ?? { total: 0, core: 0, support: 0 };

            return (
              <Box
                key={item.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1.5,
                  py: 0.9,
                  borderLeft: '3px solid',
                  borderLeftColor: isFocused ? 'primary.main' : isLinked ? 'success.main' : 'transparent',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  bgcolor: isFocused ? 'action.selected' : 'transparent',
                  transition: 'background 0.12s, border-color 0.12s',
                  '&:hover': { bgcolor: isFocused ? 'action.selected' : 'action.hover' },
                  '&:last-child': { borderBottom: 'none' }
                }}
              >
                <Box
                  sx={{ flex: 1, minWidth: 0, cursor: isLinked ? 'pointer' : 'default' }}
                  onClick={() => isLinked && onSelectFunction(item.id)}
                >
                  <Typography
                    variant="body2"
                    fontWeight={isFocused ? 700 : isLinked ? 500 : 400}
                    noWrap
                    color={isLinked ? 'text.primary' : 'text.disabled'}
                  >
                    {item.name}
                  </Typography>
                  <Typography variant="caption" color="text.disabled" noWrap>
                    {item.code}
                  </Typography>
                </Box>

                {isLinked && skillStats.total > 0 && (
                  <Stack direction="row" spacing={0.4} flexShrink={0}>
                    <Chip
                      size="small"
                      label={`${skillStats.core}C`}
                      color="success"
                      variant="outlined"
                      sx={{ height: 18, fontSize: 10, px: 0 }}
                    />
                    <Chip
                      size="small"
                      label={`${skillStats.support}S`}
                      color="info"
                      variant="outlined"
                      sx={{ height: 18, fontSize: 10, px: 0 }}
                    />
                  </Stack>
                )}

                <Tooltip title={isLinked ? t('admin.masterData.unlinkIndustry', 'Hủy liên kết với ngành nghề') : t('admin.masterData.linkIndustry', 'Liên kết với ngành nghề')}>
                  <IconButton
                    size="small"
                    color={isLinked ? 'error' : 'success'}
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggleLink(item.id);
                    }}
                    disabled={isMutating}
                    sx={{ flexShrink: 0 }}
                  >
                    {isLinked ? <LinkOffIcon sx={{ fontSize: 16 }} /> : <LinkIcon sx={{ fontSize: 16 }} />}
                  </IconButton>
                </Tooltip>
              </Box>
            );
          })}
        </Box>
      )}
    </Card>
  );
}
