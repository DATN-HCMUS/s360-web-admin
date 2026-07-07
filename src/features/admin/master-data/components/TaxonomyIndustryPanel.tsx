import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import type { AdminMasterDataItem } from '../model/types';
import { useTranslation } from 'react-i18next';

interface TaxonomyIndustryPanelProps {
  search: string;
  onSearchChange: (value: string) => void;
  industries: AdminMasterDataItem[];
  selectedIndustryId: string;
  mappingCountByIndustry: Map<string, number>;
  onSelectIndustry: (industryId: string) => void;
}

export default function TaxonomyIndustryPanel({
  search,
  onSearchChange,
  industries,
  selectedIndustryId,
  mappingCountByIndustry,
  onSelectIndustry
}: TaxonomyIndustryPanelProps) {
  const { t } = useTranslation();
  return (
    <Card variant="outlined" sx={{ borderRadius: 4, overflow: 'hidden', position: 'sticky', top: 80 }}>
      <Box sx={{ px: 2, pt: 1.5, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="overline" sx={{ fontSize: 10, letterSpacing: 1, color: 'text.secondary' }}>
          {t('admin.masterData.step1Label', 'Bước 1')}
        </Typography>
        <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.2, mb: 1 }}>
          {t('fields.industry', 'Ngành nghề')}
        </Typography>
        <Typography variant="caption" color="text.secondary" noWrap>
          {t('admin.masterData.selectIndustryFirst', 'Chọn một ngành nghề trước')}
        </Typography>
      </Box>

      <Box sx={{ px: 2, py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
        <TextField
          placeholder={t('taxonomy.search', 'Tìm kiếm...')}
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

      <Box sx={{ maxHeight: 480, overflowY: 'auto' }}>
        {industries.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 2 }}>
            {t('admin.masterData.noIndustryMatch', 'Không tìm thấy ngành nghề phù hợp.')}
          </Typography>
        )}

        {industries.map((item) => {
          const mappingCount = mappingCountByIndustry.get(item.id) ?? 0;
          const isSelected = item.id === selectedIndustryId;

          return (
            <Box
              key={item.id}
              onClick={() => onSelectIndustry(item.id)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.9,
                cursor: 'pointer',
                borderLeft: '3px solid',
                borderLeftColor: isSelected ? 'primary.main' : 'transparent',
                borderBottom: '1px solid',
                borderColor: 'divider',
                bgcolor: isSelected ? 'action.selected' : 'transparent',
                transition: 'background 0.12s, border-color 0.12s',
                '&:hover': { bgcolor: isSelected ? 'action.selected' : 'action.hover' },
                '&:last-child': { borderBottom: 'none' }
              }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" fontWeight={isSelected ? 700 : 400} noWrap color={isSelected ? 'primary.main' : 'text.primary'}>
                  {item.name}
                </Typography>
                <Typography variant="caption" color="text.disabled" noWrap>
                  {item.code}
                </Typography>
              </Box>
              <Chip
                size="small"
                label={mappingCount}
                color={mappingCount > 0 ? 'success' : 'default'}
                variant={isSelected ? 'filled' : 'outlined'}
                sx={{ flexShrink: 0, height: 20, fontSize: 11 }}
              />
            </Box>
          );
        })}
      </Box>
    </Card>
  );
}
