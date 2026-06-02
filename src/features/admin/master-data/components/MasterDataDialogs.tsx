import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import ConfirmDialog from 'shared/ui/components/ConfirmDialog';
import DialogHeader from 'shared/ui/components/DialogHeader';
import { getMasterDataStatusLabel } from 'shared/status/masterDataStatus';
import { STATUS_OPTIONS } from '../hooks/useMasterDataCatalog';
import type { useMasterDataCatalog, CatalogResourceMeta } from '../hooks/useMasterDataCatalog';
import type { useIndustryFunctionMappingTab } from '../hooks/useIndustryFunctionMappingTab';
import type { useFunctionSkillMappingTab } from '../hooks/useFunctionSkillMappingTab';
import type { AdminMasterDataItem, FunctionSkillType, MasterDataStatus } from '../index';

const FUNCTION_SKILL_TYPE_OPTIONS: FunctionSkillType[] = ['core', 'support'];

interface Props {
  resourceMeta: CatalogResourceMeta;
  catalog: ReturnType<typeof useMasterDataCatalog>;
  ifMapping: ReturnType<typeof useIndustryFunctionMappingTab>;
  fsMapping: ReturnType<typeof useFunctionSkillMappingTab>;
  industryOptions: AdminMasterDataItem[];
  functionOptions: AdminMasterDataItem[];
  skillOptions: AdminMasterDataItem[];
}

export default function MasterDataDialogs({
  resourceMeta, catalog, ifMapping, fsMapping,
  industryOptions, functionOptions, skillOptions
}: Props) {
  return (
    <>
      {/* Create Master Data */}
      <Dialog open={catalog.createDialogOpen} onClose={() => !catalog.createMutation.isPending && catalog.setCreateDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogHeader title={`Thêm ${resourceMeta.singular}`} onClose={() => catalog.setCreateDialogOpen(false)} />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField label="Mã" value={catalog.createForm.code}
              onChange={(e) => catalog.setCreateForm((p) => ({ ...p, code: e.target.value }))}
              fullWidth autoFocus helperText="Mã định danh duy nhất (ví dụ: TECH, FIN)" />
            <TextField label="Tên" value={catalog.createForm.name}
              onChange={(e) => catalog.setCreateForm((p) => ({ ...p, name: e.target.value }))} fullWidth />
            {resourceMeta.supportsDescription && (
              <TextField label="Mô tả" value={catalog.createForm.description ?? ''}
                onChange={(e) => catalog.setCreateForm((p) => ({ ...p, description: e.target.value }))}
                multiline rows={3} fullWidth />
            )}
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => catalog.setCreateDialogOpen(false)} disabled={catalog.createMutation.isPending}>Hủy</Button>
          <Button variant="contained" onClick={catalog.handleCreate} disabled={catalog.createMutation.isPending}>
            {catalog.createMutation.isPending ? 'Đang tạo...' : `Tạo ${resourceMeta.singular}`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Master Data */}
      <Dialog open={Boolean(catalog.editDialogItem)} onClose={() => !catalog.updateMutation.isPending && catalog.closeEdit()} fullWidth maxWidth="sm">
        <DialogHeader title={`Chỉnh sửa ${resourceMeta.singular}`} onClose={() => !catalog.updateMutation.isPending && catalog.closeEdit()} />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField label="Mã" value={catalog.editForm.code ?? ''}
              onChange={(e) => catalog.setEditForm((p) => ({ ...p, code: e.target.value }))} fullWidth autoFocus />
            <TextField label="Tên" value={catalog.editForm.name ?? ''}
              onChange={(e) => catalog.setEditForm((p) => ({ ...p, name: e.target.value }))} fullWidth />
            {resourceMeta.supportsDescription && (
              <TextField label="Mô tả" value={catalog.editForm.description ?? ''}
                onChange={(e) => catalog.setEditForm((p) => ({ ...p, description: e.target.value }))}
                multiline rows={3} fullWidth />
            )}
            <TextField select label="Trạng thái" value={(catalog.editForm.status as MasterDataStatus) ?? ''}
              onChange={(e) => catalog.setEditForm((p) => ({ ...p, status: e.target.value as MasterDataStatus }))} fullWidth>
              {STATUS_OPTIONS.map((s) => <MenuItem key={s} value={s}>{getMasterDataStatusLabel(s)}</MenuItem>)}
            </TextField>
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={catalog.closeEdit} disabled={catalog.updateMutation.isPending}>Hủy</Button>
          <Button variant="contained" onClick={catalog.saveEdit} disabled={catalog.updateMutation.isPending}>
            {catalog.updateMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Deactivate Confirm */}
      <ConfirmDialog
        open={Boolean(catalog.deactivateTarget)}
        title="Xác nhận ngừng hoạt động"
        description={catalog.deactivateTarget ? (
          <>Ngừng hoạt động <strong>{catalog.deactivateTarget.item.name}</strong>? Trạng thái sẽ chuyển sang NGỪNG HOẠT ĐỘNG.</>
        ) : undefined}
        confirmLabel="Ngừng hoạt động" variant="warning"
        loading={catalog.deactivateMutation.isPending}
        onConfirm={catalog.confirmDeactivate}
        onClose={catalog.closeDeactivateDialog}
      />

      {/* Add Industry-Function Mapping */}
      <Dialog open={ifMapping.addDialogOpen} onClose={() => !ifMapping.createMutation.isPending && ifMapping.setAddDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogHeader title="Thêm liên kết ngành nghề - vị trí công việc" onClose={() => !ifMapping.createMutation.isPending && ifMapping.setAddDialogOpen(false)} />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField select label="Ngành nghề" value={ifMapping.form.industryId}
              onChange={(e) => ifMapping.setForm((p) => ({ ...p, industryId: e.target.value }))} fullWidth>
              <MenuItem value="">Chọn ngành nghề</MenuItem>
              {industryOptions.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  <Stack><Typography variant="body2" fontWeight={600}>{item.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.code}</Typography></Stack>
                </MenuItem>
              ))}
            </TextField>
            <TextField select label="Vị trí công việc" value={ifMapping.form.functionId}
              onChange={(e) => ifMapping.setForm((p) => ({ ...p, functionId: e.target.value }))} fullWidth>
              <MenuItem value="">Chọn vị trí công việc</MenuItem>
              {functionOptions.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  <Stack><Typography variant="body2" fontWeight={600}>{item.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.code}</Typography></Stack>
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => ifMapping.setAddDialogOpen(false)} disabled={ifMapping.createMutation.isPending}>Hủy</Button>
          <Button variant="contained" onClick={ifMapping.handleCreate} disabled={ifMapping.createMutation.isPending}>
            {ifMapping.createMutation.isPending ? 'Đang tạo...' : 'Thêm liên kết'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Industry-Function Confirm */}
      <ConfirmDialog
        open={Boolean(ifMapping.deleteTarget)}
        title="Xóa liên kết ngành nghề — vị trí"
        description={ifMapping.deleteTarget ? (
          <>Xóa liên kết giữa <strong>{ifMapping.deleteTarget.industry?.name ?? ifMapping.deleteTarget.industryId}</strong> và <strong>{ifMapping.deleteTarget.jobFunction?.name ?? ifMapping.deleteTarget.functionId}</strong>? Thao tác không thể hoàn tác.</>
        ) : undefined}
        confirmLabel="Xóa liên kết" variant="danger"
        loading={ifMapping.deleteMutation.isPending}
        onConfirm={ifMapping.confirmDelete}
        onClose={() => ifMapping.setDeleteTarget(null)}
      />

      {/* Add Function-Skill Mapping */}
      <Dialog open={fsMapping.addDialogOpen} onClose={() => !fsMapping.createMutation.isPending && fsMapping.setAddDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogHeader title="Thêm liên kết vị trí công việc - kỹ năng" onClose={() => !fsMapping.createMutation.isPending && fsMapping.setAddDialogOpen(false)} />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField select label="Vị trí công việc" value={fsMapping.form.functionId}
              onChange={(e) => fsMapping.setForm((p) => ({ ...p, functionId: e.target.value }))} fullWidth>
              <MenuItem value="">Chọn vị trí công việc</MenuItem>
              {functionOptions.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  <Stack><Typography variant="body2" fontWeight={600}>{item.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.code}</Typography></Stack>
                </MenuItem>
              ))}
            </TextField>
            <TextField select label="Kỹ năng" value={fsMapping.form.skillId}
              onChange={(e) => fsMapping.setForm((p) => ({ ...p, skillId: e.target.value }))} fullWidth>
              <MenuItem value="">Chọn kỹ năng</MenuItem>
              {skillOptions.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  <Stack><Typography variant="body2" fontWeight={600}>{item.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.code}</Typography></Stack>
                </MenuItem>
              ))}
            </TextField>
            <TextField select label="Loại kỹ năng" value={fsMapping.form.type}
              onChange={(e) => fsMapping.setForm((p) => ({ ...p, type: e.target.value as FunctionSkillType }))}
              fullWidth helperText="Cốt lõi: kỹ năng bắt buộc · Hỗ trợ: kỹ năng bổ trợ">
              {FUNCTION_SKILL_TYPE_OPTIONS.map((type) => (
                <MenuItem key={type} value={type}>{type === 'core' ? 'Cốt lõi' : 'Hỗ trợ'}</MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => fsMapping.setAddDialogOpen(false)} disabled={fsMapping.createMutation.isPending}>Hủy</Button>
          <Button variant="contained" onClick={fsMapping.handleCreate} disabled={fsMapping.createMutation.isPending}>
            {fsMapping.createMutation.isPending ? 'Đang tạo' : 'Thêm liên kết'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Function-Skill Confirm */}
      <ConfirmDialog
        open={Boolean(fsMapping.deleteTarget)}
        title="Xóa liên kết vị trí — kỹ năng"
        description={fsMapping.deleteTarget ? (
          <>Xóa liên kết giữa <strong>{fsMapping.deleteTarget.jobFunction?.name ?? fsMapping.deleteTarget.functionId}</strong> và <strong>{fsMapping.deleteTarget.skill?.name ?? fsMapping.deleteTarget.skillId}</strong>? Thao tác không thể hoàn tác.</>
        ) : undefined}
        confirmLabel="Xóa liên kết" variant="danger"
        loading={fsMapping.deleteMutation.isPending}
        onConfirm={fsMapping.confirmDelete}
        onClose={() => fsMapping.setDeleteTarget(null)}
      />
    </>
  );
}
