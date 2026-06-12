/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import {
  Grid,
  Typography,
  Box,
  Stack,
  Chip,
  TextField,
  InputAdornment,
  Button,
  IconButton,
  Tooltip,
  Avatar,
  Alert,
  Tab,
  Tabs,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  Search,
  Warning,
  Block,
  Visibility,
  PersonOff,
  History,
  CheckCircle,
  Error,
  Security,
  Fingerprint,
  CreditCard,
  AccountBox,
  Info
} from '@mui/icons-material';
import MainCard from 'components/cards/MainCard';
import { gridSpacing } from 'config/constants';

// Mock fraud data - chỉ của sponsor này
const mockFraudCases = [
  {
    id: 1,
    type: 'DUPLICATE_CCCD',
    severity: 'high',
    studentName: 'Nguyễn Văn An',
    studentId: 'SV001234',
    cccd: '001234567890',
    scholarshipName: 'Học bổng Tài năng Công nghệ 2024', // Sponsor's scholarship
    duplicateAccounts: [
      { studentId: 'SV001234', email: 'an.nv@student.edu.vn', university: 'ĐH Bách Khoa HN' },
      { studentId: 'SV009876', email: 'van.an@uni.vn', university: 'ĐH Công nghệ' }
    ],
    detectedAt: '2026-03-08T14:30:00',
    status: 'PENDING',
    description: 'Phát hiện 1 CCCD đăng ký 2 tài khoản và nộp hồ sơ cho học bổng của bạn'
  },
  {
    id: 2,
    type: 'MULTIPLE_APPLICATIONS',
    severity: 'medium',
    studentName: 'Trần Thị Bình',
    studentId: 'SV002345',
    cccd: '002345678901',
    scholarshipName: 'Học bổng Xuất sắc Kinh tế',
    applications: [
      { scholarship: 'HB FPT', submittedAt: '2026-03-05', status: 'APPROVED' },
      { scholarship: 'HB Viettel', submittedAt: '2026-03-05', status: 'UNDER_REVIEW' },
      { scholarship: 'HB VinGroup', submittedAt: '2026-03-05', status: 'UNDER_REVIEW' }
    ],
    detectedAt: '2026-03-07T10:15:00',
    status: 'INVESTIGATING',
    description: 'Sinh viên đăng ký quá nhiều học bổng cùng lúc'
  },
  {
    id: 3,
    type: 'DOCUMENT_FRAUD',
    severity: 'high',
    studentName: 'Lê Minh Cường',
    studentId: 'SV003456',
    cccd: '003456789012',
    scholarshipName: 'Học bổng Tài năng Công nghệ 2024',
    fraudDetails: 'Bảng điểm có dấu hiệu chỉnh sửa, GPA không khớp với hệ thống',
    detectedAt: '2026-03-06T16:45:00',
    status: 'CONFIRMED',
    description: 'Phát hiện hồ sơ bảng điểm giả mạo'
  },
  {
    id: 4,
    type: 'SUSPICIOUS_EDIT',
    severity: 'low',
    studentName: 'Hoàng Văn Em',
    studentId: 'SV005678',
    cccd: '005678901234',
    scholarshipName: 'Học bổng Xuất sắc Kinh tế',
    editHistory: [
      { field: 'GPA', oldValue: '2.8', newValue: '3.5', editedAt: '2026-03-08 10:15' },
      { field: 'GPA', oldValue: '3.5', newValue: '3.8', editedAt: '2026-03-08 10:17' },
      { field: 'GPA', oldValue: '3.8', newValue: '3.2', editedAt: '2026-03-08 10:20' }
    ],
    detectedAt: '2026-03-08T10:25:00',
    status: 'PENDING',
    description: 'Chỉnh sửa GPA nhiều lần trong thời gian ngắn'
  }
];

const mockStats = {
  totalCases: 24,
  pendingCases: 8,
  confirmedFraud: 5,
  investigatingCases: 11
};

const getSeverityConfig = (severity: string) => {
  const configs: Record<string, { label: string; color: any; icon: React.ReactNode }> = {
    critical: { label: 'Nghiêm trọng', color: 'error', icon: <Error /> },
    high: { label: 'Cao', color: 'error', icon: <Warning /> },
    medium: { label: 'Trung bình', color: 'warning', icon: <Info /> },
    low: { label: 'Thấp', color: 'info', icon: <Info /> }
  };
  return configs[severity] || configs.low;
};

const getStatusConfig = (status: string) => {
  const configs: Record<string, { label: string; color: any }> = {
    PENDING: { label: 'Chờ xử lý', color: 'warning' },
    INVESTIGATING: { label: 'Đang điều tra', color: 'info' },
    CONFIRMED: { label: 'Xác nhận gian lận', color: 'error' },
    RESOLVED: { label: 'Đã giải quyết', color: 'success' },
    FALSE_ALARM: { label: 'Nhầm lẫn', color: 'default' }
  };
  return configs[status] || { label: status, color: 'default' };
};

const getTypeLabel = (type: string) => {
  const types: Record<string, string> = {
    DUPLICATE_CCCD: 'CCCD trùng lặp',
    MULTIPLE_APPLICATIONS: 'Đăng ký quá nhiều',
    DOCUMENT_FRAUD: 'Giả mạo hồ sơ',
    SUSPICIOUS_EDIT: 'Chỉnh sửa đáng ngờ'
  };
  return types[type] || type;
};

const FraudDetection = () => {
  const theme = useTheme();
  const [tabValue, setTabValue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'investigate' | 'confirm' | 'false_alarm' | 'reject' | 'resolve'>('investigate');

  const handleViewDetail = (fraudCase: any) => {
    setSelectedCase(fraudCase);
    setDetailDialogOpen(true);
  };

  const handleAction = (fraudCase: any, type: 'investigate' | 'confirm' | 'false_alarm' | 'reject' | 'resolve') => {
    setSelectedCase(fraudCase);
    setActionType(type);
    setActionDialogOpen(true);
  };

  const confirmAction = () => {
    console.log(`${actionType} fraud case:`, selectedCase);
    setActionDialogOpen(false);
    setSelectedCase(null);
  };

  // Filter cases
  const filteredCases = mockFraudCases.filter((c) => {
    const matchesSearch =
      c.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.cccd.includes(searchQuery) ||
      c.scholarshipName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      tabValue === 0 || // All
      (tabValue === 1 && c.status === 'PENDING') ||
      (tabValue === 2 && (c.severity === 'high' || c.severity === 'critical')) ||
      (tabValue === 3 && c.status === 'CONFIRMED');

    return matchesSearch && matchesTab;
  });

  return (
    <Grid container spacing={gridSpacing}>
      {/* Header */}
      <Grid size={12}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h3" gutterBottom sx={{ color: theme.palette.error.main, fontWeight: 700 }}>
              <Security sx={{ fontSize: 32, mr: 1, verticalAlign: 'middle' }} />
              Chống Gian lận
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Phát hiện và xử lý các hành vi gian lận cho học bổng của bạn
            </Typography>
          </Box>
        </Stack>
      </Grid>

      {/* Statistics Cards */}
      <Grid size={12}>
        <Grid container spacing={gridSpacing}>
          <Grid size={{ lg: 3, md: 6, xs: 12 }}>
            <Card sx={{ bgcolor: theme.palette.error.light, border: `1px solid ${theme.palette.error.light}` }}>
              <CardContent>
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" sx={{ color: theme.palette.error.dark }} fontWeight={600}>
                      Tổng số ca
                    </Typography>
                    <Warning sx={{ color: theme.palette.error.dark }} />
                  </Stack>
                  <Typography variant="h3" fontWeight={700} sx={{ color: theme.palette.error.dark }}>
                    {mockStats.totalCases}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ lg: 3, md: 6, xs: 12 }}>
            <Card sx={{ bgcolor: theme.palette.warning.light, border: `1px solid ${theme.palette.warning.light}` }}>
              <CardContent>
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" sx={{ color: theme.palette.warning.dark }} fontWeight={600}>
                      Chờ xử lý
                    </Typography>
                    <History sx={{ color: theme.palette.warning.dark }} />
                  </Stack>
                  <Typography variant="h3" fontWeight={700} sx={{ color: theme.palette.warning.dark }}>
                    {mockStats.pendingCases}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ lg: 3, md: 6, xs: 12 }}>
            <Card sx={{ bgcolor: theme.palette.info.light, border: `1px solid ${theme.palette.info.light}` }}>
              <CardContent>
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" sx={{ color: theme.palette.info.dark }} fontWeight={600}>
                      Đang điều tra
                    </Typography>
                    <Search sx={{ color: theme.palette.info.dark }} />
                  </Stack>
                  <Typography variant="h3" fontWeight={700} sx={{ color: theme.palette.info.dark }}>
                    {mockStats.investigatingCases}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ lg: 3, md: 6, xs: 12 }}>
            <Card sx={{ bgcolor: theme.palette.error.light, border: `1px solid ${theme.palette.error.light}` }}>
              <CardContent>
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" sx={{ color: theme.palette.error.dark }} fontWeight={600}>
                      Xác nhận gian lận
                    </Typography>
                    <Error sx={{ color: theme.palette.error.dark }} />
                  </Stack>
                  <Typography variant="h3" fontWeight={700} sx={{ color: theme.palette.error.dark }}>
                    {mockStats.confirmedFraud}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Grid>

      {/* Info Alert */}
      <Grid size={12}>
        <Alert severity="info" icon={<Security />}>
          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
            Hệ thống tự động phát hiện
          </Typography>
          <Typography variant="caption">
            Các ca gian lận được phát hiện tự động dựa trên thuật toán AI và quy tắc hệ thống. Bạn có quyền xem xét, từ chối hồ sơ, hoặc báo
            cáo cho admin nếu cần hỗ trợ thêm.
          </Typography>
        </Alert>
      </Grid>

      {/* Filters & Tabs */}
      <Grid size={12}>
        <MainCard>
          <Stack spacing={3}>
            {/* Search */}
            <TextField
              fullWidth
              placeholder="Tìm kiếm theo tên, MSSV, CCCD, học bổng..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                )
              }}
            />

            {/* Tabs */}
            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} variant="scrollable">
              <Tab label={`Tất cả (${mockFraudCases.length})`} />
              <Tab label={`Chờ xử lý (${mockFraudCases.filter((c) => c.status === 'PENDING').length})`} />
              <Tab label={`Mức độ cao (${mockFraudCases.filter((c) => c.severity === 'high' || c.severity === 'critical').length})`} />
              <Tab label={`Đã xác nhận (${mockFraudCases.filter((c) => c.status === 'CONFIRMED').length})`} />
            </Tabs>
          </Stack>
        </MainCard>
      </Grid>

      {/* Fraud Cases List */}
      <Grid size={12}>
        <MainCard>
          {filteredCases.length === 0 ? (
            <Alert severity="success">Không tìm thấy ca gian lận nào - Học bổng của bạn an toàn!</Alert>
          ) : (
            <Stack spacing={2}>
              {filteredCases.map((fraudCase) => {
                const severityConfig = getSeverityConfig(fraudCase.severity);
                const statusConfig = getStatusConfig(fraudCase.status);

                return (
                  <Card
                    key={fraudCase.id}
                    sx={{
                      border: `2px solid ${
                        fraudCase.severity === 'critical' || fraudCase.severity === 'high'
                          ? theme.palette.error.light
                          : theme.palette.divider
                      }`,
                      '&:hover': {
                        boxShadow: theme.shadows[4]
                      }
                    }}
                  >
                    <CardContent>
                      <Grid container spacing={2}>
                        {/* Left: Icon & Basic Info */}
                        <Grid size={{ xs: 12, md: 6 }}>
                          <Stack direction="row" spacing={2} alignItems="flex-start">
                            <Avatar
                              sx={{
                                width: 56,
                                height: 56,
                                bgcolor:
                                  fraudCase.severity === 'critical' || fraudCase.severity === 'high'
                                    ? theme.palette.error.main
                                    : fraudCase.severity === 'medium'
                                      ? theme.palette.warning.main
                                      : theme.palette.info.main
                              }}
                            >
                              {severityConfig.icon}
                            </Avatar>
                            <Box flex={1}>
                              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                                <Typography variant="h5" fontWeight={600}>
                                  {getTypeLabel(fraudCase.type)}
                                </Typography>
                                <Chip
                                  label={severityConfig.label}
                                  color={severityConfig.color}
                                  size="small"
                                  sx={{
                                    bgcolor: severityConfig.color === 'default' ? 'grey.300' : `${severityConfig.color}.main`,
                                    color: 'common.black',
                                    fontWeight: 600
                                  }}
                                />
                              </Stack>
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                {fraudCase.description}
                              </Typography>
                              <Stack direction="row" spacing={2}>
                                <Chip label={fraudCase.studentName} size="small" icon={<AccountBox />} />
                                <Chip label={fraudCase.studentId} size="small" icon={<Fingerprint />} />
                                <Chip label={fraudCase.cccd} size="small" icon={<CreditCard />} />
                              </Stack>
                              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                                Học bổng: <strong>{fraudCase.scholarshipName}</strong>
                              </Typography>
                            </Box>
                          </Stack>
                        </Grid>

                        {/* Right: Status & Actions */}
                        <Grid size={{ xs: 12, md: 6 }}>
                          <Stack spacing={2} alignItems="flex-end">
                            <Chip
                              label={statusConfig.label}
                              color={statusConfig.color}
                              sx={{
                                bgcolor: statusConfig.color === 'default' ? 'grey.300' : `${statusConfig.color}.main`,
                                color: 'common.black',
                                fontWeight: 600
                              }}
                            />
                            <Typography variant="caption" color="text.secondary">
                              Phát hiện: {new Date(fraudCase.detectedAt).toLocaleString('vi-VN')}
                            </Typography>

                            <Stack direction="row" spacing={1}>
                              <Tooltip title="Xem chi tiết">
                                <IconButton size="small" color="primary" onClick={() => handleViewDetail(fraudCase)}>
                                  <Visibility />
                                </IconButton>
                              </Tooltip>

                              {/* Action buttons based on status */}
                              {fraudCase.status === 'PENDING' && (
                                <>
                                  <Button
                                    variant="outlined"
                                    color="info"
                                    size="small"
                                    startIcon={<Security />}
                                    onClick={() => handleAction(fraudCase, 'investigate')}
                                  >
                                    Điều tra
                                  </Button>
                                  <Button
                                    variant="outlined"
                                    color="success"
                                    size="small"
                                    startIcon={<CheckCircle />}
                                    onClick={() => handleAction(fraudCase, 'false_alarm')}
                                  >
                                    Nhầm lẫn
                                  </Button>
                                </>
                              )}

                              {fraudCase.status === 'INVESTIGATING' && (
                                <>
                                  <Button
                                    variant="outlined"
                                    color="error"
                                    size="small"
                                    startIcon={<Block />}
                                    onClick={() => handleAction(fraudCase, 'confirm')}
                                  >
                                    Xác nhận gian lận
                                  </Button>
                                  <Button
                                    variant="outlined"
                                    color="success"
                                    size="small"
                                    startIcon={<CheckCircle />}
                                    onClick={() => handleAction(fraudCase, 'false_alarm')}
                                  >
                                    Nhầm lẫn
                                  </Button>
                                </>
                              )}

                              {fraudCase.status === 'CONFIRMED' && (
                                <>
                                  <Button
                                    variant="outlined"
                                    color="error"
                                    size="small"
                                    startIcon={<PersonOff />}
                                    onClick={() => handleAction(fraudCase, 'reject')}
                                  >
                                    Từ chối hồ sơ
                                  </Button>
                                  <Button
                                    variant="outlined"
                                    color="success"
                                    size="small"
                                    startIcon={<CheckCircle />}
                                    onClick={() => handleAction(fraudCase, 'resolve')}
                                  >
                                    Đã xử lý
                                  </Button>
                                </>
                              )}
                            </Stack>
                          </Stack>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                );
              })}
            </Stack>
          )}
        </MainCard>
      </Grid>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onClose={() => setDetailDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h5">{selectedCase && getTypeLabel(selectedCase.type)}</Typography>
            {selectedCase && (
              <Chip
                label={getSeverityConfig(selectedCase.severity).label}
                color={getSeverityConfig(selectedCase.severity).color}
                sx={{
                  bgcolor:
                    getSeverityConfig(selectedCase.severity).color === 'default'
                      ? 'grey.300'
                      : `${getSeverityConfig(selectedCase.severity).color}.main`,
                  color: 'common.black',
                  fontWeight: 600
                }}
              />
            )}
          </Stack>
        </DialogTitle>
        <DialogContent>
          {selectedCase && (
            <Stack spacing={3} sx={{ mt: 1 }}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Sinh viên
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {selectedCase.studentName} ({selectedCase.studentId})
                </Typography>
                <Typography variant="caption">CCCD: {selectedCase.cccd}</Typography>
              </Box>
              <Divider />
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Học bổng
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {selectedCase.scholarshipName}
                </Typography>
              </Box>
              <Divider />
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Mô tả
                </Typography>
                <Typography variant="body2">{selectedCase.description}</Typography>
              </Box>

              {selectedCase.type === 'DUPLICATE_CCCD' && selectedCase.duplicateAccounts && (
                <>
                  <Divider />
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Tài khoản trùng lặp
                    </Typography>
                    <List dense>
                      {selectedCase.duplicateAccounts.map((acc: any, idx: number) => (
                        <ListItem key={idx}>
                          <ListItemText primary={`${acc.studentId} - ${acc.email}`} secondary={acc.university} />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                </>
              )}

              {selectedCase.type === 'SUSPICIOUS_EDIT' && selectedCase.editHistory && (
                <>
                  <Divider />
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Lịch sử chỉnh sửa
                    </Typography>
                    <List dense>
                      {selectedCase.editHistory.map((edit: any, idx: number) => (
                        <ListItem key={idx}>
                          <ListItemText primary={`${edit.field}: ${edit.oldValue} → ${edit.newValue}`} secondary={`Lúc ${edit.editedAt}`} />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                </>
              )}

              <Divider />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Phát hiện lúc: {new Date(selectedCase.detectedAt).toLocaleString('vi-VN')}
                </Typography>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialogOpen(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>

      {/* Action Dialog */}
      <Dialog open={actionDialogOpen} onClose={() => setActionDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {actionType === 'investigate' && 'Chuyển sang điều tra'}
          {actionType === 'confirm' && 'Xác nhận gian lận'}
          {actionType === 'false_alarm' && 'Đánh dấu nhầm lẫn'}
          {actionType === 'reject' && 'Từ chối hồ sơ'}
          {actionType === 'resolve' && 'Đánh dấu đã xử lý'}
        </DialogTitle>
        <DialogContent>
          {actionType === 'investigate' && (
            <Alert severity="info">
              Chuyển trường hợp này sang trạng thái <strong>Đang điều tra</strong> để xem xét kỹ hơn?
            </Alert>
          )}
          {actionType === 'confirm' && (
            <Alert severity="error">
              Xác nhận <strong>{selectedCase?.studentName}</strong> có hành vi gian lận. Trường hợp sẽ được chuyển sang trạng thái{' '}
              <strong>Xác nhận gian lận</strong>.
            </Alert>
          )}
          {actionType === 'false_alarm' && (
            <Alert severity="success">
              Đánh dấu trường hợp này là <strong>Nhầm lẫn</strong> (không có gian lận thực sự)?
            </Alert>
          )}
          {actionType === 'reject' && (
            <Alert severity="warning">
              Hồ sơ của <strong>{selectedCase?.studentName}</strong> sẽ bị từ chối và sinh viên sẽ nhận thông báo. Bạn có chắc chắn không?
            </Alert>
          )}
          {actionType === 'resolve' && (
            <Alert severity="info">Đánh dấu trường hợp gian lận này đã được xử lý và không cần theo dõi thêm?</Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActionDialogOpen(false)}>Hủy</Button>
          <Button
            variant="contained"
            color={actionType === 'reject' || actionType === 'confirm' ? 'error' : actionType === 'investigate' ? 'info' : 'success'}
            onClick={confirmAction}
          >
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
};

export default FraudDetection;
