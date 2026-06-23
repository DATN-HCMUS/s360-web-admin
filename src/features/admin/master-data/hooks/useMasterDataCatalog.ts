import { useMemo, useState } from 'react';
import { notifyError, notifySuccess } from 'utils/notification';
import { useCreateJobIndustry, useDeactivateJobIndustry, useJobIndustries, useUpdateJobIndustry } from '../index';
import type { AdminCreateMasterDataInput, AdminMasterDataItem, MasterDataResource, MasterDataStatus } from '../index';

export const STATUS_OPTIONS: MasterDataStatus[] = ['active', 'inactive', 'deprecated'];

const defaultCreateForm: AdminCreateMasterDataInput = { code: '', name: '', description: '' };

export interface CatalogResourceMeta {
  resource: MasterDataResource;
  label: string;
  singular: string;
  plural: string;
  supportsDescription: boolean;
}

export function useMasterDataCatalog(activeResource: MasterDataResource, resourceMeta: CatalogResourceMeta) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<MasterDataStatus | ''>('');
  const [createForm, setCreateForm] = useState<AdminCreateMasterDataInput>(defaultCreateForm);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogItem, setEditDialogItem] = useState<AdminMasterDataItem | null>(null);
  const [editForm, setEditForm] = useState<Partial<AdminMasterDataItem>>({});
  const [deactivateTarget, setDeactivateTarget] = useState<{
    item: AdminMasterDataItem;
    singular: string;
  } | null>(null);

  const filters = useMemo(() => ({ search: search.trim() || undefined, status: statusFilter || undefined }), [search, statusFilter]);

  const { data: items = [], isLoading, isError } = useJobIndustries(filters, activeResource);
  const createMutation = useCreateJobIndustry(activeResource);
  const updateMutation = useUpdateJobIndustry(activeResource);
  const deactivateMutation = useDeactivateJobIndustry(activeResource);

  const summary = useMemo(() => {
    const s = { total: items.length, active: 0, inactive: 0, deprecated: 0 };
    items.forEach((item) => {
      if (item.status === 'active') s.active += 1;
      else if (item.status === 'inactive') s.inactive += 1;
      else if (item.status === 'deprecated') s.deprecated += 1;
    });
    return { ...s, activeRate: s.total > 0 ? Math.round((s.active / s.total) * 100) : 0 };
  }, [items]);

  const openCreateDialog = () => {
    setCreateForm(defaultCreateForm);
    setCreateDialogOpen(true);
  };

  const handleCreate = async () => {
    if (!createForm.code.trim() || !createForm.name.trim()) {
      notifyError('Mã và tên là bắt buộc.');
      return;
    }
    try {
      await createMutation.mutateAsync({
        code: createForm.code,
        name: createForm.name,
        description: resourceMeta.supportsDescription ? createForm.description?.trim() || undefined : undefined
      });
      notifySuccess(`Đã tạo ${resourceMeta.singular}.`);
      setCreateForm(defaultCreateForm);
      setCreateDialogOpen(false);
    } catch {
      notifyError(`Không thể tạo ${resourceMeta.singular}.`);
    }
  };

  const openEdit = (item: AdminMasterDataItem) => {
    setEditDialogItem(item);
    setEditForm({ code: item.code, name: item.name, description: item.description ?? '', status: item.status });
  };

  const closeEdit = () => {
    setEditDialogItem(null);
    setEditForm({});
  };

  const saveEdit = async () => {
    if (!editDialogItem) return;
    if (!editForm.code?.toString().trim() || !editForm.name?.toString().trim()) {
      notifyError('Mã và tên là bắt buộc.');
      return;
    }
    try {
      await updateMutation.mutateAsync({
        id: editDialogItem.id,
        code: editForm.code.toString(),
        name: editForm.name.toString(),
        description: resourceMeta.supportsDescription ? editForm.description?.toString() : undefined,
        status: editForm.status as MasterDataStatus | undefined
      });
      notifySuccess(`Đã cập nhật ${resourceMeta.singular}.`);
      closeEdit();
    } catch {
      notifyError(`Không thể cập nhật ${resourceMeta.singular}.`);
    }
  };

  const requestDeactivate = (item: AdminMasterDataItem) => {
    if (item.status === 'inactive') {
      notifySuccess(`${resourceMeta.singular} đã ở trạng thái ngừng hoạt động.`);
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
      notifySuccess(`Đã ngừng hoạt động ${deactivateTarget.singular}.`);
      setDeactivateTarget(null);
    } catch {
      notifyError(`Không thể ngừng hoạt động ${deactivateTarget.singular}.`);
    }
  };

  return {
    items,
    isLoading,
    isError,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    summary,
    createForm,
    setCreateForm,
    createDialogOpen,
    setCreateDialogOpen,
    openCreateDialog,
    handleCreate,
    createMutation,
    editDialogItem,
    editForm,
    setEditForm,
    openEdit,
    closeEdit,
    saveEdit,
    updateMutation,
    deactivateTarget,
    requestDeactivate,
    closeDeactivateDialog,
    confirmDeactivate,
    deactivateMutation
  };
}
