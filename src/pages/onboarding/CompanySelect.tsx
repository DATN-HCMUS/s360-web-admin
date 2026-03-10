import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Card,
  Typography,
  Stack,
  TextField,
  InputAdornment,
  Avatar,
  Chip,
  Button,
  Skeleton,
  Alert,
  CircularProgress,
  Divider,
  Tooltip
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  BusinessRounded,
  SearchRounded,
  CheckCircleRounded,
  VerifiedRounded,
  PeopleAltOutlined,
  WorkOutline,
  ArrowForwardRounded
} from '@mui/icons-material';
import type { AxiosError } from 'axios';
import { useOnboardingCompanies, useLinkCompany, useOnboardingStatus } from 'services/onboardingService';
import { notifySuccess, notifyError } from 'utils/notification';
import { useAdminAuth, getDashboardRoute } from 'hooks/useAdminAuth';
import type { OnboardingCompany } from 'services/onboardingService';

// ── Debounce helper ──────────────────────────────────────────────────────────

function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

// ── Company Card ─────────────────────────────────────────────────────────────

interface CompanyCardProps {
  company: OnboardingCompany;
  selected: boolean;
  onSelect: () => void;
}

function CompanyCard({ company, selected, onSelect }: CompanyCardProps) {
  const { organization, jobIndustry, employeeCount, isVerified } = company;

  return (
    <Card
      elevation={0}
      onClick={onSelect}
      sx={(theme) => ({
        p: 2,
        border: '2px solid',
        borderColor: selected ? 'primary.main' : 'divider',
        borderRadius: 2.5,
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        bgcolor: selected ? alpha(theme.palette.primary.main, 0.05) : 'background.paper',
        '&:hover': {
          borderColor: 'primary.main',
          bgcolor: alpha(theme.palette.primary.main, 0.04)
        }
      })}
    >
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <Avatar
          src={organization.logoUrl ?? undefined}
          variant="rounded"
          sx={{
            width: 48,
            height: 48,
            bgcolor: 'background.default',
            border: '1px solid',
            borderColor: 'divider'
          }}
        >
          <BusinessRounded sx={{ color: 'text.disabled', fontSize: 24 }} />
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <Typography variant="subtitle2" fontWeight={700} noWrap>
              {organization.name}
            </Typography>
            {isVerified && (
              <Tooltip title="Verified">
                <VerifiedRounded sx={{ fontSize: 16, color: 'primary.main', flexShrink: 0 }} />
              </Tooltip>
            )}
          </Stack>

          <Stack direction="row" spacing={1.5} sx={{ mt: 0.5 }} flexWrap="wrap" useFlexGap>
            {jobIndustry && (
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <WorkOutline sx={{ fontSize: 13, color: 'text.disabled' }} />
                <Typography variant="caption" color="text.secondary" noWrap>
                  {jobIndustry.name}
                </Typography>
              </Stack>
            )}
            {employeeCount && (
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <PeopleAltOutlined sx={{ fontSize: 13, color: 'text.disabled' }} />
                <Typography variant="caption" color="text.secondary">
                  {employeeCount}
                </Typography>
              </Stack>
            )}
          </Stack>

          {organization.address && (
            <Typography variant="caption" color="text.disabled" noWrap display="block" sx={{ mt: 0.25 }}>
              {organization.address}
            </Typography>
          )}
        </Box>

        {selected && <CheckCircleRounded sx={{ color: 'primary.main', fontSize: 22, flexShrink: 0, mt: 0.25 }} />}
      </Stack>
    </Card>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { role } = useAdminAuth();

  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const debouncedSearch = useDebounce(search, 400);

  // Guard: if already linked, skip onboarding and go to dashboard
  const { data: onboardingStatus, isLoading: isCheckingStatus } = useOnboardingStatus();
  useEffect(() => {
    if (onboardingStatus?.isLinked) {
      navigate(getDashboardRoute(role ?? 'HR'), { replace: true });
    }
  }, [onboardingStatus, navigate, role]);

  const { data: companies = [], isLoading, isError } = useOnboardingCompanies(debouncedSearch);
  const linkMutation = useLinkCompany();

  const handleConfirm = () => {
    if (!selectedId) return;
    linkMutation.mutate(selectedId, {
      onSuccess: () => {
        notifySuccess(t('onboarding.notify.success'));
        navigate(getDashboardRoute(role ?? 'HR'));
      },
      onError: (err: unknown) => {
        const axiosErr = err as AxiosError<{ message?: string }>;
        const msg = axiosErr?.response?.data?.message ?? axiosErr?.message ?? t('onboarding.notify.error');
        notifyError(msg);
      }
    });
  };

  // While checking if already linked, show a centered spinner to avoid flash
  if (isCheckingStatus) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        background: (theme) =>
          `radial-gradient(ellipse at 60% 0%, ${alpha(theme.palette.primary.dark, 0.12)} 0%, transparent 60%),
           radial-gradient(ellipse at 10% 100%, ${alpha(theme.palette.secondary.dark, 0.08)} 0%, transparent 55%)`,
        p: { xs: 2, md: 4 }
      }}
    >
      <Box sx={{ maxWidth: 560, width: '100%' }}>
        {/* Badge */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <Chip
            icon={<BusinessRounded sx={{ fontSize: '1rem !important' }} />}
            label={t('onboarding.badge')}
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 600, px: 1, letterSpacing: 0.5 }}
          />
        </Box>

        <Card elevation={3} sx={{ overflow: 'hidden', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          {/* Header */}
          <Box
            sx={(theme) => ({
              background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 60%, ${theme.palette.secondary.main} 100%)`,
              py: 4,
              px: 3,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1.5,
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: -40,
                right: -40,
                width: 160,
                height: 160,
                borderRadius: '50%',
                bgcolor: alpha(theme.palette.common.white, 0.06)
              }
            })}
          >
            <Box
              sx={(theme) => ({
                width: 64,
                height: 64,
                borderRadius: '50%',
                bgcolor: alpha(theme.palette.common.white, 0.18),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `1.5px solid ${alpha(theme.palette.common.white, 0.25)}`,
                zIndex: 1
              })}
            >
              <BusinessRounded sx={{ color: 'common.white', fontSize: 30 }} />
            </Box>
            <Box sx={{ textAlign: 'center', zIndex: 1 }}>
              <Typography variant="h5" sx={{ color: 'common.white', fontWeight: 700, letterSpacing: -0.5 }}>
                {t('onboarding.title')}
              </Typography>
              <Typography variant="body2" sx={{ color: alpha('#fff', 0.72), mt: 0.5 }}>
                {t('onboarding.subtitle')}
              </Typography>
            </Box>
          </Box>

          {/* Body */}
          <Box sx={{ p: 3 }}>
            {/* Search */}
            <TextField
              fullWidth
              placeholder={t('onboarding.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              sx={{ mb: 2 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRounded sx={{ color: 'text.secondary', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  endAdornment: isLoading ? (
                    <InputAdornment position="end">
                      <CircularProgress size={16} />
                    </InputAdornment>
                  ) : null
                }
              }}
            />

            {/* Company list */}
            <Box sx={{ maxHeight: 380, overflowY: 'auto', pr: 0.5 }}>
              {isError && (
                <Alert severity="error" sx={{ borderRadius: 2 }}>
                  {t('onboarding.loadError')}
                </Alert>
              )}

              {isLoading && !companies.length ? (
                <Stack spacing={1.5}>
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} variant="rounded" height={80} sx={{ borderRadius: 2.5 }} />
                  ))}
                </Stack>
              ) : companies.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 5 }}>
                  <BusinessRounded sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    {t('onboarding.noResults')}
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={1.25}>
                  {companies.map((company) => (
                    <CompanyCard
                      key={company.id}
                      company={company}
                      selected={selectedId === company.id}
                      onSelect={() => setSelectedId(company.id)}
                    />
                  ))}
                </Stack>
              )}
            </Box>

            <Divider sx={{ my: 2.5 }} />

            {/* Selected info */}
            {selectedId && (
              <Alert severity="info" icon={<CheckCircleRounded fontSize="small" />} sx={{ mb: 2, borderRadius: 2, py: 0.5 }}>
                <Typography variant="caption">
                  {t('onboarding.selectedInfo', {
                    name: companies.find((c) => c.id === selectedId)?.organization.name ?? ''
                  })}
                </Typography>
              </Alert>
            )}

            <Button
              variant="contained"
              size="large"
              fullWidth
              disabled={!selectedId || linkMutation.isPending}
              endIcon={linkMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <ArrowForwardRounded />}
              onClick={handleConfirm}
              sx={{ py: 1.4, fontWeight: 700, letterSpacing: 0.5, borderRadius: 2 }}
            >
              {linkMutation.isPending ? t('onboarding.linking') : t('onboarding.confirm')}
            </Button>
          </Box>
        </Card>

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Typography variant="caption" color="text.disabled">
            {t('onboarding.notice')}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
