import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography
} from '@mui/material';
import { Save } from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useManagedClubs, useClubSettings, useUpdateClubSettings } from '../index';
import type { ClubPrivacyMode, WhoCanJoin, UpdateClubSettingsInput } from '../model/types';

const PRIVACY_OPTIONS: Array<{ value: ClubPrivacyMode; label: string; description: string }> = [
  { value: 'public', label: 'Công khai', description: 'Ai cũng có thể tìm thấy và tham gia CLB.' },
  { value: 'private', label: 'Riêng tư', description: 'CLB hiển thị nhưng phải được duyệt mới vào được.' },
  { value: 'invite_only', label: 'Chỉ mời', description: 'Chỉ thành viên được mời mới có thể tham gia.' }
];

const WHO_CAN_JOIN_OPTIONS: Array<{ value: WhoCanJoin; label: string; description: string }> = [
  { value: 'anyone', label: 'Tất cả mọi người', description: 'Không giới hạn đối tượng tham gia.' },
  { value: 'students_only', label: 'Chỉ sinh viên', description: 'Yêu cầu email trường đại học đã xác thực.' }
];

export default function ClubSettingsPage({ clubId: clubIdProp }: { clubId?: string } = {}) {
  const { clubId: clubIdParam } = useParams<{ clubId?: string }>();
  const { data: clubs = [] } = useManagedClubs();
  const activeClubId = clubIdProp || clubIdParam || clubs[0]?.id || '';

  const { data: settings, isLoading, isError } = useClubSettings(activeClubId);
  const updateMutation = useUpdateClubSettings(activeClubId);

  const [form, setForm] = useState<UpdateClubSettingsInput>({});
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm({
        privacyMode: settings.privacyMode,
        requireAdminApproval: settings.requireAdminApproval,
        whoCanJoin: settings.whoCanJoin,
        applicationFormEnabled: settings.applicationFormEnabled,
        allowMemberPosts: settings.allowMemberPosts,
        allowMemberEvents: settings.allowMemberEvents,
        maxMembers: settings.maxMembers
      });
      setIsDirty(false);
    }
  }, [settings]);

  const updateField = <K extends keyof UpdateClubSettingsInput>(key: K, value: UpdateClubSettingsInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const handleSave = async () => {
    try {
      await updateMutation.mutateAsync({ clubId: activeClubId, input: form });
      notifySuccess('Cài đặt CLB đã được lưu.');
      setIsDirty(false);
    } catch (error) {
      notifyError(parseApiError(error, 'Lưu cài đặt thất bại.').message);
    }
  };

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={700}>
            Cài đặt CLB
          </Typography>
          <Typography color="text.secondary">Quản lý quyền riêng tư, điều kiện gia nhập và quyền thành viên.</Typography>
        </Box>
        <Button variant="contained" startIcon={<Save />} onClick={handleSave} disabled={!isDirty || updateMutation.isPending}>
          {updateMutation.isPending ? 'Đang lưu...' : 'Lưu cài đặt'}
        </Button>
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}
      {isError && <Alert severity="error">Không thể tải cài đặt CLB.</Alert>}

      {!isLoading && settings && (
        <Stack spacing={2.5}>
          {/* Privacy */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Quyền riêng tư
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Kiểm soát ai có thể thấy và tham gia CLB.
              </Typography>
              <FormControl fullWidth>
                <InputLabel>Chế độ hiển thị</InputLabel>
                <Select
                  label="Chế độ hiển thị"
                  value={form.privacyMode ?? settings.privacyMode}
                  onChange={(e) => updateField('privacyMode', e.target.value as ClubPrivacyMode)}
                >
                  {PRIVACY_OPTIONS.map((o) => (
                    <MenuItem key={o.value} value={o.value}>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {o.label}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {o.description}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </CardContent>
          </Card>

          {/* Membership rules */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Điều kiện gia nhập
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Quy định đối tượng và quy trình xét duyệt thành viên.
              </Typography>
              <Stack spacing={2.5}>
                <FormControl fullWidth>
                  <InputLabel>Ai được tham gia</InputLabel>
                  <Select
                    label="Ai được tham gia"
                    value={form.whoCanJoin ?? settings.whoCanJoin}
                    onChange={(e) => updateField('whoCanJoin', e.target.value as WhoCanJoin)}
                  >
                    {WHO_CAN_JOIN_OPTIONS.map((o) => (
                      <MenuItem key={o.value} value={o.value}>
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {o.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {o.description}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControlLabel
                  control={
                    <Switch
                      checked={form.requireAdminApproval ?? settings.requireAdminApproval}
                      onChange={(e) => updateField('requireAdminApproval', e.target.checked)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        Yêu cầu admin duyệt
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Mỗi đơn xin gia nhập cần admin xét duyệt thủ công.
                      </Typography>
                    </Box>
                  }
                />

                <FormControlLabel
                  control={
                    <Switch
                      checked={form.applicationFormEnabled ?? settings.applicationFormEnabled}
                      onChange={(e) => updateField('applicationFormEnabled', e.target.checked)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        Bật form đơn đăng ký
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Người xin vào CLB phải trả lời các câu hỏi trong form đơn.
                      </Typography>
                    </Box>
                  }
                />
              </Stack>
            </CardContent>
          </Card>

          {/* Member permissions */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Quyền thành viên
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Kiểm soát những gì thành viên thường có thể làm.
              </Typography>
              <Stack spacing={2}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={form.allowMemberPosts ?? settings.allowMemberPosts}
                      onChange={(e) => updateField('allowMemberPosts', e.target.checked)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        Cho phép thành viên đăng bài
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Bài viết của thành viên sẽ qua vòng kiểm duyệt trước khi đăng.
                      </Typography>
                    </Box>
                  }
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={form.allowMemberEvents ?? settings.allowMemberEvents}
                      onChange={(e) => updateField('allowMemberEvents', e.target.checked)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        Cho phép thành viên tạo sự kiện
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Sự kiện do thành viên đề xuất cần admin xét duyệt.
                      </Typography>
                    </Box>
                  }
                />
              </Stack>
            </CardContent>
          </Card>

          {/* Cap */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Giới hạn thành viên
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Đặt số lượng thành viên tối đa. Để trống = không giới hạn.
              </Typography>
              <TextField
                label="Số thành viên tối đa"
                type="number"
                value={form.maxMembers ?? ''}
                onChange={(e) => updateField('maxMembers', e.target.value === '' ? null : Number(e.target.value))}
                inputProps={{ min: 1 }}
                sx={{ maxWidth: 240 }}
                helperText="Để trống = không giới hạn"
              />
            </CardContent>
          </Card>
        </Stack>
      )}
    </Stack>
  );
}
