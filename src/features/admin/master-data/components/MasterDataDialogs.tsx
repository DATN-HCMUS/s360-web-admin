import { Button, Dialog, DialogActions, DialogContent, Divider, MenuItem, Stack, TextField, Typography } from '@mui/material';
import ConfirmDialog from 'shared/ui/components/ConfirmDialog';
import DialogHeader from 'shared/ui/components/DialogHeader';
import { getFunctionSkillTypeLabel, getMasterDataStatusLabel } from 'shared/status/masterDataStatus';
import { STATUS_OPTIONS } from '../hooks/useMasterDataCatalog';
import type { useMasterDataCatalog, CatalogResourceMeta } from '../hooks/useMasterDataCatalog';
import type { useIndustryFunctionMappingTab } from '../hooks/useIndustryFunctionMappingTab';
import type { useFunctionSkillMappingTab } from '../hooks/useFunctionSkillMappingTab';
import type { AdminMasterDataItem, FunctionSkillType, MasterDataStatus } from '../index';
import { useTranslation } from 'react-i18next';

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
  resourceMeta,
  catalog,
  ifMapping,
  fsMapping,
  industryOptions,
  functionOptions,
  skillOptions
}: Props) {
  const { t } = useTranslation();
  return (
    <>
      {/* Create Master Data */}
      <Dialog
        open={catalog.createDialogOpen}
        onClose={() => !catalog.createMutation.isPending && catalog.setCreateDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogHeader title={t('admin.masterData.addResource', 'Thêm {{resource}}', { resource: resourceMeta.singular })} onClose={() => catalog.setCreateDialogOpen(false)} />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              label={t('masterData.code')}
              value={catalog.createForm.code}
              onChange={(e) => catalog.setCreateForm((p) => ({ ...p, code: e.target.value }))}
              fullWidth
              autoFocus
              helperText={t('admin.masterData.catalog.fieldCodeHelper')}
            />
            <TextField
              label={t('user.name')}
              value={catalog.createForm.name}
              onChange={(e) => catalog.setCreateForm((p) => ({ ...p, name: e.target.value }))}
              fullWidth
            />
            {resourceMeta.supportsDescription && (
              <TextField
                label={t('fields.description')}
                value={catalog.createForm.description ?? ''}
                onChange={(e) => catalog.setCreateForm((p) => ({ ...p, description: e.target.value }))}
                multiline
                rows={3}
                fullWidth
              />
            )}
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => catalog.setCreateDialogOpen(false)} disabled={catalog.createMutation.isPending}>
            {t('common.cancel', 'Hủy')}
          </Button>
          <Button variant="contained" onClick={catalog.handleCreate} disabled={catalog.createMutation.isPending}>
            {catalog.createMutation.isPending ? t('common.creating', 'Đang tạo...') : t('admin.masterData.createBtn', 'Tạo {{resource}}', { resource: resourceMeta.singular })}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Master Data */}
      <Dialog
        open={Boolean(catalog.editDialogItem)}
        onClose={() => !catalog.updateMutation.isPending && catalog.closeEdit()}
        fullWidth
        maxWidth="sm"
      >
        <DialogHeader
          title={t('admin.masterData.editResource', 'Chỉnh sửa {{resource}}', { resource: resourceMeta.singular })}
          onClose={() => !catalog.updateMutation.isPending && catalog.closeEdit()}
        />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              label={t('masterData.code')}
              value={catalog.editForm.code ?? ''}
              onChange={(e) => catalog.setEditForm((p) => ({ ...p, code: e.target.value }))}
              fullWidth
              autoFocus
            />
            <TextField
              label={t('user.name')}
              value={catalog.editForm.name ?? ''}
              onChange={(e) => catalog.setEditForm((p) => ({ ...p, name: e.target.value }))}
              fullWidth
            />
            {resourceMeta.supportsDescription && (
              <TextField
                label={t('fields.description')}
                value={catalog.editForm.description ?? ''}
                onChange={(e) => catalog.setEditForm((p) => ({ ...p, description: e.target.value }))}
                multiline
                rows={3}
                fullWidth
              />
            )}
            <TextField
              select
              label={t('common.status')}
              value={(catalog.editForm.status as MasterDataStatus) ?? ''}
              onChange={(e) => catalog.setEditForm((p) => ({ ...p, status: e.target.value as MasterDataStatus }))}
              fullWidth
            >
              {STATUS_OPTIONS.map((s) => (
                <MenuItem key={s} value={s}>
                  {getMasterDataStatusLabel(s, t)}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={catalog.closeEdit} disabled={catalog.updateMutation.isPending}>
            {t('common.cancel', 'Hủy')}
          </Button>
          <Button variant="contained" onClick={catalog.saveEdit} disabled={catalog.updateMutation.isPending}>
            {catalog.updateMutation.isPending ? t('common.saving', 'Đang lưu...') : t('common.saveChanges', 'Lưu thay đổi')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Deactivate Confirm */}
      <ConfirmDialog
        open={Boolean(catalog.deactivateTarget)}
        title={t('admin.masterData.catalog.deactivateTitle')}
        description={
          catalog.deactivateTarget ? (
            <>
              {t('admin.masterData.deactivateDesc', 'Ngừng hoạt động {{name}}? Trạng thái sẽ chuyển sang NGỪNG HOẠT ĐỘNG.', { name: catalog.deactivateTarget.item.name })}
            </>
          ) : undefined
        }
        confirmLabel={t('fields.inactive')}
        variant="warning"
        loading={catalog.deactivateMutation.isPending}
        onConfirm={catalog.confirmDeactivate}
        onClose={catalog.closeDeactivateDialog}
      />

      {/* Add Industry-Function Mapping */}
      <Dialog
        open={ifMapping.addDialogOpen}
        onClose={() => !ifMapping.createMutation.isPending && ifMapping.setAddDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogHeader
          title={t('admin.masterData.industryFunction.addDialogTitle')}
          onClose={() => !ifMapping.createMutation.isPending && ifMapping.setAddDialogOpen(false)}
        />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              select
              label={t('fields.industry')}
              value={ifMapping.form.industryId}
              onChange={(e) => ifMapping.setForm((p) => ({ ...p, industryId: e.target.value }))}
              fullWidth
            >
              <MenuItem value="">{t('admin.masterData.selectIndustry', 'Chọn ngành nghề')}</MenuItem>
              {industryOptions.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  <Stack>
                    <Typography variant="body2" fontWeight={600}>
                      {item.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.code}
                    </Typography>
                  </Stack>
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label={t('fields.jobFunction')}
              value={ifMapping.form.functionId}
              onChange={(e) => ifMapping.setForm((p) => ({ ...p, functionId: e.target.value }))}
              fullWidth
            >
              <MenuItem value="">{t('admin.masterData.selectRole', 'Chọn vị trí công việc')}</MenuItem>
              {functionOptions.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  <Stack>
                    <Typography variant="body2" fontWeight={600}>
                      {item.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.code}
                    </Typography>
                  </Stack>
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => ifMapping.setAddDialogOpen(false)} disabled={ifMapping.createMutation.isPending}>
            {t('common.cancel', 'Hủy')}
          </Button>
          <Button variant="contained" onClick={ifMapping.handleCreate} disabled={ifMapping.createMutation.isPending}>
            {ifMapping.createMutation.isPending ? t('common.creating', 'Đang tạo...') : t('admin.masterData.addLink', 'Thêm liên kết')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Industry-Function Confirm */}
      <ConfirmDialog
        open={Boolean(ifMapping.deleteTarget)}
        title={t('admin.masterData.industryFunction.deleteTitle')}
        description={
          ifMapping.deleteTarget ? (
            <>
              {t('admin.masterData.ifDeleteDesc', 'Xóa liên kết giữa {{industry}} và {{role}}? Thao tác không thể hoàn tác.', {
                industry: ifMapping.deleteTarget.industry?.name ?? ifMapping.deleteTarget.industryId,
                role: ifMapping.deleteTarget.jobFunction?.name ?? ifMapping.deleteTarget.functionId
              })}
            </>
          ) : undefined
        }
        confirmLabel={t('admin.masterData.functionSkill.tooltipDelete')}
        variant="danger"
        loading={ifMapping.deleteMutation.isPending}
        onConfirm={ifMapping.confirmDelete}
        onClose={() => ifMapping.setDeleteTarget(null)}
      />

      {/* Add Function-Skill Mapping */}
      <Dialog
        open={fsMapping.addDialogOpen}
        onClose={() => !fsMapping.createMutation.isPending && fsMapping.setAddDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogHeader
          title={t('admin.masterData.functionSkill.addDialogTitle')}
          onClose={() => !fsMapping.createMutation.isPending && fsMapping.setAddDialogOpen(false)}
        />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              select
              label={t('fields.jobFunction')}
              value={fsMapping.form.functionId}
              onChange={(e) => fsMapping.setForm((p) => ({ ...p, functionId: e.target.value }))}
              fullWidth
            >
              <MenuItem value="">{t('admin.masterData.selectRole', 'Chọn vị trí công việc')}</MenuItem>
              {functionOptions.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  <Stack>
                    <Typography variant="body2" fontWeight={600}>
                      {item.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.code}
                    </Typography>
                  </Stack>
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label={t('admin.skills.title')}
              value={fsMapping.form.skillId}
              onChange={(e) => fsMapping.setForm((p) => ({ ...p, skillId: e.target.value }))}
              fullWidth
            >
              <MenuItem value="">{t('admin.masterData.selectSkill', 'Chọn kỹ năng')}</MenuItem>
              {skillOptions.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  <Stack>
                    <Typography variant="body2" fontWeight={600}>
                      {item.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.code}
                    </Typography>
                  </Stack>
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label={t('fields.skillType')}
              value={fsMapping.form.type}
              onChange={(e) => fsMapping.setForm((p) => ({ ...p, type: e.target.value as FunctionSkillType }))}
              fullWidth
              helperText={t('masterData.skillTypeHelper')}
            >
              {FUNCTION_SKILL_TYPE_OPTIONS.map((type) => (
                <MenuItem key={type} value={type}>
                  {getFunctionSkillTypeLabel(type, t)}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => fsMapping.setAddDialogOpen(false)} disabled={fsMapping.createMutation.isPending}>
            {t('common.cancel', 'Hủy')}
          </Button>
          <Button variant="contained" onClick={fsMapping.handleCreate} disabled={fsMapping.createMutation.isPending}>
            {fsMapping.createMutation.isPending ? t('common.creating', 'Đang tạo...') : t('admin.masterData.addLink', 'Thêm liên kết')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Function-Skill Confirm */}
      <ConfirmDialog
        open={Boolean(fsMapping.deleteTarget)}
        title={t('admin.masterData.functionSkill.deleteTitle')}
        description={
          fsMapping.deleteTarget ? (
            <>
              {t('admin.masterData.fsDeleteDesc', 'Xóa liên kết giữa {{role}} và {{skill}}? Thao tác không thể hoàn tác.', {
                role: fsMapping.deleteTarget.jobFunction?.name ?? fsMapping.deleteTarget.functionId,
                skill: fsMapping.deleteTarget.skill?.name ?? fsMapping.deleteTarget.skillId
              })}
            </>
          ) : undefined
        }
        confirmLabel={t('admin.masterData.functionSkill.tooltipDelete')}
        variant="danger"
        loading={fsMapping.deleteMutation.isPending}
        onConfirm={fsMapping.confirmDelete}
        onClose={() => fsMapping.setDeleteTarget(null)}
      />
    </>
  );
}
