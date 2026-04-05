import { type SyntheticEvent, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  MenuItem,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography
} from '@mui/material';
import { notifyError, notifySuccess } from 'utils/notification';
import {
  useCreateJobIndustry,
  useDeactivateJobIndustry,
  useJobIndustries,
  useUpdateJobIndustry
} from '../index';
import type {
  AdminCreateMasterDataInput,
  AdminMasterDataItem,
  MasterDataResource,
  MasterDataStatus
} from '../index';

const STATUS_OPTIONS: MasterDataStatus[] = ['active', 'inactive', 'deprecated'];

const RESOURCE_OPTIONS: Array<{
  resource: MasterDataResource;
  label: string;
  singular: string;
  plural: string;
  supportsDescription: boolean;
}> = [
  {
    resource: 'job-industries',
    label: 'Job Industries',
    singular: 'Job industry',
    plural: 'Job industries',
    supportsDescription: true
  },
  {
    resource: 'job-functions',
    label: 'Job Functions',
    singular: 'Job function',
    plural: 'Job functions',
    supportsDescription: true
  },
  {
    resource: 'job-experience-levels',
    label: 'Job Experience Levels',
    singular: 'Job experience level',
    plural: 'Job experience levels',
    supportsDescription: false
  },
  {
    resource: 'skills',
    label: 'Skills',
    singular: 'Skill',
    plural: 'Skills',
    supportsDescription: true
  }
];

const formatStatus = (value: MasterDataStatus) =>
  value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const statusColor = (value: MasterDataStatus) => {
  if (value === 'active') return 'success';
  if (value === 'inactive') return 'warning';
  return 'default';
};

const defaultCreateForm: AdminCreateMasterDataInput = {
  code: '',
  name: '',
  description: ''
};

export default function AdminJobIndustriesPage() {
  const [activeResource, setActiveResource] = useState<MasterDataResource>('job-industries');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<MasterDataStatus | ''>('');
  const [createForm, setCreateForm] = useState<AdminCreateMasterDataInput>(defaultCreateForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<AdminMasterDataItem>>({});
  const [deactivateTarget, setDeactivateTarget] = useState<{
    item: AdminMasterDataItem;
    singular: string;
  } | null>(null);

  const resourceMeta = useMemo(
    () => RESOURCE_OPTIONS.find((item) => item.resource === activeResource) ?? RESOURCE_OPTIONS[0],
    [activeResource]
  );

  const filters = useMemo(
    () => ({
      search: search.trim() || undefined,
      status: statusFilter || undefined
    }),
    [search, statusFilter]
  );

  const { data: items = [], isLoading, isError } = useJobIndustries(filters, activeResource);
  const createMutation = useCreateJobIndustry(activeResource);
  const updateMutation = useUpdateJobIndustry(activeResource);
  const deactivateMutation = useDeactivateJobIndustry(activeResource);

  const handleTabChange = (_: SyntheticEvent, value: MasterDataResource) => {
    setActiveResource(value);
    setEditingId(null);
    setEditForm({});
    setDeactivateTarget(null);
  };

  const handleCreate = async () => {
    if (!createForm.code.trim() || !createForm.name.trim()) {
      notifyError('Code and name are required.');
      return;
    }

    try {
      await createMutation.mutateAsync({
        code: createForm.code,
        name: createForm.name,
        description: resourceMeta.supportsDescription ? createForm.description?.trim() || undefined : undefined
      });
      notifySuccess(`${resourceMeta.singular} created.`);
      setCreateForm(defaultCreateForm);
    } catch {
      notifyError(`Failed to create ${resourceMeta.singular.toLowerCase()}.`);
    }
  };

  const startEdit = (item: AdminMasterDataItem) => {
    setEditingId(item.id);
    setEditForm({
      code: item.code,
      name: item.name,
      description: item.description ?? '',
      status: item.status
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async (item: AdminMasterDataItem) => {
    if (!editForm.code?.toString().trim() || !editForm.name?.toString().trim()) {
      notifyError('Code and name are required.');
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: item.id,
        code: editForm.code?.toString(),
        name: editForm.name?.toString(),
        description: resourceMeta.supportsDescription ? editForm.description?.toString() : undefined,
        status: editForm.status as MasterDataStatus | undefined
      });
      notifySuccess(`${resourceMeta.singular} updated.`);
      cancelEdit();
    } catch {
      notifyError(`Failed to update ${resourceMeta.singular.toLowerCase()}.`);
    }
  };

  const requestDeactivate = (item: AdminMasterDataItem) => {
    if (item.status === 'inactive') {
      notifySuccess(`${resourceMeta.singular} is already inactive.`);
      return;
    }

    setDeactivateTarget({ item, singular: resourceMeta.singular });
  };

  const closeDeactivateDialog = () => {
    if (deactivateMutation.isPending) return;
    setDeactivateTarget(null);
  };

  const confirmDeactivate = async () => {
    if (!deactivateTarget) return;

    try {
      await deactivateMutation.mutateAsync(deactivateTarget.item.id);
      notifySuccess(`${deactivateTarget.singular} deactivated.`);
      setDeactivateTarget(null);
    } catch {
      notifyError(`Failed to deactivate ${deactivateTarget.singular.toLowerCase()}.`);
    }
  };

  return (
    <Stack spacing={3}>
      <Stack>
        <Typography variant="h3" fontWeight={700}>
          Master Data Management
        </Typography>
        <Typography color="text.secondary">
          Manage shared catalogs with ACTIVE / INACTIVE / DEPRECATED workflow.
        </Typography>
      </Stack>

      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <Tabs
          value={activeResource}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ px: 1 }}
        >
          {RESOURCE_OPTIONS.map((option) => (
            <Tab key={option.resource} value={option.resource} label={option.label} />
          ))}
        </Tabs>
      </Card>

      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h5" fontWeight={700}>
            Create {resourceMeta.singular}
          </Typography>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
            <TextField
              label="Code"
              value={createForm.code}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, code: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Name"
              value={createForm.name}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, name: e.target.value }))}
              fullWidth
            />
          </Stack>
          {resourceMeta.supportsDescription && (
            <TextField
              label="Description"
              value={createForm.description ?? ''}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, description: e.target.value }))}
              multiline
              rows={2}
              fullWidth
            />
          )}
          <Box>
            <Button variant="contained" onClick={handleCreate} disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create'}
            </Button>
          </Box>
        </Stack>
      </Card>

      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h5" fontWeight={700}>
            {resourceMeta.plural} List
          </Typography>

          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
            <TextField
              label="Search code or name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              fullWidth
            />
            <TextField
              select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as MasterDataStatus | '')}
              sx={{ minWidth: 220 }}
            >
              <MenuItem value="">All</MenuItem>
              {STATUS_OPTIONS.map((item) => (
                <MenuItem key={item} value={item}>
                  {formatStatus(item)}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <Divider />

          {isLoading && (
            <Stack alignItems="center" sx={{ py: 4 }}>
              <CircularProgress />
            </Stack>
          )}

          {isError && <Alert severity="error">Failed to load {resourceMeta.plural.toLowerCase()}.</Alert>}

          {!isLoading && items.length === 0 && (
            <Alert severity="info">No {resourceMeta.plural.toLowerCase()} found with current filters.</Alert>
          )}

          {!isLoading && items.length > 0 && (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Code</TableCell>
                  <TableCell>Name</TableCell>
                  {resourceMeta.supportsDescription && <TableCell>Description</TableCell>}
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item) => {
                  const isEditing = editingId === item.id;

                  return (
                    <TableRow key={item.id} hover>
                      <TableCell sx={{ minWidth: 160 }}>
                        {isEditing ? (
                          <TextField
                            value={editForm.code ?? ''}
                            onChange={(e) => setEditForm((prev) => ({ ...prev, code: e.target.value }))}
                            size="small"
                            fullWidth
                          />
                        ) : (
                          <Typography fontWeight={600}>{item.code}</Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ minWidth: 220 }}>
                        {isEditing ? (
                          <TextField
                            value={editForm.name ?? ''}
                            onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                            size="small"
                            fullWidth
                          />
                        ) : (
                          item.name
                        )}
                      </TableCell>
                      {resourceMeta.supportsDescription && (
                        <TableCell sx={{ minWidth: 260 }}>
                          {isEditing ? (
                            <TextField
                              value={editForm.description ?? ''}
                              onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
                              size="small"
                              fullWidth
                            />
                          ) : (
                            item.description || '-'
                          )}
                        </TableCell>
                      )}
                      <TableCell>
                        {isEditing ? (
                          <TextField
                            select
                            value={(editForm.status as MasterDataStatus) ?? item.status}
                            onChange={(e) => setEditForm((prev) => ({ ...prev, status: e.target.value as MasterDataStatus }))}
                            size="small"
                            sx={{ minWidth: 160 }}
                          >
                            {STATUS_OPTIONS.map((item) => (
                              <MenuItem key={item} value={item}>
                                {formatStatus(item)}
                              </MenuItem>
                            ))}
                          </TextField>
                        ) : (
                          <Chip size="small" label={formatStatus(item.status)} color={statusColor(item.status)} />
                        )}
                      </TableCell>
                      <TableCell align="right" sx={{ minWidth: 260 }}>
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          {isEditing ? (
                            <>
                              <Button size="small" variant="contained" onClick={() => saveEdit(item)} disabled={updateMutation.isPending}>
                                Save
                              </Button>
                              <Button size="small" variant="outlined" onClick={cancelEdit}>
                                Cancel
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button size="small" variant="outlined" onClick={() => startEdit(item)}>
                                Edit
                              </Button>
                              <Button
                                size="small"
                                color="warning"
                                variant="outlined"
                                onClick={() => requestDeactivate(item)}
                                disabled={deactivateMutation.isPending}
                              >
                                Deactivate
                              </Button>
                            </>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </Stack>
      </Card>

      <Dialog
        open={Boolean(deactivateTarget)}
        onClose={closeDeactivateDialog}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Confirm Deactivation</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {deactivateTarget
              ? `Deactivate ${deactivateTarget.item.name}? This will set its status to INACTIVE.`
              : ''}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeactivateDialog} disabled={deactivateMutation.isPending}>
            Cancel
          </Button>
          <Button
            color="warning"
            variant="contained"
            onClick={confirmDeactivate}
            disabled={deactivateMutation.isPending}
          >
            {deactivateMutation.isPending ? 'Deactivating...' : 'Deactivate'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
