/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Stack,
  Tabs,
  Tab,
  TextField,
  InputAdornment,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Skeleton
} from '@mui/material';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrganizationApplications, useScholarships, useUpdateApplicationStatus } from 'services/scholarshipService';
import apiClient from 'shared/api/client';
import MainCard from 'components/cards/MainCard';
import { Search, Visibility, EmojiEvents } from '@mui/icons-material';
import { getStudentScholarshipStatusConfig } from 'utils/statusUtils';
import { StudentScholarshipStatus } from 'types';
import ScholarshipStatusDialog from 'components/scholarship/ScholarshipStatusDialog';
import ScholarshipActionButtons from 'components/scholarship/ScholarshipActionButtons';
import ApplicationInfoView from 'components/scholarship/ApplicationInfoView';
import { useSponsorOrganization } from './useSponsorOrganization';

interface Application {
  id: string;
  studentName: string;
  studentId: string;
  email: string;
  phone: string;
  university: string;
  major: string;
  gpa: number;
  scholarshipName: string;
  scholarshipId: string;
  appliedDate: string;
  status: 'pending' | 'submitted' | 'approved' | 'rejected' | string;
  documents: { name: string; url: string }[];
  essay?: string;
}

export default function ApplicationsReview() {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterScholarship, setFilterScholarship] = useState('');
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<StudentScholarshipStatus>(StudentScholarshipStatus.APPROVED);
  const [actionNote, setActionNote] = useState<string>('');

  const tabs = [
    { label: 'Tất cả', value: 'all' },
    { label: 'Đã nộp', value: StudentScholarshipStatus.SUBMITTED },
    { label: 'Đang xét duyệt', value: StudentScholarshipStatus.UNDER_REVIEW },
    { label: 'Cần bổ sung', value: StudentScholarshipStatus.NEED_MODIFICATION },
    { label: 'Đã duyệt', value: StudentScholarshipStatus.APPROVED },
    { label: 'Từ chối', value: StudentScholarshipStatus.REJECTED }
  ];

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleOpenDetailInModal = async (applicationOrId: Application | string) => {
    const id = typeof applicationOrId === 'string' ? applicationOrId : applicationOrId.id;
    try {
      const { data } = await apiClient.get(`/student-scholarships/${id}`);
      const raw = data.data;
      const userObj = raw.user || raw.applicant || raw.student || {};
      const userProfile =
        userObj.user_profile || userObj.userProfile || userObj.userProfile || userObj.profile || raw.user_profile || raw.userProfile || {};
      const account = userObj.account || raw.account || {};
      const studentProfiles =
        userObj.student_academic_profiles ||
        userObj.studentAcademicProfiles ||
        raw.student_academic_profiles ||
        raw.studentAcademicProfiles ||
        [];

      const studentName =
        userObj.name ||
        userProfile.full_name ||
        userProfile.fullName ||
        account.fullName ||
        account.name ||
        raw.fullName ||
        raw.name ||
        'N/A';

      const email = userObj.email || userProfile.email || account.email || raw.email || '';

      const phone = userProfile.phone_number || userProfile.phoneNumber || userObj.phone || raw.phone || '';

      const mapped: Application = {
        id: raw.id || id,
        studentName,
        studentId: userObj.id || userObj.userId || userObj.user_id || raw.userId || raw.user_id || raw.studentId || '',
        email,
        phone,
        university: (studentProfiles && studentProfiles[0]?.university) || userProfile.university || raw.university || '',
        major: (studentProfiles && studentProfiles[0]?.major) || userProfile.major || raw.major || '',
        gpa: studentProfiles && studentProfiles[0]?.gpa ? Number(studentProfiles[0].gpa) : Number(raw.gpa || 0),
        scholarshipName: raw.scholarship?.name || raw.scholarship_name || raw.title || '',
        scholarshipId: raw.scholarshipId || raw.scholarship?.id || raw.scholarship_id || raw.scholarshipId,
        appliedDate: raw.applicationDate || raw.application_date || raw.createdAt || raw.created_at,
        status: (raw.status || 'pending').toString().toLowerCase(),
        documents: (raw.documents || []).map((d: any) => ({
          name: d.document?.document_name || d.document?.documentName || d.name || d.documentName || d.fileName || 'file',
          url: d.file_url || d.fileUrl || d.url || '#'
        })),
        essay: raw.note || raw.essay || raw.statement || ''
      } as Application;

      setSelectedApplication(mapped);
      setDetailDialogOpen(true);
    } catch (err) {
      console.error('Failed to fetch application detail', err);
      if (typeof applicationOrId !== 'string') {
        setSelectedApplication(applicationOrId);
        setDetailDialogOpen(true);
      }
    }
  };

  const handleRowClick = (id: string) => {
    navigate(`/sponsor/applications/${id}`);
  };

  const handleActionClick = (application: Application, type: StudentScholarshipStatus) => {
    setSelectedApplication(application);
    setActionType(type as any);
    setActionNote('');
    setActionDialogOpen(true);
  };

  const { user, providerId, providerName, isLoadingOrganization } = useSponsorOrganization();

  const [page] = useState(1);
  const [limit] = useState(20);

  const listParams = useMemo(
    () => ({
      page: 1,
      limit: 50,
      ...(providerId ? { provider_id: providerId } : providerName ? { provider: providerName } : {})
    }),
    [providerId, providerName]
  );

  const orgAppsQuery = useOrganizationApplications(providerId, page, limit);
  const canLoadScholarships = Boolean(providerId || providerName);
  const { data: scholarshipList, isLoading: isScholarshipsLoading, isError: isScholarshipsError } = useScholarships(listParams, {
    enabled: canLoadScholarships
  });
  const updateStatus = useUpdateApplicationStatus();
  const canReview = Boolean(
    user && (((user as any).role === 'sponsor' && providerId) || (user as any).permissions?.includes('scholarships.review'))
  );

  const handleConfirmAction = async () => {
    if (!selectedApplication) return;
    const status = actionType;

    try {
      // only send reviewerId when it's a UUID to satisfy backend DTO validation
      const rawReviewerId = (user as any)?.id || (user as any)?.userId;
      const isUuid =
        typeof rawReviewerId === 'string' &&
        /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(rawReviewerId);
      const payload: any = { status, feedback: actionNote };
      if (isUuid) payload.reviewerId = rawReviewerId;
      await updateStatus.mutateAsync({ id: selectedApplication.id, payload });
    } catch (err) {
      console.error('Update status failed', err);
    }
    setActionDialogOpen(false);
    setSelectedApplication(null);
    setActionNote('');
  };

  // Filter applications
  const appsData = orgAppsQuery.data;
  const sourceApplications: Application[] =
    appsData && appsData.items
      ? (appsData.items as any).map((it: any) => {
          // Mirror mapping logic from ScholarshipDetail.tsx to prefer student profile fields
          const userObj = it.user || it.applicant || it.student || {};
          const userProfile = userObj.user_profile || userObj.userProfile || it.user_profile || it.userProfile || {};
          const account = userObj.account || it.account || {};
          const studentProfiles =
            userObj.student_academic_profiles ||
            userObj.studentAcademicProfiles ||
            it.student_academic_profiles ||
            it.studentAcademicProfiles ||
            [];

          const studentName =
            userObj.name ||
            userProfile.full_name ||
            userProfile.fullName ||
            account.fullName ||
            account.name ||
            it.fullName ||
            it.name ||
            'N/A';

          const email = userObj.email || userProfile.email || account.email || it.email || '';

          const phone = userProfile.phone_number || userProfile.phoneNumber || userObj.phone || it.phone || '';

          return {
            id: it.id,
            studentName,
            studentId: userObj.id || userObj.userId || userObj.user_id || it.userId || it.user_id || it.studentId || '',
            email,
            phone,
            university: (studentProfiles && studentProfiles[0]?.university) || userProfile.university || it.university || '',
            major: (studentProfiles && studentProfiles[0]?.major) || userProfile.major || it.major || '',
            gpa: studentProfiles && studentProfiles[0]?.gpa ? Number(studentProfiles[0].gpa) : Number(it.gpa || 0),
            scholarshipName: it.scholarship?.name || it.scholarship_name || it.title || '',
            scholarshipId: it.scholarshipId || it.scholarship?.id || it.scholarship_id || it.scholarshipId,
            appliedDate: it.applicationDate || it.application_date || it.createdAt || it.created_at,
            status: (it.status || 'pending').toString().toLowerCase(),
            documents: (it.documents || []).map((d: any) => ({
              name: d.document?.document_name || d.document?.documentName || d.name || d.fileName || 'file',
              url: d.file_url || d.fileUrl || d.url || '#'
            })),
            essay: it.note || it.essay || it.statement || ''
          } as Application;
        })
      : [];

  const scholarshipOptions = useMemo(() => {
    return (scholarshipList?.items || []).map((item) => ({
      id: item.id,
      name: item.name || 'Học bổng chưa đặt tên'
    }));
  }, [scholarshipList?.items]);

  const hasSelectedScholarship = Boolean(filterScholarship);

  const scopedApplications = hasSelectedScholarship ? sourceApplications.filter((app) => app.scholarshipId === filterScholarship) : [];

  const filteredApplications = scopedApplications.filter((app) => {
    const matchesTab = tabValue === 0 || app.status === tabs[tabValue].value;
    const matchesSearch =
      app.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.email.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const stats = {
    total: scopedApplications.length,
    submitted: scopedApplications.filter((a) => a.status === StudentScholarshipStatus.SUBMITTED).length,
    underReview: scopedApplications.filter((a) => a.status === StudentScholarshipStatus.UNDER_REVIEW).length,
    approved: scopedApplications.filter((a) => a.status === StudentScholarshipStatus.APPROVED).length
  };

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Xét duyệt hồ sơ
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Xem xét và phê duyệt hồ sơ ứng viên cho học bổng của bạn
          </Typography>
        </Box>
      </Stack>

      {/* Stats Cards */}
      <Grid container spacing={2} mb={3}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <MainCard contentSX={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" fontWeight={700} color="primary.main">
              {orgAppsQuery.isLoading ? <Skeleton width={40} sx={{ mx: 'auto' }} /> : stats.total}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Tổng hồ sơ
            </Typography>
          </MainCard>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <MainCard contentSX={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" fontWeight={700} color="warning.main">
              {orgAppsQuery.isLoading ? <Skeleton width={40} sx={{ mx: 'auto' }} /> : stats.submitted}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Đã nộp
            </Typography>
          </MainCard>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <MainCard contentSX={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" fontWeight={700} color="info.main">
              {orgAppsQuery.isLoading ? <Skeleton width={40} sx={{ mx: 'auto' }} /> : stats.underReview}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Đang xét duyệt
            </Typography>
          </MainCard>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <MainCard contentSX={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" fontWeight={700} color="success.main">
              {orgAppsQuery.isLoading ? <Skeleton width={40} sx={{ mx: 'auto' }} /> : stats.approved}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Đã duyệt
            </Typography>
          </MainCard>
        </Grid>
      </Grid>

      {/* Filters */}
      <MainCard content={false}>
        {/* Top Filters */}
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 6, lg: 4 }}>
              <TextField
                fullWidth
                placeholder="Tìm kiếm sinh viên..."
                size="small"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" color="primary" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6, lg: 3 }}>
              <FormControl size="small" fullWidth>
                <InputLabel>Chọn học bổng xét duyệt</InputLabel>
                <Select
                  displayEmpty
                  value={filterScholarship}
                  onChange={(e) => setFilterScholarship(e.target.value)}
                  label="Chọn học bổng xét duyệt"
                  disabled={isScholarshipsLoading || isLoadingOrganization}
                  renderValue={(selected) => {
                    if (!selected) {
                      return isScholarshipsLoading || isLoadingOrganization ? 'Đang tải danh sách học bổng...' : 'Chọn học bổng';
                    }
                    return scholarshipOptions.find((item) => item.id === selected)?.name || 'Chọn học bổng';
                  }}
                  startAdornment={
                    <InputAdornment position="start">
                      <EmojiEvents fontSize="small" sx={{ ml: 0.5, color: 'warning.main' }} />
                    </InputAdornment>
                  }
                >
                  <MenuItem value="">{isScholarshipsLoading || isLoadingOrganization ? 'Đang tải danh sách học bổng...' : 'Chọn học bổng'}</MenuItem>
                  {scholarshipOptions.map((scholarship) => (
                    <MenuItem key={scholarship.id} value={scholarship.id}>
                      {scholarship.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          {(isScholarshipsLoading || isLoadingOrganization) && <Skeleton sx={{ mt: 2 }} height={36} />}
          {isScholarshipsError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              Không tải được danh sách học bổng để xét duyệt.
            </Alert>
          )}
          {!providerId && !isLoadingOrganization && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Chưa xác định được tổ chức sponsor nên không thể lấy danh sách học bổng và hồ sơ.
            </Alert>
          )}
          {!hasSelectedScholarship && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Vui lòng chọn học bổng để bắt đầu xét duyệt hồ sơ, tránh nhầm lẫn giữa các chương trình học bổng.
            </Alert>
          )}
          {!isScholarshipsLoading && !isLoadingOrganization && scholarshipOptions.length === 0 && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Bạn chưa có học bổng nào để xét duyệt.
            </Alert>
          )}
        </Box>

        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            {tabs.map((tab) => (
              <Tab key={tab.value} label={tab.label} />
            ))}
          </Tabs>
        </Box>

        {/* Table */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Sinh viên</TableCell>
                <TableCell>Trường / Ngành</TableCell>
                <TableCell align="center">GPA</TableCell>
                <TableCell>Học bổng</TableCell>
                <TableCell align="center">Ngày nộp</TableCell>
                <TableCell align="center">Trạng thái</TableCell>
                <TableCell align="center">Hành động</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orgAppsQuery.isLoading ? (
                Array.from(new Array(5)).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Skeleton width={120} />
                    </TableCell>
                    <TableCell>
                      <Skeleton width={180} />
                    </TableCell>
                    <TableCell>
                      <Skeleton width={40} />
                    </TableCell>
                    <TableCell>
                      <Skeleton width={150} />
                    </TableCell>
                    <TableCell>
                      <Skeleton width={80} />
                    </TableCell>
                    <TableCell>
                      <Skeleton width={100} />
                    </TableCell>
                    <TableCell>
                      <Skeleton width={60} />
                    </TableCell>
                  </TableRow>
                ))
              ) : filteredApplications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                    <Typography variant="body2" color="text.secondary">
                      {hasSelectedScholarship
                        ? 'Không tìm thấy hồ sơ nào cho học bổng đã chọn'
                        : 'Vui lòng chọn học bổng để hiển thị hồ sơ'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredApplications.map((app) => (
                  <TableRow key={app.id} hover onClick={() => handleRowClick(app.id)} sx={{ cursor: 'pointer' }}>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar sx={{ bgcolor: 'primary.lighter', color: 'primary.dark' }}>{app.studentName.charAt(0)}</Avatar>
                        <Box>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {app.studentName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {app.studentId}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{app.university}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {app.major}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={app.gpa.toFixed(1)}
                        size="small"
                        color={app.gpa >= 3.5 ? 'success' : app.gpa >= 3.0 ? 'primary' : 'default'}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                        {app.scholarshipName}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="caption">
                        {app.appliedDate ? new Date(app.appliedDate).toLocaleDateString('vi-VN') : '—'}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      {(() => {
                        const config = getStudentScholarshipStatusConfig(app.status);
                        return (
                          <Chip
                            label={config.label}
                            color={config.color as any}
                            size="small"
                            sx={{
                              bgcolor: config.color === 'default' ? 'grey.300' : `${config.color}.main`,
                              color: 'common.black',
                              fontWeight: 600
                            }}
                          />
                        );
                      })()}
                    </TableCell>
                    <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                      <Stack direction="row" spacing={1} justifyContent="center">
                        <IconButton size="small" color="primary" onClick={() => handleOpenDetailInModal(app)}>
                          <Visibility fontSize="small" />
                        </IconButton>
                        <ScholarshipActionButtons
                          status={app.status as StudentScholarshipStatus}
                          userRole={user?.role || ''}
                          onAction={(target) => handleActionClick(app, target)}
                          variant="icon"
                          size="small"
                        />
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </MainCard>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onClose={() => setDetailDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h5">Chi tiết hồ sơ</Typography>
            {selectedApplication &&
              (() => {
                const config = getStudentScholarshipStatusConfig(selectedApplication.status);
                return (
                  <Chip
                    label={config.label}
                    color={config.color as any}
                    sx={{
                      bgcolor: config.color === 'default' ? 'grey.300' : `${config.color}.main`,
                      color: 'common.black',
                      fontWeight: 600
                    }}
                  />
                );
              })()}
          </Stack>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          {selectedApplication && (
            <Box sx={{ p: 3 }}>
              <ApplicationInfoView
                application={{
                  ...selectedApplication,
                  year: 'N/A',
                  summary: selectedApplication.essay || '',
                  note: '', // ApplicationsReview mapped object doesn't have note clearly separated
                  documents: selectedApplication.documents.map((d, i) => ({ id: String(i), name: d.name, url: d.url }))
                }}
              />
            </Box>
          )}
        </DialogContent>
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
                <Button variant="outlined" color="secondary" onClick={() => setDetailDialogOpen(false)}>
                  Đóng
                </Button>
                {canReview && (
                  <ScholarshipActionButtons
                    status={selectedApplication.status as StudentScholarshipStatus}
                    userRole={user?.role || ''}
                    onAction={(target) => handleActionClick(selectedApplication, target)}
                    variant="button"
                  />
                )}
              </Stack>
            </Stack>
          )}
        </DialogActions>
      </Dialog>

      {/* Action Confirmation Dialog */}
      <ScholarshipStatusDialog
        open={actionDialogOpen}
        onClose={() => setActionDialogOpen(false)}
        onConfirm={handleConfirmAction}
        studentName={selectedApplication?.studentName || ''}
        targetStatus={actionType as any}
        feedback={actionNote}
        setFeedback={setActionNote}
        isUpdating={updateStatus.isPending}
      />
    </Box>
  );
}
