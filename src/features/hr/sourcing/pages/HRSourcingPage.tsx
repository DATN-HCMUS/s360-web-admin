import React, { useState, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// material-ui
import { Box, Container, Grid, Typography, Stack, Alert, CircularProgress, useTheme, alpha, Divider, Paper } from '@mui/material';
import { PersonSearch as PersonSearchIcon, FilterList as FilterIcon, AutoAwesome as AiIcon } from '@mui/icons-material';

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
  const [lastSearchParams, setLastSearchParams] = useState<SourcingSearchParams | null>(null);
  const [explainTarget, setExplainTarget] = useState<{ userId: string; name: string | null } | null>(null);

  const searchMutation = useSourcingSearch();

  const handleSearch = (params: SourcingSearchParams) => {
    setLastSearchParams(params);
    searchMutation.mutate(params, {
      onSuccess: (data) => {
        setResults(data.candidates);
        setHasSearched(true);
        setActiveJobId(params.searchType === 'JOB_BASED' ? params.jobId : undefined);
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
    <Container maxWidth="xl" sx={{ py: { xs: 2, md: 4 } }}>
      <Stack spacing={4}>
        {/* Header Section */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', md: 'flex-end' },
            gap: 2
          }}
        >
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              <Box
                sx={{
                  p: 1,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: theme.palette.primary.main,
                  display: 'flex'
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50', pb: 10 }}>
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
                  S360 AI Sourcing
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
                Tìm kiếm ứng viên thông minh
              </Typography>
            </Stack>
            <Typography variant="h5" color="text.secondary" sx={{ fontWeight: 400, maxWidth: 600 }}>
              Săn đầu người thông minh với công nghệ AI. Tự động khớp lệnh kỹ năng và kinh nghiệm thực tế.
            </Typography>
          </Box>

          {hasSearched && results.length > 0 && !searchMutation.isPending && (
            <Paper
              variant="outlined"
              sx={{
                px: 2,
                py: 1,
                borderRadius: 3,
                bgcolor: 'background.paper',
                display: 'flex',
                alignItems: 'center',
                gap: 2
              }}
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
                  Đang phân tích dữ liệu...
                </Typography>
              </Stack>
              <Divider orientation="vertical" flexItem />
              <Typography variant="caption" color="text.secondary">
                Sắp xếp theo độ phù hợp AI
              </Typography>
            </Paper>
          )}
        </Box>

        <Grid container spacing={4}>
          {/* Search Panel - Sticky */}
          <Grid size={{ xs: 12, md: 4, lg: 3.5 }}>
            <Box sx={{ position: { md: 'sticky' }, top: 100 }}>
              <MainCard
                title={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <FilterIcon fontSize="small" color="primary" />
                    <Typography variant="h4">Bộ lọc AI</Typography>
                  </Stack>
                }
                sx={{
                  borderRadius: 4,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                  border: 'none'
                }}
              >
                <SourcingSearchForm onSearch={handleSearch} isLoading={searchMutation.isPending} />
              </MainCard>
            </Box>
          </Grid>

          {/* Results Area */}
          <Grid size={{ xs: 12, md: 8, lg: 8.5 }}>
            <AnimatePresence mode="wait">
              {searchMutation.isPending ? (
                <MotionBox
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: 400,
                    bgcolor: alpha(theme.palette.primary.main, 0.02),
                    borderRadius: 4,
                    border: '2px dashed',
                    borderColor: alpha(theme.palette.primary.main, 0.1)
                  }}
                >
                  <Box sx={{ position: 'relative', mb: 4 }}>
                    <CircularProgress size={80} thickness={2} sx={{ color: alpha(theme.palette.primary.main, 0.2) }} />
                    <CircularProgress
                      size={80}
                      thickness={4}
                      sx={{
                        color: theme.palette.primary.main,
                        position: 'absolute',
                        left: 0,
                        '& .MuiCircularProgress-circle': { strokeLinecap: 'round' }
                      }}
                    />
                    <AiIcon
                      sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        fontSize: 32,
                        color: theme.palette.primary.main
                      }}
                    />
                  </Box>
                  <Typography variant="h4" fontWeight={700} gutterBottom>
                    AI đang tìm kiếm...
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Đang quét dữ liệu, phân tích kỹ năng và xếp hạng độ phù hợp.
                  </Typography>
                </MotionBox>
              ) : results.length > 0 ? (
                <MotionGrid
                  key="results"
                  container
                  spacing={2.5}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  {results.map((candidate, index) => (
                    <Grid size={12} key={candidate.userId}>
                      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
                        <CandidateSourcingCard candidate={candidate} />
                      </motion.div>
                    </Grid>
                  ))}
                </MotionGrid>
              ) : hasSearched ? (
                <MotionBox
                  key="no-results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  sx={{ py: 12, textAlign: 'center', bgcolor: 'grey.50', borderRadius: 4 }}
                >
                  <Typography variant="h1" sx={{ mb: 2 }}>
                    🛰️
                  </Typography>
                  <Typography variant="h3" fontWeight={700} gutterBottom>
                    Chưa tìm thấy ứng viên
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    AI không tìm thấy hồ sơ nào khớp chính xác. Hãy thử nới lỏng các tiêu chí.
                  </Typography>
                </MotionBox>
              ) : (
                <MotionBox
                  key="welcome"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  sx={{
                    py: { xs: 6, md: 10 },
                    textAlign: 'center',
                    borderRadius: 6,
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center'
                  }}
                >
                  <Box
                    sx={{
                      width: 120,
                      height: 120,
                      borderRadius: '50%',
                      bgcolor: alpha(theme.palette.primary.main, 0.05),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 4
                    }}
                  >
                    <AiIcon sx={{ fontSize: 60, color: theme.palette.primary.main, opacity: 0.5 }} />
                  </Box>
                  <Typography variant="h3" sx={{ fontWeight: 800, mb: 1 }}>
                    Sẵn sàng săn nhân tài?
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 450, mb: 4 }}>
                    Chọn một tin tuyển dụng đang hoạt động hoặc nhập mô tả công việc tự do để AI bắt đầu quét hồ sơ phù hợp nhất cho bạn.
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <Alert
                      icon={false}
                      severity="info"
                      sx={{
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.info.main, 0.05),
                        border: '1px solid',
                        borderColor: alpha(theme.palette.info.main, 0.1)
                      }}
                    >
                      <Typography variant="caption" fontWeight={700} color="info.main" sx={{ textTransform: 'uppercase' }}>
                        Tính năng AI
                      </Typography>
                      <Typography variant="body2" display="block">
                        Phân tích Semantic Search
                      </Typography>
                    </Alert>
                    <Alert
                      icon={false}
                      severity="success"
                      sx={{
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.success.main, 0.05),
                        border: '1px solid',
                        borderColor: alpha(theme.palette.success.main, 0.1)
                      }}
                    >
                      <Typography variant="caption" fontWeight={700} color="success.main" sx={{ textTransform: 'uppercase' }}>
                        Độ chính xác
                      </Typography>
                      <Typography variant="body2" display="block">
                        Dựa trên 50+ kỹ năng mềm & cứng
                      </Typography>
                    </Alert>
                  </Box>
                </MotionBox>
              )}
            </AnimatePresence>

            {searchMutation.isError && (
              <Alert severity="error" variant="filled" sx={{ mt: 3, borderRadius: 3, boxShadow: '0 4px 12px rgba(211, 47, 47, 0.2)' }}>
                Hệ thống AI đang bảo trì hoặc có lỗi kết nối. Vui lòng thử lại sau ít phút.
              </Alert>
            )}
          </Grid>
        </Grid>
      </Stack>
    </Container>
            </motion.div>
          ) : searchMutation.isError ? (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <DataErrorState
                message={parseApiError(searchMutation.error, 'Không thể tìm kiếm ứng viên lúc này.').message}
                action={
                  <Button size="small" color="inherit" onClick={handleRetrySearch} disabled={!lastSearchParams}>
                    Thử lại
                  </Button>
                }
                sx={{ p: 0 }}
              />
            </motion.div>
          ) : results.length > 0 ? (
            <motion.div key="results" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3.5, px: 1 }}>
                <Typography variant="h3" fontWeight={800}>
                  Ứng viên phù hợp nhất
                </Typography>
                <Typography variant="body2" color="text.secondary" fontWeight={700}>
                  {results.length} hồ sơ
                </Typography>
              </Stack>

              <Grid container spacing={2.5}>
                {results.map((candidate, index) => (
                  <Grid size={{ xs: 12 }} key={candidate.userId}>
                    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}>
                      <CandidateSourcingCard
                        candidate={candidate}
                        jobId={activeJobId}
                        onExplain={activeJobId ? (userId, name) => setExplainTarget({ userId, name }) : undefined}
                      />
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            </motion.div>
          ) : hasSearched ? (
            <motion.div key="no-results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <DataEmptyState
                title={t("sourcing.noMatches")}
                message={t("sourcing.noMatchesDesc")}
                icon={<AiIcon fontSize="small" />}
                sx={{ py: 7 }}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </Container>

      {explainTarget && activeJobId && (
        <Suspense fallback={null}>
          <ExplanationModal
            open={!!explainTarget}
            onClose={() => setExplainTarget(null)}
            jobId={activeJobId}
            userId={explainTarget.userId}
            candidateName={explainTarget.name}
          />
        </Suspense>
      )}
    </Box>
  );
}
