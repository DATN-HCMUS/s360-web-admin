import { useState, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Typography, InputBase, Select, MenuItem, Button, Stack, type SelectChangeEvent } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { Search, Tune, Add } from '@mui/icons-material';

import type { HrScholarshipListItem as ScholarshipListItem, HrScholarshipStatus as ScholarshipStatus } from '../model/types';
import { useScholarships, useDeleteScholarship, useDuplicateScholarship, useStatsSummary } from 'features/hr/scholarships';
import { ScholarshipCard } from '../components';
import { DataEmptyState, DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import PageShell from 'shared/ui/components/PageShell';
import FilterBar from 'shared/ui/components/FilterBar';
import SectionCard from 'shared/ui/components/SectionCard';
import { useDebouncedValue } from 'shared/hooks';
import ScholarshipDeleteDialog from '../components/ScholarshipDeleteDialog';
import ScholarshipAdvancedFilterDialog from '../components/ScholarshipAdvancedFilterDialog';
import ScholarshipStatsOverview from '../components/ScholarshipStatsOverview';
import { useTranslation } from 'react-i18next';

// ==============================|| SCHOLARSHIPS PAGE ||============================== //

const Scholarships = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('search') ?? '';
  const statusFilter = (searchParams.get('status') as ScholarshipStatus | 'all') ?? 'all';
  const page = Number(searchParams.get('page') ?? '1');
  const sortField = (searchParams.get('sort') as 'createdAt' | 'deadline' | 'amount') ?? 'createdAt';
  const sortOrder = (searchParams.get('order') as 'asc' | 'desc') ?? 'desc';

  const setSearchQuery = useCallback(
    (v: string) =>
      setSearchParams(
        (p) => {
          if (v) p.set('search', v);
          else p.delete('search');
          p.delete('page');
          return p;
        },
        { replace: true }
      ),
    [setSearchParams]
  );
  const setPage = useCallback(
    (v: number) =>
      setSearchParams(
        (p) => {
          if (v > 1) p.set('page', String(v));
          else p.delete('page');
          return p;
        },
        { replace: true }
      ),
    [setSearchParams]
  );
  const setStatusFilter = useCallback(
    (v: ScholarshipStatus | 'all') =>
      setSearchParams(
        (p) => {
          if (v && v !== 'all') p.set('status', v);
          else p.delete('status');
          p.delete('page');
          return p;
        },
        { replace: true }
      ),
    [setSearchParams]
  );
  const setSortField = useCallback(
    (v: 'createdAt' | 'deadline' | 'amount') =>
      setSearchParams(
        (p) => {
          p.set('sort', v);
          p.delete('page');
          return p;
        },
        { replace: true }
      ),
    [setSearchParams]
  );
  const setSortOrder = useCallback(
    (v: 'asc' | 'desc') =>
      setSearchParams(
        (p) => {
          p.set('order', v);
          p.delete('page');
          return p;
        },
        { replace: true }
      ),
    [setSearchParams]
  );

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [scholarshipToDelete, setScholarshipToDelete] = useState<ScholarshipListItem | null>(null);
  const [advancedFilterOpen, setAdvancedFilterOpen] = useState(false);
  const debouncedSearch = useDebouncedValue(searchQuery, 400);

  // API Calls
  const {
    data: scholarshipsData,
    isLoading,
    isError
  } = useScholarships({
    page,
    limit: 10,
    search: debouncedSearch,
    status: statusFilter,
    sort: sortField,
    order: sortOrder
  });
  const { data: statsData } = useStatsSummary();
  const deleteScholarship = useDeleteScholarship();
  const duplicateScholarship = useDuplicateScholarship();

  const scholarships = useMemo(() => scholarshipsData?.items || [], [scholarshipsData?.items]);
  const totalCount = scholarshipsData?.total || 0;

  // Handlers
  const handleCreateScholarship = useCallback(() => {
    navigate('/hr/scholarships/create');
  }, [navigate]);

  const handleViewApplications = useCallback(
    (id: string) => {
      navigate(`/hr/scholarships/${id}/applications`);
    },
    [navigate]
  );

  const handleViewDetails = useCallback(
    (id: string) => {
      navigate(`/hr/scholarships/${id}`);
    },
    [navigate]
  );

  const handleEdit = useCallback(
    (id: string) => {
      const matched = scholarships.find((item) => item.id === id);
      navigate(`/hr/scholarships/${id}/edit`, {
        state: matched ? { scholarshipPrefill: matched } : undefined
      });
    },
    [navigate, scholarships]
  );

  const handleDuplicate = useCallback(
    (id: string) => {
      duplicateScholarship.mutate(id);
    },
    [duplicateScholarship]
  );

  const handleDeleteClick = useCallback((scholarship: ScholarshipListItem) => {
    setScholarshipToDelete(scholarship);
    setDeleteDialogOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (scholarshipToDelete) {
      deleteScholarship.mutate(scholarshipToDelete.id);
      setDeleteDialogOpen(false);
      setScholarshipToDelete(null);
    }
  }, [scholarshipToDelete, deleteScholarship]);

  const handleStatusFilterChange = (event: SelectChangeEvent<string>) => {
    setStatusFilter(event.target.value as ScholarshipStatus | 'all');
  };

  return (
    <PageShell
      eyebrow={t('scholarships.eyebrow')}
      title={t('scholarships.title')}
      subtitle={t('scholarships.subtitle')}
      actions={
        <Button variant="contained" startIcon={<Add />} onClick={handleCreateScholarship} sx={{ whiteSpace: 'nowrap' }}>
          {t('scholarships.createBtn', 'Tạo học bổng')}
        </Button>
      }
    >
      {/* Error Alert */}
      {isError ? <DataErrorState message={t('scholarships.loadError')} sx={{ p: 0 }} /> : null}

      <ScholarshipStatsOverview theme={theme} statsData={statsData} />

      {/* Search & Filter */}
      <FilterBar sticky topOffset={10}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ flex: 1, minWidth: 250, px: 1 }}>
          <Search color="action" />
          <InputBase
            placeholder={t('scholarships.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
            }}
            sx={{ flex: 1 }}
          />
        </Stack>
        <Select
          value={statusFilter}
          onChange={handleStatusFilterChange}
          MenuProps={{
            PaperProps: {
              sx: (theme) => ({
                ...(theme.palette.mode === 'dark'
                  ? {
                      bgcolor: alpha(theme.palette.background.paper, 0.92),
                      borderColor: alpha(theme.palette.common.white, 0.16)
                    }
                  : {
                      bgcolor: alpha(theme.palette.background.paper, 0.98),
                      borderColor: alpha(theme.palette.common.black, 0.08)
                    }),
                mt: 1,
                borderRadius: 2,
                backdropFilter: 'blur(14px) saturate(140%)',
                WebkitBackdropFilter: 'blur(14px) saturate(140%)',
                border: '1px solid',
                '& .MuiMenuItem-root': {
                  color: 'text.primary',
                  borderRadius: 1.5,
                  mx: 0.5,
                  my: 0.25
                },
                '& .MuiMenuItem-root:hover': {
                  bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.primary.main, 0.18) : alpha(theme.palette.primary.main, 0.08)
                },
                '& .MuiMenuItem-root.Mui-selected': {
                  bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.primary.main, 0.24) : alpha(theme.palette.primary.main, 0.14)
                },
                '& .MuiMenuItem-root.Mui-selected:hover': {
                  bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.primary.main, 0.3) : alpha(theme.palette.primary.main, 0.18)
                }
              })
            }
          }}
          sx={(theme) => ({
            minWidth: 200,
            bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.background.paper, 0.72) : 'background.paper',
            color: 'text.primary',
            '& .MuiSelect-icon': {
              color: 'text.secondary'
            },
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: 'divider'
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: theme.palette.text.secondary
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: 'primary.main'
            }
          })}
        >
          <MenuItem value="all">{t('scholarships.status.all', 'Tất cả trạng thái')}</MenuItem>
          <MenuItem value="draft">{t('scholarships.status.draft', 'Nháp')}</MenuItem>
          <MenuItem value="pending">{t('scholarships.status.pending', 'Chờ duyệt')}</MenuItem>
          <MenuItem value="active">{t('scholarships.status.active', 'Đang mở')}</MenuItem>
          <MenuItem value="expired">{t('scholarships.status.expired', 'Hết hạn')}</MenuItem>
          <MenuItem value="closed">{t('scholarships.status.closed', 'Đã đóng')}</MenuItem>
        </Select>
        <Button variant="outlined" startIcon={<Tune />} onClick={() => setAdvancedFilterOpen(true)}>
          {t('scholarships.advancedFilter', 'Lọc nâng cao')}
        </Button>
      </FilterBar>

      {/* Scholarships List */}
      <SectionCard tone="muted" contentSx={{ p: { xs: 2, md: 2.5 } }}>
        <Stack>
          {isLoading ? (
            <DataLoadingState message={t('scholarships.loadingList')} sx={{ py: 5 }} />
          ) : scholarships.length > 0 ? (
            <>
              {scholarships.map((scholarship) => (
                <ScholarshipCard
                  key={scholarship.id}
                  scholarship={scholarship}
                  onViewApplications={handleViewApplications}
                  onViewDetails={handleViewDetails}
                  onEdit={handleEdit}
                  onDuplicate={handleDuplicate}
                  onDelete={handleDeleteClick}
                />
              ))}
              <Stack direction="row" justifyContent="center" gap={1} sx={{ mt: 3 }} flexWrap="wrap">
                <Button disabled={page === 1} onClick={() => setPage(page - 1)} variant="outlined">
                  {t('common.prev', 'Trước')}
                </Button>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Typography variant="body2">
                    {t('common.pageOf', 'Trang {{page}} / {{total}}', { page, total: Math.ceil(totalCount / 10) })}
                  </Typography>
                </Stack>
                <Button disabled={page >= Math.ceil(totalCount / 10)} onClick={() => setPage(page + 1)} variant="outlined">
                  {t('common.next', 'Sau')}
                </Button>
              </Stack>
            </>
          ) : (
            <DataEmptyState title={t('scholarships.noMatchingData')} message={t('scholarships.noMatchingDesc')} sx={{ py: 5 }} />
          )}
        </Stack>
      </SectionCard>

      <ScholarshipDeleteDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        isPending={deleteScholarship.isPending}
      />

      <ScholarshipAdvancedFilterDialog
        open={advancedFilterOpen}
        onClose={() => setAdvancedFilterOpen(false)}
        statusFilter={statusFilter}
        onStatusFilterChange={handleStatusFilterChange}
        sortField={sortField}
        onSortFieldChange={(value) => {
          setSortField(value);
        }}
        sortOrder={sortOrder}
        onSortOrderChange={(value) => {
          setSortOrder(value);
        }}
      />
    </PageShell>
  );
};

export default Scholarships;
