import { useEffect, useMemo, useState } from 'react';
import { parseApiError } from 'shared/api/error';
import { notifyError, notifySuccess } from 'utils/notification';
import {
  useCreateFunctionSkillMapping,
  useDeleteFunctionSkillMapping,
  useFunctionSkillMappings,
  useUpdateFunctionSkillMapping
} from '../index';
import type { AdminFunctionSkillMapping, AdminMasterDataItem, FunctionSkillType } from '../index';

export type FSSortField = 'jobFunction' | 'skill' | 'type' | 'createdAt';
export type SortOrder = 'asc' | 'desc';

const defaultForm: { functionId: string; skillId: string; type: FunctionSkillType } = {
  functionId: '',
  skillId: '',
  type: 'support'
};

interface Params {
  functionOptions: AdminMasterDataItem[];
  skillOptions: AdminMasterDataItem[];
}

export function useFunctionSkillMappingTab({ functionOptions, skillOptions }: Params) {
  const [search, setSearch] = useState('');
  const [functionFilter, setFunctionFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<FunctionSkillType | ''>('');
  const [form, setForm] = useState(defaultForm);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [typeDrafts, setTypeDrafts] = useState<Record<string, FunctionSkillType>>({});
  const [deleteTarget, setDeleteTarget] = useState<AdminFunctionSkillMapping | null>(null);
  const [sortBy, setSortBy] = useState<FSSortField>('jobFunction');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filters = useMemo(
    () => ({
      search: search.trim() || undefined,
      functionId: functionFilter || undefined,
      skillId: skillFilter || undefined,
      type: typeFilter || undefined
    }),
    [search, functionFilter, skillFilter, typeFilter]
  );

  const { data: items = [], isLoading, isError } = useFunctionSkillMappings(filters);
  const createMutation = useCreateFunctionSkillMapping();
  const updateMutation = useUpdateFunctionSkillMapping();
  const deleteMutation = useDeleteFunctionSkillMapping();

  const summary = useMemo(() => {
    const coreCount = items.filter((i) => i.type === 'core').length;
    const linkedFunctionIds = new Set(items.map((i) => i.functionId));
    const linkedSkillIds = new Set(items.map((i) => i.skillId));
    return {
      totalMappings: items.length,
      coreCount,
      supportCount: items.length - coreCount,
      linkedFunctions: linkedFunctionIds.size,
      linkedSkills: linkedSkillIds.size,
      functionCoverage: functionOptions.length > 0 ? Math.round((linkedFunctionIds.size / functionOptions.length) * 100) : 0,
      skillCoverage: skillOptions.length > 0 ? Math.round((linkedSkillIds.size / skillOptions.length) * 100) : 0
    };
  }, [items, functionOptions, skillOptions]);

  const sortedItems = useMemo(() => {
    const getFnLabel = (item: AdminFunctionSkillMapping) =>
      (item.jobFunction?.name || item.jobFunction?.code || item.functionId).toLowerCase();
    const getSkillLabel = (item: AdminFunctionSkillMapping) => (item.skill?.name || item.skill?.code || item.skillId).toLowerCase();

    return [...items].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'jobFunction') cmp = getFnLabel(a).localeCompare(getFnLabel(b));
      else if (sortBy === 'skill') cmp = getSkillLabel(a).localeCompare(getSkillLabel(b));
      else if (sortBy === 'type') cmp = a.type.localeCompare(b.type);
      else cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [items, sortBy, sortOrder]);

  const pagedItems = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedItems.slice(start, start + rowsPerPage);
  }, [sortedItems, page, rowsPerPage]);

  useEffect(() => {
    setPage(0);
  }, [search, functionFilter, skillFilter, typeFilter]);

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(sortedItems.length / rowsPerPage) - 1);
    if (page > maxPage) setPage(maxPage);
  }, [page, rowsPerPage, sortedItems.length]);

  const handleSort = (field: FSSortField) => {
    if (sortBy === field) setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const clearFilters = () => {
    setSearch('');
    setFunctionFilter('');
    setSkillFilter('');
    setTypeFilter('');
  };

  const openAddDialog = () => {
    setForm(defaultForm);
    setAddDialogOpen(true);
  };

  const setTypeDraft = (id: string, type: FunctionSkillType) => setTypeDrafts((prev) => ({ ...prev, [id]: type }));

  const handleCreate = async () => {
    if (!form.functionId || !form.skillId) {
      notifyError('Vị trí công việc và kỹ năng là bắt buộc.');
      return;
    }
    try {
      await createMutation.mutateAsync(form);
      notifySuccess('Đã tạo liên kết vị trí công việc - kỹ năng.');
      setForm(defaultForm);
      setAddDialogOpen(false);
    } catch (error) {
      notifyError(parseApiError(error, 'Không thể tạo liên kết vị trí công việc - kỹ năng.').message);
    }
  };

  const handleUpdateType = async (item: AdminFunctionSkillMapping) => {
    const nextType = typeDrafts[item.id] ?? item.type;
    if (nextType === item.type) {
      notifySuccess('Loại kỹ năng không thay đổi.');
      return;
    }
    try {
      await updateMutation.mutateAsync({ id: item.id, type: nextType });
      notifySuccess('Đã cập nhật liên kết vị trí công việc - kỹ năng.');
    } catch (error) {
      notifyError(parseApiError(error, 'Không thể cập nhật liên kết vị trí công việc - kỹ năng.').message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      notifySuccess('Đã xóa liên kết vị trí công việc - kỹ năng.');
      setDeleteTarget(null);
    } catch (error) {
      notifyError(parseApiError(error, 'Không thể xóa liên kết vị trí công việc - kỹ năng.').message);
    }
  };

  return {
    items,
    isLoading,
    isError,
    search,
    setSearch,
    functionFilter,
    setFunctionFilter,
    skillFilter,
    setSkillFilter,
    typeFilter,
    setTypeFilter,
    clearFilters,
    sortedItems,
    pagedItems,
    sortBy,
    sortOrder,
    handleSort,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    summary,
    typeDrafts,
    setTypeDraft,
    form,
    setForm,
    addDialogOpen,
    setAddDialogOpen,
    openAddDialog,
    handleCreate,
    createMutation,
    handleUpdateType,
    updateMutation,
    deleteTarget,
    setDeleteTarget,
    confirmDelete,
    deleteMutation
  };
}
