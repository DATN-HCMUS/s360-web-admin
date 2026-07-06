import { useState } from 'react';
import {
  Autocomplete,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Add, Business } from '@mui/icons-material';
import { adminClubApi } from '../api/adminClubApi';
import type { Organization } from '../model/types';

interface Props {
  value: string;
  orgName: string;
  orgs: Organization[];
  loadingOrgs: boolean;
  onChange: (id: string, name: string) => void;
  error?: string;
}

export function OrgPickerInline({ value, orgName, orgs, loadingOrgs, onChange, error }: Props) {
  const [createOpen, setCreateOpen] = useState(false);
  const [newOrg, setNewOrg] = useState<Partial<Organization>>({ name: '' });
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    if (!newOrg.name?.trim()) return;
    setCreating(true);
    try {
      const created = await adminClubApi.createOrganization(newOrg);
      onChange(created.id, created.name);
      setCreateOpen(false);
      setNewOrg({ name: '' });
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <Stack spacing={1.5}>
        <Autocomplete
          options={orgs}
          loading={loadingOrgs}
          getOptionLabel={(o) => o.name}
          value={orgs.find((o) => o.id === value) ?? null}
          onChange={(_, selected) => onChange(selected?.id ?? '', selected?.name ?? '')}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Chọn tổ chức / đơn vị"
              required
              error={!!error}
              helperText={error}
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {loadingOrgs && <CircularProgress size={16} />}
                    {params.InputProps.endAdornment}
                  </>
                )
              }}
            />
          )}
          noOptionsText="Không tìm thấy. Tạo tổ chức mới bên dưới."
        />
        {value && (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ px: 1.5, py: 1, borderRadius: 2, bgcolor: 'success.50', border: '1px solid', borderColor: 'success.200' }}
          >
            <Business fontSize="small" color="success" />
            <Typography variant="body2" fontWeight={600} color="success.dark">
              {orgName}
            </Typography>
          </Stack>
        )}
        <Button size="small" startIcon={<Add />} variant="outlined" onClick={() => setCreateOpen(true)} sx={{ alignSelf: 'flex-start' }}>
          Tạo tổ chức mới
        </Button>
      </Stack>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Tạo tổ chức tùy chỉnh</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Tên tổ chức"
              required
              value={newOrg.name ?? ''}
              onChange={(e) => setNewOrg((p) => ({ ...p, name: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Mô tả"
              value={newOrg.description ?? ''}
              onChange={(e) => setNewOrg((p) => ({ ...p, description: e.target.value }))}
              multiline
              rows={2}
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Email liên hệ"
                type="email"
                value={newOrg.contactEmail ?? ''}
                onChange={(e) => setNewOrg((p) => ({ ...p, contactEmail: e.target.value }))}
                fullWidth
              />
              <TextField
                label="Số điện thoại"
                value={newOrg.contactPhone ?? ''}
                onChange={(e) => setNewOrg((p) => ({ ...p, contactPhone: e.target.value }))}
                fullWidth
              />
            </Stack>
            <TextField
              label="Website"
              type="url"
              value={newOrg.websiteUrl ?? ''}
              onChange={(e) => setNewOrg((p) => ({ ...p, websiteUrl: e.target.value }))}
              fullWidth
              placeholder="https://..."
            />
            <TextField
              label="Địa chỉ"
              value={newOrg.address ?? ''}
              onChange={(e) => setNewOrg((p) => ({ ...p, address: e.target.value }))}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Huỷ</Button>
          <Button variant="contained" onClick={handleCreate} disabled={!newOrg.name?.trim() || creating}>
            {creating ? <CircularProgress size={18} /> : 'Tạo tổ chức'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
