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
  TextField,
  InputAdornment,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Divider,
  Card,
  CardContent,
  Alert,
  Tooltip
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useState } from 'react';
import MainCard from 'components/cards/MainCard';
import { Search, Add, Visibility, Block, CheckCircle, Business, EmojiEvents, People, AttachMoney, Email, Phone } from '@mui/icons-material';

interface Partner {
  id: string;
  name: string;
  email: string;
  phone: string;
  companyName: string;
  status: 'active' | 'blocked';
  joinDate: string;
  totalScholarships: number;
  activeScholarships: number;
  totalApplications: number;
  totalBudget: number;
  avatar?: string;
}

export default function PartnerList() {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [blockReason, setBlockReason] = useState('');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newPartner, setNewPartner] = useState({
    name: '',
    email: '',
    phone: '',
    companyName: ''
  });

  // Mock data
  const mockPartners: Partner[] = [
    {
      id: '1',
      name: 'Nguyễn Văn A',
      email: 'sponsor@example.com',
      phone: '0901234567',
      companyName: 'Tập đoàn FPT',
      status: 'active',
      joinDate: '2024-01-15',
      totalScholarships: 12,
      activeScholarships: 5,
      totalApplications: 248,
      totalBudget: 2400000000
    },
    {
      id: '2',
      name: 'Trần Thị B',
      email: 'viettel@company.vn',
      phone: '0912345678',
      companyName: 'Tập đoàn Viettel',
      status: 'active',
      joinDate: '2024-02-20',
      totalScholarships: 8,
      activeScholarships: 3,
      totalApplications: 156,
      totalBudget: 1800000000
    },
    {
      id: '3',
      name: 'Lê Minh C',
      email: 'vingroup@sponsor.vn',
      phone: '0923456789',
      companyName: 'Vingroup',
      status: 'active',
      joinDate: '2024-03-10',
      totalScholarships: 15,
      activeScholarships: 7,
      totalApplications: 320,
      totalBudget: 3500000000
    },
    {
      id: '4',
      name: 'Hoàng Văn D',
      email: 'blocked@partner.vn',
      phone: '0945678901',
      companyName: 'ABC Corporation',
      status: 'blocked',
      joinDate: '2023-11-15',
      totalScholarships: 3,
      activeScholarships: 0,
      totalApplications: 45,
      totalBudget: 500000000
    }
  ];

  const statusConfig = {
    active: { label: 'Hoạt động', color: 'success' as const },
    blocked: { label: 'Bị chặn', color: 'error' as const }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const filteredPartners = mockPartners.filter(
    (partner) =>
      partner.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      partner.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      partner.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleViewDetail = (partner: Partner) => {
    setSelectedPartner(partner);
    setDetailDialogOpen(true);
  };

  const handleBlockClick = (partner: Partner) => {
    setSelectedPartner(partner);
    setBlockReason('');
    setBlockDialogOpen(true);
  };

  const handleConfirmBlock = () => {
    console.log('Block partner:', selectedPartner?.id, 'Reason:', blockReason);
    setBlockDialogOpen(false);
    setSelectedPartner(null);
  };

  const handleUnblock = (partner: Partner) => {
    console.log('Unblock partner:', partner.id);
  };

  const handleAddPartner = () => {
    console.log('Add new partner:', newPartner);
    // TODO: Call API to create partner account
    setAddDialogOpen(false);
    setNewPartner({ name: '', email: '', phone: '', companyName: '' });
  };

  // Statistics
  const stats = {
    total: mockPartners.length,
    active: mockPartners.filter((p) => p.status === 'active').length,
    blocked: mockPartners.filter((p) => p.status === 'blocked').length
  };

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h3" fontWeight={700} gutterBottom sx={{ color: theme.palette.primary.main }}>
            Quản lý Đối tác
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Quản lý tài khoản đối tác tài trợ và nhà tài trợ
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} size="large" onClick={() => setAddDialogOpen(true)}>
          Thêm đối tác mới
        </Button>
      </Stack>

      {/* Info Alert */}
      <Grid size={12} sx={{ mb: 3 }}>
        <Alert severity="info">Quản lý đối tác và nhà tài trợ. Bạn có thể xem thống kê, thêm đối tác mới, hoặc chặn đối tác vi phạm.</Alert>
      </Grid>

      {/* Statistics Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    Tổng đối tác
                  </Typography>
                  <Business color="primary" />
                </Stack>
                <Typography variant="h3" fontWeight={700}>
                  {stats.total}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ bgcolor: theme.palette.success.light }}>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" sx={{ color: theme.palette.success.dark }} fontWeight={600}>
                    Đang hoạt động
                  </Typography>
                  <CheckCircle sx={{ color: theme.palette.success.dark }} />
                </Stack>
                <Typography variant="h3" fontWeight={700} sx={{ color: theme.palette.success.dark }}>
                  {stats.active}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ bgcolor: theme.palette.error.light }}>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" sx={{ color: theme.palette.error.dark }} fontWeight={600}>
                    Bị chặn
                  </Typography>
                  <Block sx={{ color: theme.palette.error.dark }} />
                </Stack>
                <Typography variant="h3" fontWeight={700} sx={{ color: theme.palette.error.dark }}>
                  {stats.blocked}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content */}
      <MainCard>
        {/* Search */}
        <Stack direction="row" spacing={2} mb={3}>
          <TextField
            fullWidth
            placeholder="Tìm kiếm theo tên, công ty, email..."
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
        </Stack>

        {/* Table */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Đối tác</TableCell>
                <TableCell>Công ty</TableCell>
                <TableCell>Liên hệ</TableCell>
                <TableCell align="center">Học bổng</TableCell>
                <TableCell align="center">Hồ sơ</TableCell>
                <TableCell align="right">Ngân sách</TableCell>
                <TableCell align="center">Trạng thái</TableCell>
                <TableCell align="center">Hành động</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPartners.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <Typography variant="body2" color="text.secondary" py={4}>
                      Không tìm thấy đối tác phù hợp
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredPartners.map((partner) => (
                  <TableRow key={partner.id} hover>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar sx={{ bgcolor: 'primary.lighter', color: 'primary.dark' }}>{partner.name.charAt(0)}</Avatar>
                        <Box>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {partner.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Tham gia: {new Date(partner.joinDate).toLocaleDateString('vi-VN')}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Business sx={{ fontSize: 16, color: theme.palette.text.secondary }} />
                        <Typography variant="body2">{partner.companyName}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Stack spacing={0.5}>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <Email sx={{ fontSize: 14, color: theme.palette.text.secondary }} />
                          <Typography variant="caption">{partner.email}</Typography>
                        </Stack>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <Phone sx={{ fontSize: 14, color: theme.palette.text.secondary }} />
                          <Typography variant="caption">{partner.phone}</Typography>
                        </Stack>
                      </Stack>
                    </TableCell>
                    <TableCell align="center">
                      <Stack spacing={0.5} alignItems="center">
                        <Typography variant="h6" fontWeight={600}>
                          {partner.totalScholarships}
                        </Typography>
                        <Chip
                          label={`${partner.activeScholarships} đang mở`}
                          size="small"
                          color={partner.activeScholarships > 0 ? 'success' : 'default'}
                          sx={partner.activeScholarships > 0 ? { color: theme.palette.success.dark } : undefined}
                        />
                      </Stack>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" fontWeight={600}>
                        {partner.totalApplications}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={600} color="primary.main">
                        {formatCurrency(partner.totalBudget)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={statusConfig[partner.status].label}
                        color={statusConfig[partner.status].color}
                        size="small"
                        sx={
                          ['warning', 'success', 'error'].includes(statusConfig[partner.status].color)
                            ? { color: theme.palette[statusConfig[partner.status].color].dark }
                            : undefined
                        }
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center">
                        <Tooltip title="Xem chi tiết">
                          <IconButton size="small" color="info" onClick={() => handleViewDetail(partner)}>
                            <Visibility fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {partner.status === 'active' ? (
                          <Tooltip title="Chặn đối tác">
                            <IconButton size="small" color="error" onClick={() => handleBlockClick(partner)}>
                              <Block fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        ) : (
                          <Tooltip title="Mở chặn">
                            <IconButton size="small" color="success" onClick={() => handleUnblock(partner)}>
                              <CheckCircle fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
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
            <Typography variant="h4" fontWeight={600}>
              Chi tiết đối tác
            </Typography>
            {selectedPartner && (
              <Chip
                label={statusConfig[selectedPartner.status].label}
                color={statusConfig[selectedPartner.status].color}
                sx={
                  ['warning', 'success', 'error'].includes(statusConfig[selectedPartner.status].color)
                    ? { color: theme.palette[statusConfig[selectedPartner.status].color].dark }
                    : undefined
                }
              />
            )}
          </Stack>
        </DialogTitle>
        <DialogContent>
          {selectedPartner && (
            <Grid container spacing={3} sx={{ mt: 0.5 }}>
              {/* Partner Info */}
              <Grid size={12}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.lighter', color: 'primary.dark', fontSize: '1.5rem' }}>
                    {selectedPartner.name.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" fontWeight={600}>
                      {selectedPartner.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedPartner.companyName}
                    </Typography>
                  </Box>
                </Stack>
              </Grid>

              <Grid size={12}>
                <Divider />
              </Grid>

              {/* Contact Info */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Email
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center" mt={0.5}>
                  <Email sx={{ fontSize: 18, color: theme.palette.text.secondary }} />
                  <Typography variant="body2" fontWeight={500}>
                    {selectedPartner.email}
                  </Typography>
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Số điện thoại
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center" mt={0.5}>
                  <Phone sx={{ fontSize: 18, color: theme.palette.text.secondary }} />
                  <Typography variant="body2" fontWeight={500}>
                    {selectedPartner.phone}
                  </Typography>
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Ngày tham gia
                </Typography>
                <Typography variant="body2" fontWeight={500}>
                  {new Date(selectedPartner.joinDate).toLocaleDateString('vi-VN')}
                </Typography>
              </Grid>

              <Grid size={12}>
                <Divider />
              </Grid>

              {/* Statistics */}
              <Grid size={12}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Thống kê hoạt động
                </Typography>
              </Grid>

              <Grid size={{ xs: 6, md: 3 }}>
                <Card sx={{ bgcolor: theme.palette.grey[100] }}>
                  <CardContent>
                    <Stack spacing={0.5} alignItems="center">
                      <EmojiEvents color="primary" />
                      <Typography variant="h5" fontWeight={600}>
                        {selectedPartner.totalScholarships}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" align="center">
                        Tổng học bổng
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 6, md: 3 }}>
                <Card sx={{ bgcolor: theme.palette.success.light }}>
                  <CardContent>
                    <Stack spacing={0.5} alignItems="center">
                      <CheckCircle sx={{ color: theme.palette.success.dark }} />
                      <Typography variant="h5" fontWeight={600} sx={{ color: theme.palette.success.dark }}>
                        {selectedPartner.activeScholarships}
                      </Typography>
                      <Typography variant="caption" sx={{ color: theme.palette.success.dark }} align="center">
                        Đang mở
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 6, md: 3 }}>
                <Card sx={{ bgcolor: theme.palette.grey[100] }}>
                  <CardContent>
                    <Stack spacing={0.5} alignItems="center">
                      <People color="primary" />
                      <Typography variant="h5" fontWeight={600}>
                        {selectedPartner.totalApplications}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" align="center">
                        Hồ sơ nhận được
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 6, md: 3 }}>
                <Card sx={{ bgcolor: theme.palette.grey[100] }}>
                  <CardContent>
                    <Stack spacing={0.5} alignItems="center">
                      <AttachMoney color="primary" />
                      <Typography variant="h6" fontWeight={600} align="center">
                        {formatCurrency(selectedPartner.totalBudget).replace('₫', '')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" align="center">
                        Ngân sách
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialogOpen(false)}>Đóng</Button>
          {selectedPartner?.status === 'active' && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<Block />}
              onClick={() => {
                setDetailDialogOpen(false);
                handleBlockClick(selectedPartner);
              }}
            >
              Chặn đối tác
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Block Dialog */}
      <Dialog open={blockDialogOpen} onClose={() => setBlockDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography variant="h5" fontWeight={600}>
            Chặn đối tác
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Alert severity="warning">
              Bạn đang chặn đối tác <strong>{selectedPartner?.name}</strong> ({selectedPartner?.companyName}). Đối tác sẽ không thể đăng
              nhập và quản lý học bổng.
            </Alert>

            <TextField
              fullWidth
              multiline
              rows={4}
              label="Lý do chặn *"
              placeholder="Nhập lý do chặn đối tác..."
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              helperText="Lý do sẽ được gửi thông báo cho đối tác"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBlockDialogOpen(false)}>Hủy</Button>
          <Button variant="contained" color="error" onClick={handleConfirmBlock} disabled={!blockReason.trim()}>
            Xác nhận chặn
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Partner Dialog */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography variant="h5" fontWeight={600}>
            Thêm đối tác mới
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <Alert severity="info">
              Tạo tài khoản đối tác mới. Thông tin đăng nhập sẽ được gửi qua email. Đối tác sẽ có trạng thái <strong>Hoạt động</strong> ngay
              sau khi tạo.
            </Alert>

            <TextField
              fullWidth
              required
              label="Tên đối tác"
              placeholder="Nguyễn Văn A"
              value={newPartner.name}
              onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value })}
            />

            <TextField
              fullWidth
              required
              type="email"
              label="Email"
              placeholder="partner@example.com"
              value={newPartner.email}
              onChange={(e) => setNewPartner({ ...newPartner, email: e.target.value })}
              helperText="Email để đăng nhập và nhận thông báo"
            />

            <TextField
              fullWidth
              required
              label="Số điện thoại"
              placeholder="0901234567"
              value={newPartner.phone}
              onChange={(e) => setNewPartner({ ...newPartner, phone: e.target.value })}
            />

            <TextField
              fullWidth
              required
              label="Tên công ty/tổ chức"
              placeholder="FPT Software"
              value={newPartner.companyName}
              onChange={(e) => setNewPartner({ ...newPartner, companyName: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Hủy</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleAddPartner}
            disabled={!newPartner.name.trim() || !newPartner.email.trim() || !newPartner.phone.trim() || !newPartner.companyName.trim()}
          >
            Tạo đối tác
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
