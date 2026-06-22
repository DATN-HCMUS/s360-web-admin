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
  ListItemAvatar,
  ListItemText,
  Divider
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  Search,
  Warning,
  Block,
  Visibility,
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

// Mock fraud data
const mockFraudCases = [
  {
    id: 1,
    type: 'DUPLICATE_CCCD',
    severity: 'high',
    studentName: 'Nguyễn Văn An',
    studentId: 'SV001234',
    cccd: '001234567890',
    duplicateAccounts: [
      { studentId: 'SV001234', email: 'an.nv@student.edu.vn', university: 'ĐH Bách Khoa HN' },
      { studentId: 'SV009876', email: 'van.an@uni.vn', university: 'ĐH Công nghệ' }
    ],
    scholarshipsApplied: 5,
    detectedAt: '2026-03-08T14:30:00',
    status: 'PENDING',
    description: 'Phát hiện 1 CCCD đăng ký 2 tài khoản và nộp hồ sơ cho 5 học bổng'
  },
  {
    id: 2,
    type: 'MULTIPLE_APPLICATIONS',
    severity: 'medium',
    studentName: 'Trần Thị Bình',
    studentId: 'SV002345',
    cccd: '002345678901',
    scholarshipsApplied: 12,
    applications: [
      { scholarship: 'HB FPT', submittedAt: '2026-03-05', status: 'APPROVED' },
      { scholarship: 'HB Viettel', submittedAt: '2026-03-05', status: 'UNDER_REVIEW' },
      { scholarship: 'HB VinGroup', submittedAt: '2026-03-05', status: 'UNDER_REVIEW' }
    ],
    detectedAt: '2026-03-07T10:15:00',
    status: 'INVESTIGATING',
    description: 'Sinh viên đăng ký quá nhiều học bổng cùng lúc (12 học bổng trong 3 ngày)'
  },
  {
    id: 3,
    type: 'DOCUMENT_FRAUD',
    severity: 'high',
    studentName: 'Lê Minh Cường',
    studentId: 'SV003456',
    cccd: '003456789012',
    scholarshipName: 'Học bổng Grab Tech Future',
    fraudDetails: 'Bảng điểm có dấu hiệu chỉnh sửa, GPA không khớp với hệ thống',
    detectedAt: '2026-03-06T16:45:00',
    status: 'CONFIRMED',
    description: 'Phát hiện hồ sơ bảng điểm giả mạo'
  },
  {
    id: 4,
    type: 'BLACKLISTED',
    severity: 'critical',
    studentName: 'Phạm Thu Dung',
    studentId: 'SV004567',
    cccd: '004567890123',
    blacklistedReason: 'Vi phạm quy định học bổng năm 2025 - Sử dụng hồ sơ giả',
    blacklistedDate: '2025-09-15',
    currentApplications: 2,
    detectedAt: '2026-03-09T08:20:00',
    status: 'BLOCKED',
    description: 'Người dùng trong danh sách đen vẫn cố gắng đăng ký học bổng'
  },
  {
    id: 5,
    type: 'SUSPICIOUS_EDIT',
    severity: 'low',
    studentName: 'Hoàng Văn Em',
    studentId: 'SV005678',
    cccd: '005678901234',
    scholarshipName: 'Học bổng Masan Foundation',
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
  totalCases: 47,
  pendingCases: 18,
  confirmedFraud: 12,
  blockedUsers: 8,
  investigatingCases: 9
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
    BLOCKED: { label: 'Đã chặn', color: 'error' },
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
    BLACKLISTED: 'Danh sách đen',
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
  const [actionType, setActionType] = useState<'block' | 'resolve'>('block');

  const handleViewDetail = (fraudCase: any) => {
    setSelectedCase(fraudCase);
    setDetailDialogOpen(true);
  };

  const handleAction = (fraudCase: any, type: 'block' | 'resolve') => {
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
      c.cccd.includes(searchQuery);

    const matchesTab =
      tabValue === 0 || // All
      (tabValue === 1 && c.status === 'PENDING') ||
      (tabValue === 2 && (c.severity === 'high' || c.severity === 'critical')) ||
      (tabValue === 3 && c.status === 'BLOCKED');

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
              Kiểm soát Gian lận
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Phát hiện và xử lý các hành vi gian lận trong hệ thống học bổng
            </Typography>
          </Box>
        </Stack>
      </Grid>

      {/* Info Alert - System-wide monitoring */}
      <Grid size={12}>
        <Alert severity="info" icon={<Security />}>
          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
            Giám sát hệ thống (System-wide Monitoring)
          </Typography>
          <Typography variant="caption">
            Đây là tổng quan toàn bộ các ca gian lận trong hệ thống từ tất cả sponsors. Các sponsor sẽ tự quản lý và xử lý gian lận cho học
            bổng của họ. Admin chỉ can thiệp khi có vấn đề nghiêm trọng ảnh hưởng toàn hệ thống hoặc cần hỗ trợ đặc biệt.
          </Typography>
        </Alert>
      </Grid>

      {/* Statistics Cards */}
      <Grid size={12}>
        <Grid container spacing={gridSpacing}>
          <Grid size={{ lg: 2.4, md: 4, sm: 6, xs: 12 }}>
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
          <Grid size={{ lg: 2.4, md: 4, sm: 6, xs: 12 }}>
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
          <Grid size={{ lg: 2.4, md: 4, sm: 6, xs: 12 }}>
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
          <Grid size={{ lg: 2.4, md: 4, sm: 6, xs: 12 }}>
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
          <Grid size={{ lg: 2.4, md: 4, sm: 6, xs: 12 }}>
            <Card sx={{ bgcolor: theme.palette.grey[100], border: `1px solid ${theme.palette.grey[300]}` }}>
              <CardContent>
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" sx={{ color: theme.palette.grey[800] }} fontWeight={600}>
                      Người dùng bị chặn
                    </Typography>
                    <Block sx={{ color: theme.palette.grey[800] }} />
                  </Stack>
                  <Typography variant="h3" fontWeight={700} sx={{ color: theme.palette.grey[900] }}>
                    {mockStats.blockedUsers}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Grid>

      {/* Filters & Tabs */}
      <Grid size={12}>
        <MainCard>
          <Stack spacing={3}>
            {/* Search */}
            <TextField
              fullWidth
              placeholder="Tìm kiếm theo tên, MSSV, CCCD..."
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
              <Tab label={`Đã chặn (${mockFraudCases.filter((c) => c.status === 'BLOCKED').length})`} />
            </Tabs>
          </Stack>
        </MainCard>
      </Grid>

      {/* Fraud Cases List */}
      <Grid size={12}>
        <MainCard>
          {filteredCases.length === 0 ? (
            <Alert severity="info">Không tìm thấy ca gian lận phù hợp</Alert>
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
                                    height: 20,
                                    color: ['warning', 'info', 'error'].includes(severityConfig.color)
                                      ? theme.palette[severityConfig.color].dark
                                      : undefined
                                  }}
                                />
                              </Stack>
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                {fraudCase.description}
                              </Typography>
                              <Stack direction="row" spacing={2} flexWrap="wrap">
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                  <AccountBox sx={{ fontSize: 16, color: theme.palette.text.secondary }} />
                                  <Typography variant="caption" fontWeight={600}>
                                    {fraudCase.studentName}
                                  </Typography>
                                </Stack>
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                  <Fingerprint sx={{ fontSize: 16, color: theme.palette.text.secondary }} />
                                  <Typography variant="caption">{fraudCase.studentId}</Typography>
                                </Stack>
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                  <CreditCard sx={{ fontSize: 16, color: theme.palette.text.secondary }} />
                                  <Typography variant="caption">{fraudCase.cccd}</Typography>
                                </Stack>
                              </Stack>
                            </Box>
                          </Stack>
                        </Grid>

                        {/* Right: Status & Actions */}
                        <Grid size={{ xs: 12, md: 6 }}>
                          <Stack spacing={2} height="100%" justifyContent="space-between">
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Chip
                                label={statusConfig.label}
                                color={statusConfig.color}
                                size="small"
                                sx={
                                  ['warning', 'info', 'success', 'error'].includes(statusConfig.color)
                                    ? { color: theme.palette[statusConfig.color].dark }
                                    : undefined
                                }
                              />
                              <Typography variant="caption" color="text.secondary">
                                Phát hiện: {new Date(fraudCase.detectedAt).toLocaleString('vi-VN')}
                              </Typography>
                            </Stack>

                            {/* Additional Info */}
                            {fraudCase.type === 'DUPLICATE_CCCD' && (
                              <Alert severity="error" sx={{ py: 0.5 }}>
                                <Typography variant="caption">
                                  <strong>{fraudCase.duplicateAccounts.length}</strong> tài khoản trùng lặp,{' '}
                                  <strong>{fraudCase.scholarshipsApplied}</strong> hồ sơ đã nộp
                                </Typography>
                              </Alert>
                            )}
                            {fraudCase.type === 'MULTIPLE_APPLICATIONS' && (
                              <Alert severity="warning" sx={{ py: 0.5 }}>
                                <Typography variant="caption">
                                  Đăng ký <strong>{fraudCase.scholarshipsApplied}</strong> học bổng trong thời gian ngắn
                                </Typography>
                              </Alert>
                            )}
                            {fraudCase.type === 'BLACKLISTED' && (
                              <Alert severity="error" sx={{ py: 0.5 }}>
                                <Typography variant="caption">
                                  Trong danh sách đen từ {new Date(fraudCase.blacklistedDate).toLocaleDateString('vi-VN')}
                                </Typography>
                              </Alert>
                            )}

                            {/* Actions */}
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Tooltip title="Xem chi tiết">
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<Visibility />}
                                  onClick={() => handleViewDetail(fraudCase)}
                                >
                                  Chi tiết
                                </Button>
                              </Tooltip>
                              {fraudCase.status !== 'BLOCKED' && fraudCase.status !== 'RESOLVED' && (
                                <>
                                  <Tooltip title="Chặn người dùng">
                                    <Button
                                      size="small"
                                      variant="contained"
                                      color="error"
                                      startIcon={<Block />}
                                      onClick={() => handleAction(fraudCase, 'block')}
                                    >
                                      Chặn
                                    </Button>
                                  </Tooltip>
                                  {fraudCase.status === 'PENDING' && (
                                    <Tooltip title="Đánh dấu đã giải quyết">
                                      <Button
                                        size="small"
                                        variant="contained"
                                        color="success"
                                        startIcon={<CheckCircle />}
                                        onClick={() => handleAction(fraudCase, 'resolve')}
                                      >
                                        Giải quyết
                                      </Button>
                                    </Tooltip>
                                  )}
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
            <Typography variant="h4" fontWeight={600}>
              Chi tiết ca gian lận
            </Typography>
            <Chip
              label={getStatusConfig(selectedCase?.status).label}
              color={getStatusConfig(selectedCase?.status).color}
              size="small"
              sx={
                ['warning', 'info', 'success', 'error'].includes(getStatusConfig(selectedCase?.status).color)
                  ? { color: theme.palette[getStatusConfig(selectedCase?.status).color].dark }
                  : undefined
              }
            />
          </Stack>
        </DialogTitle>
        <DialogContent>
          {selectedCase && (
            <Stack spacing={3}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Loại gian lận
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {getTypeLabel(selectedCase.type)}
                </Typography>
              </Box>

              <Alert severity={selectedCase.severity === 'critical' || selectedCase.severity === 'high' ? 'error' : 'warning'}>
                {selectedCase.description}
              </Alert>

              <Divider />

              <Grid container spacing={2}>
                <Grid size={6}>
                  <Typography variant="caption" color="text.secondary">
                    Sinh viên
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {selectedCase.studentName}
                  </Typography>
                </Grid>
                <Grid size={6}>
                  <Typography variant="caption" color="text.secondary">
                    MSSV
                  </Typography>
                  <Typography variant="body2">{selectedCase.studentId}</Typography>
                </Grid>
                <Grid size={6}>
                  <Typography variant="caption" color="text.secondary">
                    CCCD
                  </Typography>
                  <Typography variant="body2">{selectedCase.cccd}</Typography>
                </Grid>
                <Grid size={6}>
                  <Typography variant="caption" color="text.secondary">
                    Mức độ nghiêm trọng
                  </Typography>
                  <Chip
                    label={getSeverityConfig(selectedCase.severity).label}
                    color={getSeverityConfig(selectedCase.severity).color}
                    size="small"
                    sx={
                      ['warning', 'info', 'error'].includes(getSeverityConfig(selectedCase.severity).color)
                        ? { color: theme.palette[getSeverityConfig(selectedCase.severity).color].dark }
                        : undefined
                    }
                  />
                </Grid>
              </Grid>

              {selectedCase.type === 'DUPLICATE_CCCD' && selectedCase.duplicateAccounts && (
                <>
                  <Divider />
                  <Box>
                    <Typography variant="body2" fontWeight={600} gutterBottom>
                      Tài khoản trùng lặp ({selectedCase.duplicateAccounts.length})
                    </Typography>
                    <List>
                      {selectedCase.duplicateAccounts.map((acc: any, index: number) => (
                        <ListItem key={index} sx={{ px: 0 }}>
                          <ListItemAvatar>
                            <Avatar>{acc.studentId.slice(-2)}</Avatar>
                          </ListItemAvatar>
                          <ListItemText primary={acc.studentId} secondary={`${acc.email} • ${acc.university}`} />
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
                    <Typography variant="body2" fontWeight={600} gutterBottom>
                      Lịch sử chỉnh sửa
                    </Typography>
                    <List>
                      {selectedCase.editHistory.map((edit: any, index: number) => (
                        <ListItem key={index} sx={{ px: 0 }}>
                          <ListItemText primary={`${edit.field}: ${edit.oldValue} → ${edit.newValue}`} secondary={edit.editedAt} />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                </>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialogOpen(false)}>Đóng</Button>
          {selectedCase?.status !== 'BLOCKED' && selectedCase?.status !== 'RESOLVED' && (
            <>
              <Button
                variant="contained"
                color="error"
                startIcon={<Block />}
                onClick={() => {
                  setDetailDialogOpen(false);
                  handleAction(selectedCase, 'block');
                }}
              >
                Chặn người dùng
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* Action Confirmation Dialog */}
      <Dialog open={actionDialogOpen} onClose={() => setActionDialogOpen(false)}>
        <DialogTitle>{actionType === 'block' ? 'Chặn người dùng' : 'Giải quyết ca gian lận'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Typography variant="body2">
              {actionType === 'block'
                ? `Bạn có chắc chắn muốn chặn người dùng ${selectedCase?.studentName} (${selectedCase?.studentId})? Người dùng sẽ không thể đăng ký bất kỳ học bổng nào.`
                : `Đánh dấu ca gian lận này đã được giải quyết?`}
            </Typography>
            <TextField fullWidth multiline rows={3} label="Ghi chú / Lý do" placeholder="Nhập ghi chú về hành động này..." />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActionDialogOpen(false)}>Hủy</Button>
          <Button onClick={confirmAction} variant="contained" color={actionType === 'block' ? 'error' : 'success'} autoFocus>
            {actionType === 'block' ? 'Chặn' : 'Xác nhận'}
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
};

export default FraudDetection;
