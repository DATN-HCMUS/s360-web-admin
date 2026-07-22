/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCurrentAdminUser } from 'utils/authUser';
import {
  Grid,
  Typography,
  Box,
  Stack,
  Chip,
  Button,
  IconButton,
  Divider,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  ArrowBack,
  Business,
  AttachMoney,
  CalendarToday,
  CheckCircle,
  Cancel,
  Download,
  Visibility,
  Grade,
  Description,
  EmojiEvents,
  Schedule
} from '@mui/icons-material';
import MainCard from 'components/cards/MainCard';
import { gridSpacing } from 'config/constants';
import {
  useScholarship,
  useScholarshipDocuments,
  useScholarshipRequirements,
  useScholarshipApplications,
  useUpdateApplicationStatus
} from 'services/scholarshipService';
import { Scholarship as ApiScholarship, StudentScholarshipStatus } from 'types';
import { getStudentScholarshipStatusConfig, getScholarshipProgramStatusConfig } from 'utils/statusUtils';
import ScholarshipStatusDialog from 'components/scholarship/ScholarshipStatusDialog';
import ScholarshipActionButtons from 'components/scholarship/ScholarshipActionButtons';
import ApplicationInfoView from 'components/scholarship/ApplicationInfoView';

const levelMapping: Record<string, string> = {
  undergraduate: 'Đại học',
  graduate: 'Sau đại học',
  master: 'Thạc sĩ',
  college: 'Cao đẳng',
  phd: 'Tiến sĩ',
  all: 'Tất cả'
};

const formatScholarshipLevels = (rawLevel?: string | null) => {
  if (!rawLevel) return 'Tất cả';

  const parts = rawLevel
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  if (!parts.length) return 'Tất cả';

  return parts.map((part) => levelMapping[part.toLowerCase()] || part).join(', ');
};

const normalizeScholarshipTargetList = (values?: string[] | null) => {
  if (!values?.length) return [];

  const normalized = values.map((value) => value.trim()).filter(Boolean);

  if (!normalized.length) return [];
  if (normalized.some((value) => value.toLowerCase() === 'all')) return [];

  return normalized;
};

const SPONSOR_HIDDEN_APPLICATION_STATUSES: StudentScholarshipStatus[] = [
  StudentScholarshipStatus.DRAFT,
  StudentScholarshipStatus.CANCELLED
];

const formatMinimumGpaText = (minimumGpa?: number | null, minimumGpaScale?: number | null) => {
  if (minimumGpa === null || minimumGpa === undefined) return '--';
  const normalizedScale = Number(minimumGpaScale ?? 4) === 10 ? 10 : 4;
  return `${minimumGpa}/${normalizedScale}`;
};

const ScholarshipDetail = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const user = useCurrentAdminUser();
  const [searchQuery] = useState('');
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [filterStatus] = useState('ALL');

  // Status change states
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<StudentScholarshipStatus | null>(null);
  const [feedback, setFeedback] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const { data: scholarship, isLoading, isError } = useScholarship(id);
  const { data: scholarshipRequirements } = useScholarshipRequirements(id);
  const { data: scholarshipDocuments } = useScholarshipDocuments(id);
  const { data: applications, isLoading: isLoadingApps } = useScholarshipApplications(id);

  // Map real applications
  const mappedApplications = useMemo(() => {
    if (!applications) return [];
    return (applications as any[]).map((app: any) => ({
      id: app.id,
      studentName: app.user?.user_profile?.full_name || 'N/A',
      studentId: app.user?.student_academic_profiles?.[0]?.student_code || app.user_id?.substring(0, 8).toUpperCase() || 'N/A',
      email: app.user?.account?.email || 'N/A',
      phone: app.user?.user_profile?.phone_number || 'N/A',
      university: app.user?.user_profile?.university || app.user?.student_academic_profiles?.[0]?.university || 'N/A',
      major: app.user?.user_profile?.major || app.user?.student_academic_profiles?.[0]?.major || 'N/A',
      year: app.user?.student_academic_profiles?.[0]?.current_year || 'N/A',
      gpa: Number(app.user?.student_academic_profiles?.[0]?.gpa || 0),
      summary: app.user?.user_profile?.summary || 'Không có tóm tắt hồ sơ.',
      note: app.note || 'Không có lời nhắn.',
      appliedDate: app.application_date || app.created_at,
      status: app.status,
      documents:
        app.documents?.map((doc: any) => ({
          id: doc.id,
          name: doc.document?.document_name || 'Hồ sơ',
          url: doc.file_url
        })) || []
    }));
  }, [applications]);

  const visibleApplications = useMemo(() => {
    const isSponsorRole = user?.role === 'sponsor';
    if (!isSponsorRole) return mappedApplications;
    return mappedApplications.filter((app) => !SPONSOR_HIDDEN_APPLICATION_STATUSES.includes(app.status as StudentScholarshipStatus));
  }, [mappedApplications, user?.role]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const handleViewDetail = (application: any) => {
    setSelectedApplication(application);
    setDetailDialogOpen(true);
  };

  const mapScholarship = (item?: ApiScholarship) => {
    if (!item) return null;

    const requirements = item.eligibilityCriteria
      ? item.eligibilityCriteria
          .split(/\r?\n|;/)
          .map((req) => req.trim())
          .filter(Boolean)
      : [];

    const deadline = item.applicationDeadline ? new Date(item.applicationDeadline) : undefined;
    const statusConfig = getScholarshipProgramStatusConfig(item.isActive !== false ? 'active' : 'inactive', deadline);

    return {
      id: item.id,
      name: item.name,
      sponsor: item.provider || 'Đối tác',
      amount: Number(item.amount || 0),
      slots: item.quantity || 0,
      status: statusConfig.label,
      statusColor: statusConfig.color,
      minGPA: item.minimumGpa,
      minGpaScale: Number(item.minimumGpaScale ?? 4) === 10 ? 10 : 4,
      description: item.description,
      requirements,
      majors: normalizeScholarshipTargetList(item.targetMajors),
      universities: normalizeScholarshipTargetList(item.targetUniversities),
      benefits: item.benefits,
      officialWebsite: item.officialWebsite,
      image: item.image,
      startDate: item.startDate,
      endDate: item.applicationDeadline,
      contactEmail: item.contactEmail,
      contactPhone: item.contactPhone,
      level: formatScholarshipLevels(item.level),
      isRecurring: item.isRecurring,
      recurringType: item.recurringType
    };
  };

  const scholarshipView = useMemo(() => mapScholarship(scholarship), [scholarship]);

  const requirementsList = useMemo(() => {
    if (scholarshipRequirements?.length) {
      return scholarshipRequirements
        .slice()
        .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
        .map((req) => (req.description ? `${req.title}: ${req.description}` : req.title));
    }
    return scholarshipView?.requirements || [];
  }, [scholarshipRequirements, scholarshipView?.requirements]);

  const documentList = useMemo(() => {
    if (!scholarshipDocuments?.length) return [];
    return scholarshipDocuments.map((doc) => `${doc.documentName}${doc.isRequired ? ' (Bắt buộc)' : ''}`);
  }, [scholarshipDocuments]);

  const handleBack = () => {
    if (user?.role === 'sponsor') {
      navigate('/sponsor/scholarships');
      return;
    }
    navigate('/admin/scholarships/list');
  };

  // Filter applications
  const filteredApplications = useMemo(() => {
    return visibleApplications.filter((app) => {
      const matchesSearch =
        app.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.university.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'ALL' || app.status.toUpperCase() === filterStatus.toUpperCase();
      return matchesSearch && matchesStatus;
    });
  }, [visibleApplications, searchQuery, filterStatus]);

  const updateStatusMutation = useUpdateApplicationStatus();

  const handleOpenStatusDialog = (app: any, status: StudentScholarshipStatus) => {
    setSelectedApplication(app);
    setNextStatus(status);
    setFeedback('');
    setStatusDialogOpen(true);
  };

  const handleConfirmStatusChange = async () => {
    if (!selectedApplication || !nextStatus) return;
    setIsUpdating(true);
    try {
      await updateStatusMutation.mutateAsync({
        id: selectedApplication.id,
        payload: {
          status: nextStatus as any,
          feedback: feedback
        }
      });
      setStatusDialogOpen(false);
      if (detailDialogOpen) {
        setSelectedApplication((prev: any) => (prev ? { ...prev, status: nextStatus } : null));
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const applicationStats = useMemo(() => {
    const stats = { total: visibleApplications.length, submitted: 0, underReview: 0, approved: 0, rejected: 0 };
    visibleApplications.forEach((app) => {
      if (app.status === StudentScholarshipStatus.SUBMITTED) stats.submitted += 1;
      else if (app.status === StudentScholarshipStatus.UNDER_REVIEW) stats.underReview += 1;
      else if (app.status === StudentScholarshipStatus.APPROVED || app.status === StudentScholarshipStatus.AWARDED) stats.approved += 1;
      else if (app.status === StudentScholarshipStatus.REJECTED) stats.rejected += 1;
    });
    return stats;
  }, [visibleApplications]);

  return (
    <Grid container spacing={gridSpacing}>
      {/* Header */}
      <Grid size={12}>
        <Stack direction="row" spacing={2} alignItems="center">
          <IconButton onClick={handleBack}>
            <ArrowBack />
          </IconButton>
          <Box flex={1}>
            <Typography variant="h3" gutterBottom sx={{ color: theme.palette.primary.main, fontWeight: 700 }}>
              {isLoading ? <Skeleton width="50%" /> : scholarshipView?.name || 'Chi tiết học bổng'}
            </Typography>
            <Stack direction="row" spacing={2} alignItems="center">
              <Stack direction="row" spacing={0.5} alignItems="center">
                <Business sx={{ fontSize: 16, color: theme.palette.text.secondary }} />
                <Typography variant="body2" color="text.secondary">
                  {isLoading ? <Skeleton width={120} /> : scholarshipView?.sponsor || 'N/A'}
                </Typography>
              </Stack>
              {isLoading ? (
                <Skeleton width={80} height={24} />
              ) : (
                <Chip
                  label={scholarshipView?.status}
                  color={scholarshipView?.statusColor as any}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    bgcolor: scholarshipView?.statusColor === 'default' ? 'grey.300' : `${scholarshipView?.statusColor}.main`,
                    color: 'common.black'
                  }}
                />
              )}
            </Stack>
          </Box>
          <Button variant="outlined" startIcon={<Download />}>
            Xuất báo cáo
          </Button>
        </Stack>
      </Grid>

      {/* Main Content */}
      <Grid size={{ xs: 12, md: 8 }}>
        <MainCard>
          {isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              Không thể tải chi tiết học bổng.
            </Alert>
          )}
          <Stack spacing={3}>
            <Box>
              <Typography variant="h4" gutterBottom fontWeight={600}>
                Thông tin học bổng
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {isLoading ? (
                  <Stack spacing={1}>
                    <Skeleton />
                    <Skeleton />
                    <Skeleton width="80%" />
                  </Stack>
                ) : (
                  scholarshipView?.description || 'Chưa có mô tả.'
                )}
              </Typography>
            </Box>

            <Divider />

            <Grid container spacing={2}>
              {[
                {
                  label: 'Giá trị học bổng',
                  icon: <AttachMoney color="success" />,
                  value: isLoading ? <Skeleton width={100} /> : formatCurrency(scholarshipView?.amount || 0)
                },
                {
                  label: 'Số suất',
                  icon: <EmojiEvents color="primary" />,
                  value: isLoading ? <Skeleton width={60} /> : `${scholarshipView?.slots || 0} suất`
                },
                {
                  label: 'Thời gian đăng ký',
                  icon: <CalendarToday />,
                  value: isLoading ? (
                    <Skeleton width={150} />
                  ) : (
                    `${scholarshipView?.startDate ? new Date(scholarshipView.startDate).toLocaleDateString() : '--'} - ${scholarshipView?.endDate ? new Date(scholarshipView.endDate).toLocaleDateString() : '--'}`
                  )
                },
                {
                  label: 'GPA tối thiểu',
                  icon: <Grade color="warning" />,
                  value: isLoading ? <Skeleton width={60} /> : formatMinimumGpaText(scholarshipView?.minGPA, scholarshipView?.minGpaScale)
                }
              ].map((item, idx) => (
                <Grid key={idx} size={6}>
                  <Stack spacing={0.5}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      {item.label}
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      {item.icon}
                      <Typography variant="h4" fontWeight={700}>
                        {item.value}
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
              ))}
            </Grid>

            <Divider />

            {[
              {
                title: 'Đối tượng học bổng',
                data: [
                  `Cấp học: ${scholarshipView?.level || 'Tất cả'}`,
                  `Trường áp dụng: ${scholarshipView?.universities?.length ? scholarshipView.universities.join(', ') : 'Tất cả'}`,
                  `Ngành áp dụng: ${scholarshipView?.majors?.length ? scholarshipView.majors.join(', ') : 'Tất cả'}`
                ],
                icon: <Schedule color="primary" />,
                empty: 'Chưa có thông tin đối tượng áp dụng.'
              },
              {
                title: 'Điều kiện tham gia',
                data: requirementsList,
                icon: <CheckCircle color="success" />,
                empty: 'Chưa có điều kiện được cập nhật.'
              },
              { title: 'Hồ sơ yêu cầu', data: documentList, icon: <Description color="info" />, empty: 'Chưa có tài liệu yêu cầu.' }
            ].map((section, idx) => (
              <Box key={idx}>
                <Typography variant="h5" gutterBottom fontWeight={600}>
                  {section.title}
                </Typography>
                <Stack spacing={1} sx={{ mt: 1 }}>
                  {isLoading ? (
                    <Stack spacing={1}>
                      <Skeleton width="90%" />
                      <Skeleton width="85%" />
                    </Stack>
                  ) : section.data.length ? (
                    section.data.map((item, i) => (
                      <Stack key={i} direction="row" spacing={1} alignItems="center">
                        {section.icon}
                        <Typography variant="body2">{item}</Typography>
                      </Stack>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      {section.empty}
                    </Typography>
                  )}
                </Stack>
              </Box>
            ))}
          </Stack>
        </MainCard>
      </Grid>

      {/* Sidebar - Stats */}
      <Grid size={{ xs: 12, md: 4 }}>
        <Stack spacing={gridSpacing}>
          <MainCard>
            <Stack spacing={2}>
              <Typography variant="h4" fontWeight={600}>
                Thống kê hồ sơ
              </Typography>
              {isLoadingApps ? (
                <Stack spacing={2}>
                  <Skeleton height={40} />
                  <Skeleton height={20} />
                  <Skeleton height={20} />
                </Stack>
              ) : (
                <>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" color="text.secondary">
                      Tổng hồ sơ
                    </Typography>
                    <Typography variant="h5" fontWeight={700}>
                      {applicationStats.total}
                    </Typography>
                  </Stack>
                  {[
                    { label: 'Đang xét duyệt', val: applicationStats.underReview, color: 'primary' },
                    { label: 'Đã duyệt', val: applicationStats.approved, color: 'success' },
                    { label: 'Từ chối', val: applicationStats.rejected, color: 'error' }
                  ].map((stat, i) => (
                    <Box key={i}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                        <Typography variant="caption">{stat.label}</Typography>
                        <Typography variant="caption" fontWeight={600}>
                          {stat.val}
                        </Typography>
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={applicationStats.total ? (stat.val / applicationStats.total) * 100 : 0}
                        color={stat.color as any}
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                    </Box>
                  ))}
                </>
              )}
            </Stack>
          </MainCard>
        </Stack>
      </Grid>

      {/* Applications Table */}
      <Grid size={12}>
        <MainCard title="Danh sách ứng viên">
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Ứng viên</TableCell>
                  <TableCell>Trường / Ngành</TableCell>
                  <TableCell align="center">GPA</TableCell>
                  <TableCell align="center">Ngày nộp</TableCell>
                  <TableCell align="center">Trạng thái</TableCell>
                  <TableCell align="center">Hành động</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoadingApps ? (
                  Array.from(new Array(5)).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <Skeleton width={150} />
                      </TableCell>
                      <TableCell>
                        <Skeleton width={200} />
                      </TableCell>
                      <TableCell align="center">
                        <Skeleton width={40} />
                      </TableCell>
                      <TableCell align="center">
                        <Skeleton width={80} />
                      </TableCell>
                      <TableCell align="center">
                        <Skeleton width={100} />
                      </TableCell>
                      <TableCell align="center">
                        <Skeleton width={60} />
                      </TableCell>
                    </TableRow>
                  ))
                ) : filteredApplications.length > 0 ? (
                  filteredApplications.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {app.studentName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {app.studentId}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{app.university}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {app.major}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">{app.gpa}</TableCell>
                      <TableCell align="center">{new Date(app.appliedDate).toLocaleDateString()}</TableCell>
                      <TableCell align="center">
                        <Chip
                          label={getStudentScholarshipStatusConfig(app.status).label}
                          color={getStudentScholarshipStatusConfig(app.status).color as any}
                          sx={{
                            bgcolor:
                              getStudentScholarshipStatusConfig(app.status).color === 'default'
                                ? 'grey.300'
                                : `${getStudentScholarshipStatusConfig(app.status).color}.main`,
                            color: 'common.black',
                            fontWeight: 600
                          }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          <IconButton size="small" onClick={() => handleViewDetail(app)}>
                            <Visibility fontSize="small" />
                          </IconButton>
                          <ScholarshipActionButtons
                            status={app.status}
                            userRole={user?.role || ''}
                            onAction={(targetStatus) => handleOpenStatusDialog(app, targetStatus)}
                            variant="icon"
                            size="small"
                          />
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      Không có hồ sơ ứng tuyển nào
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </MainCard>
      </Grid>

      <ScholarshipStatusDialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        onConfirm={handleConfirmStatusChange}
        studentName={selectedApplication?.studentName}
        targetStatus={nextStatus!}
        feedback={feedback}
        setFeedback={setFeedback}
        isUpdating={isUpdating}
      />

      {/* Application Detail Dialog */}
      <Dialog open={detailDialogOpen} onClose={() => setDetailDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h4" fontWeight={700}>
              Chi tiết hồ sơ ứng tuyển
            </Typography>
            <IconButton onClick={() => setDetailDialogOpen(false)}>
              <Cancel />
            </IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>{selectedApplication && <ApplicationInfoView application={selectedApplication} />}</DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
          {selectedApplication && (
            <Stack direction="row" spacing={2} width="100%" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  Trạng thái hiện tại
                </Typography>
                <Chip
                  label={getStudentScholarshipStatusConfig(selectedApplication.status).label}
                  color={getStudentScholarshipStatusConfig(selectedApplication.status).color as any}
                  sx={{
                    bgcolor:
                      getStudentScholarshipStatusConfig(selectedApplication.status).color === 'default'
                        ? 'grey.300'
                        : `${getStudentScholarshipStatusConfig(selectedApplication.status).color}.main`,
                    color: 'common.black',
                    fontWeight: 600
                  }}
                />
              </Box>
              <Stack direction="row" spacing={1}>
                <Button onClick={() => setDetailDialogOpen(false)}>Đóng</Button>
                <ScholarshipActionButtons
                  status={selectedApplication.status}
                  userRole={user?.role || ''}
                  onAction={(targetStatus) => {
                    handleOpenStatusDialog(selectedApplication, targetStatus);
                  }}
                />
              </Stack>
            </Stack>
          )}
        </DialogActions>
      </Dialog>
    </Grid>
  );
};

export default ScholarshipDetail;
