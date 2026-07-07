import React, { useState, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// material-ui
import { Box, Button, Container, Typography, Stack, CircularProgress, useTheme, alpha, Grid } from '@mui/material';
import { AutoAwesome as AiIcon } from '@mui/icons-material';

// project imports
import { SourcingSearchForm } from '../components/SourcingSearchForm';
import { CandidateSourcingCard } from '../components/CandidateSourcingCard';
import { useSourcingSearch } from '../hooks/useSourcing';
import { DataEmptyState, DataErrorState } from 'shared/ui/components/DataStates';
import { parseApiError } from 'shared/api/error';
import type { SourcingCandidate, SourcingSearchParams } from '../model/types';
import { useTranslation } from 'react-i18next';

const ExplanationModal = lazy(() => import('features/hr/candidates/components/ExplanationModal'));

// ==============================|| HR SOURCING PAGE ||============================== //

export default function HRSourcingPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const [results, setResults] = useState<SourcingCandidate[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [activeJobId, setActiveJobId] = useState<string | undefined>();
  const [activeQueryText, setActiveQueryText] = useState<string | undefined>();
  const [lastSearchParams, setLastSearchParams] = useState<SourcingSearchParams | null>(null);
  const [explainTarget, setExplainTarget] = useState<{ userId: string; name: string | null } | null>(null);

  const searchMutation = useSourcingSearch();

  const handleSearch = (params: SourcingSearchParams) => {
    setLastSearchParams(params);
    searchMutation.mutate(params, {
      onSuccess: (data) => {
        setResults(data.candidates);
        setHasSearched(true);
        if (params.searchType === 'JOB_BASED') {
          setActiveJobId(params.jobId);
          setActiveQueryText(undefined);
        } else {
          setActiveJobId(undefined);
          setActiveQueryText(params.freeQuery);
        }
      },
      onError: () => {
        setResults([]);
        setHasSearched(true);
      }
    });
  };

  const handleRetrySearch = () => {
    if (!lastSearchParams) return;
    handleSearch(lastSearchParams);
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'background.default' : 'grey.50'), pb: 10 }}>
      {/* Hero Section with Search */}
      <Box
        sx={{
          pt: { xs: 4, md: 12 },
          pb: { xs: 6, md: 8 },
          background: `radial-gradient(circle at 50% -20%, ${alpha(theme.palette.primary.main, 0.08)} 0%, transparent 70%)`
        }}
      >
        <Container maxWidth="lg">
          <Stack spacing={5} alignItems="center">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <Stack direction="row" spacing={1} alignItems="center" justifyContent="center" sx={{ mb: 1.5 }}>
                <AiIcon sx={{ fontSize: 18, color: theme.palette.primary.main }} />
                <Typography
                  variant="subtitle2"
                  fontWeight={800}
                  sx={{
                    color: theme.palette.primary.main,
                    letterSpacing: 3,
                    textTransform: 'uppercase'
                  }}
                >
                  {t('sourcing.heroSubtitle', 'S360 AI Sourcing')}
                </Typography>
              </Stack>
              <Typography
                variant="h1"
                align="center"
                sx={{
                  fontWeight: 900,
                  fontSize: { xs: '2.5rem', md: '4rem' },
                  letterSpacing: '-0.05em',
                  mb: 2.5,
                  background: `linear-gradient(135deg, ${theme.palette.text.primary} 0%, ${alpha(theme.palette.text.primary, 0.6)} 100%)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                {t('sourcing.heroTitle', 'Tìm kiếm ứng viên thông minh')}
              </Typography>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              style={{ width: '100%' }}
            >
              <SourcingSearchForm onSearch={handleSearch} isLoading={searchMutation.isPending} />
            </motion.div>
          </Stack>
        </Container>
      </Box>

      {/* Results Section */}
      <Container maxWidth="md">
        <AnimatePresence mode="wait">
          {searchMutation.isPending ? (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Stack alignItems="center" spacing={3} sx={{ py: 12 }}>
                <Box sx={{ position: 'relative' }}>
                  <CircularProgress size={56} thickness={1.5} sx={{ color: alpha(theme.palette.primary.main, 0.1) }} />
                  <CircularProgress
                    size={56}
                    thickness={4}
                    sx={{
                      color: theme.palette.primary.main,
                      position: 'absolute',
                      left: 0,
                      '& .MuiCircularProgress-circle': { strokeLinecap: 'round' }
                    }}
                  />
                </Box>
                <Typography variant="h4" fontWeight={600} color="text.secondary">
                  {t('sourcing.analyzingData', 'Đang phân tích dữ liệu...')}
                </Typography>
              </Stack>
            </motion.div>
          ) : searchMutation.isError ? (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <DataErrorState
                message={parseApiError(searchMutation.error, t('sourcing.errorSearch', 'Không thể tìm kiếm ứng viên lúc này.')).message}
                action={
                  <Button size="small" color="inherit" onClick={handleRetrySearch} disabled={!lastSearchParams}>
                    {t('sourcing.retryBtn', 'Thử lại')}
                  </Button>
                }
                sx={{ p: 0 }}
              />
            </motion.div>
          ) : results.length > 0 ? (
            <motion.div key="results" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3.5, px: 1 }}>
                <Typography variant="h3" fontWeight={800}>
                  {t('sourcing.bestMatches', 'Ứng viên phù hợp nhất')}
                </Typography>
                <Typography variant="body2" color="text.secondary" fontWeight={700}>
                  {t('sourcing.candidatesCount', '{{count}} hồ sơ', { count: results.length })}
                </Typography>
              </Stack>

              <Grid container spacing={2.5}>
                {results.map((candidate, index) => (
                  <Grid size={{ xs: 12 }} key={candidate.userId}>
                    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}>
                      <CandidateSourcingCard
                        candidate={candidate}
                        jobId={activeJobId}
                        onExplain={activeJobId || activeQueryText ? (userId, name) => setExplainTarget({ userId, name }) : undefined}
                      />
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            </motion.div>
          ) : hasSearched ? (
            <motion.div key="no-results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <DataEmptyState
                title={t('sourcing.noMatches')}
                message={t('sourcing.noMatchesDesc')}
                icon={<AiIcon fontSize="small" />}
                sx={{ py: 7 }}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </Container>

      {explainTarget && (activeJobId || activeQueryText) && (
        <Suspense fallback={null}>
          <ExplanationModal
            open={!!explainTarget}
            onClose={() => setExplainTarget(null)}
            jobId={activeJobId}
            queryText={activeQueryText}
            userId={explainTarget.userId}
            candidateName={explainTarget.name}
          />
        </Suspense>
      )}
    </Box>
  );
}
