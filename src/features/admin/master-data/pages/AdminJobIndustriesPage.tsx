import { type SyntheticEvent, useEffect, useMemo, useState } from 'react';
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
  LinearProgress,
  MenuItem,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Tabs,
  TextField,
  Typography
} from '@mui/material';
import { parseApiError } from 'shared/api/error';
import { notifyError, notifySuccess } from 'utils/notification';
import {
  useCreateFunctionSkillMapping,
  useCreateIndustryFunctionMapping,
  useCreateJobIndustry,
  useDeleteFunctionSkillMapping,
  useDeleteIndustryFunctionMapping,
  useFunctionSkillMappings,
  useIndustryFunctionMappings,
  useDeactivateJobIndustry,
  useJobIndustries,
  useUpdateFunctionSkillMapping,
  useUpdateJobIndustry
} from '../index';
import type {
  AdminCreateMasterDataInput,
  AdminFunctionSkillMapping,
  AdminIndustryFunctionMapping,
  FunctionSkillType,
  AdminMasterDataItem,
  MasterDataResource,
  MasterDataStatus
} from '../index';

type MasterDataTab = MasterDataResource | 'taxonomy-studio' | 'industry-functions' | 'function-skills';

const STATUS_OPTIONS: MasterDataStatus[] = ['active', 'inactive', 'deprecated'];
const FUNCTION_SKILL_TYPE_OPTIONS: FunctionSkillType[] = ['core', 'support'];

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

const MAPPING_TAB_OPTIONS: Array<{ key: Exclude<MasterDataTab, MasterDataResource>; label: string }> = [
  { key: 'taxonomy-studio', label: 'Taxonomy Studio' }
];

const formatStatus = (value: MasterDataStatus) =>
  value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const statusColor = (value: MasterDataStatus) => {
  if (value === 'active') return 'success';
  if (value === 'inactive') return 'warning';
  return 'default';
};

const formatFunctionSkillType = (value: FunctionSkillType) =>
  value.charAt(0).toUpperCase() + value.slice(1);

const formatDateTime = (value: string) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('vi-VN');
};

const UI_RADIUS = {
  panel: 4,
  tile: 3,
  control: 2,
  pill: 999
} as const;

type SummaryCardProps = {
  label: string;
  value: number | string;
  helper: string;
};

const SummaryCard = ({ label, value, helper }: SummaryCardProps) => (
  <Card variant="outlined" sx={{ p: 2, borderRadius: UI_RADIUS.tile, height: '100%' }}>
    <Stack spacing={0.5}>
      <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 0.6 }}>
        {label}
      </Typography>
      <Typography variant="h4" fontWeight={700}>
        {value}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {helper}
      </Typography>
    </Stack>
  </Card>
);

const defaultCreateForm: AdminCreateMasterDataInput = {
  code: '',
  name: '',
  description: ''
};

const defaultIndustryFunctionForm = {
  industryId: '',
  functionId: ''
};

const defaultFunctionSkillForm: {
  functionId: string;
  skillId: string;
  type: FunctionSkillType;
} = {
  functionId: '',
  skillId: '',
  type: 'support'
};

type SortOrder = 'asc' | 'desc';
type IndustryFunctionSortField = 'industry' | 'jobFunction' | 'createdAt';
type FunctionSkillSortField = 'jobFunction' | 'skill' | 'type' | 'createdAt';
type StudioSkillFilterMode = 'all' | 'linked' | 'unlinked';

export default function AdminJobIndustriesPage() {
  const [activeTab, setActiveTab] = useState<MasterDataTab>('job-industries');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<MasterDataStatus | ''>('');
  const [createForm, setCreateForm] = useState<AdminCreateMasterDataInput>(defaultCreateForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<AdminMasterDataItem>>({});
  const [deactivateTarget, setDeactivateTarget] = useState<{
    item: AdminMasterDataItem;
    singular: string;
  } | null>(null);
  const [industryFunctionSearch, setIndustryFunctionSearch] = useState('');
  const [industryFunctionIndustryFilter, setIndustryFunctionIndustryFilter] = useState('');
  const [industryFunctionFunctionFilter, setIndustryFunctionFunctionFilter] = useState('');
  const [industryFunctionForm, setIndustryFunctionForm] = useState(defaultIndustryFunctionForm);
  const [deleteIndustryFunctionTarget, setDeleteIndustryFunctionTarget] = useState<AdminIndustryFunctionMapping | null>(null);
  const [functionSkillSearch, setFunctionSkillSearch] = useState('');
  const [functionSkillFunctionFilter, setFunctionSkillFunctionFilter] = useState('');
  const [functionSkillSkillFilter, setFunctionSkillSkillFilter] = useState('');
  const [functionSkillTypeFilter, setFunctionSkillTypeFilter] = useState<FunctionSkillType | ''>('');
  const [functionSkillForm, setFunctionSkillForm] = useState(defaultFunctionSkillForm);
  const [functionSkillTypeDrafts, setFunctionSkillTypeDrafts] = useState<Record<string, FunctionSkillType>>({});
  const [deleteFunctionSkillTarget, setDeleteFunctionSkillTarget] = useState<AdminFunctionSkillMapping | null>(null);
  const [industryFunctionSortBy, setIndustryFunctionSortBy] = useState<IndustryFunctionSortField>('industry');
  const [industryFunctionSortOrder, setIndustryFunctionSortOrder] = useState<SortOrder>('asc');
  const [industryFunctionPage, setIndustryFunctionPage] = useState(0);
  const [industryFunctionRowsPerPage, setIndustryFunctionRowsPerPage] = useState(10);
  const [functionSkillSortBy, setFunctionSkillSortBy] = useState<FunctionSkillSortField>('jobFunction');
  const [functionSkillSortOrder, setFunctionSkillSortOrder] = useState<SortOrder>('asc');
  const [functionSkillPage, setFunctionSkillPage] = useState(0);
  const [functionSkillRowsPerPage, setFunctionSkillRowsPerPage] = useState(10);
  const [studioIndustryId, setStudioIndustryId] = useState('');
  const [studioFunctionId, setStudioFunctionId] = useState('');
  const [studioFunctionSearch, setStudioFunctionSearch] = useState('');
  const [studioSkillSearch, setStudioSkillSearch] = useState('');
  const [studioSkillFilterMode, setStudioSkillFilterMode] = useState<StudioSkillFilterMode>('all');

  const isMasterDataTab = useMemo(
    () => RESOURCE_OPTIONS.some((item) => item.resource === activeTab),
    [activeTab]
  );

  const activeResource = useMemo<MasterDataResource>(() => {
    if (isMasterDataTab) return activeTab as MasterDataResource;
    return 'job-industries';
  }, [activeTab, isMasterDataTab]);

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
  const { data: industryOptions = [] } = useJobIndustries({ status: 'active' }, 'job-industries');
  const { data: functionOptions = [] } = useJobIndustries({ status: 'active' }, 'job-functions');
  const { data: skillOptions = [] } = useJobIndustries({ status: 'active' }, 'skills');

  const industryFunctionFilters = useMemo(
    () => ({
      search: industryFunctionSearch.trim() || undefined,
      industryId: industryFunctionIndustryFilter || undefined,
      functionId: industryFunctionFunctionFilter || undefined
    }),
    [industryFunctionSearch, industryFunctionIndustryFilter, industryFunctionFunctionFilter]
  );

  const functionSkillFilters = useMemo(
    () => ({
      search: functionSkillSearch.trim() || undefined,
      functionId: functionSkillFunctionFilter || undefined,
      skillId: functionSkillSkillFilter || undefined,
      type: functionSkillTypeFilter || undefined
    }),
    [functionSkillSearch, functionSkillFunctionFilter, functionSkillSkillFilter, functionSkillTypeFilter]
  );

  const {
    data: industryFunctionItems = [],
    isLoading: isIndustryFunctionLoading,
    isError: isIndustryFunctionError
  } = useIndustryFunctionMappings(industryFunctionFilters);

  const {
    data: functionSkillItems = [],
    isLoading: isFunctionSkillLoading,
    isError: isFunctionSkillError
  } = useFunctionSkillMappings(functionSkillFilters);

  const masterDataSummary = useMemo(() => {
    const summary = {
      total: items.length,
      active: 0,
      inactive: 0,
      deprecated: 0
    };

    items.forEach((item) => {
      if (item.status === 'active') summary.active += 1;
      if (item.status === 'inactive') summary.inactive += 1;
      if (item.status === 'deprecated') summary.deprecated += 1;
    });

    return {
      ...summary,
      activeRate: summary.total > 0 ? Math.round((summary.active / summary.total) * 100) : 0
    };
  }, [items]);

  const industryFunctionSummary = useMemo(() => {
    const linkedIndustryIds = new Set(industryFunctionItems.map((item) => item.industryId));
    const linkedFunctionIds = new Set(industryFunctionItems.map((item) => item.functionId));

    return {
      totalMappings: industryFunctionItems.length,
      linkedIndustries: linkedIndustryIds.size,
      linkedFunctions: linkedFunctionIds.size,
      industryCoverage:
        industryOptions.length > 0 ? Math.round((linkedIndustryIds.size / industryOptions.length) * 100) : 0,
      functionCoverage:
        functionOptions.length > 0 ? Math.round((linkedFunctionIds.size / functionOptions.length) * 100) : 0
    };
  }, [industryFunctionItems, industryOptions, functionOptions]);

  const functionSkillSummary = useMemo(() => {
    const coreCount = functionSkillItems.filter((item) => item.type === 'core').length;
    const supportCount = functionSkillItems.length - coreCount;
    const linkedFunctionIds = new Set(functionSkillItems.map((item) => item.functionId));
    const linkedSkillIds = new Set(functionSkillItems.map((item) => item.skillId));

    return {
      totalMappings: functionSkillItems.length,
      coreCount,
      supportCount,
      linkedFunctions: linkedFunctionIds.size,
      linkedSkills: linkedSkillIds.size,
      functionCoverage:
        functionOptions.length > 0 ? Math.round((linkedFunctionIds.size / functionOptions.length) * 100) : 0,
      skillCoverage: skillOptions.length > 0 ? Math.round((linkedSkillIds.size / skillOptions.length) * 100) : 0
    };
  }, [functionSkillItems, functionOptions, skillOptions]);

  const linkedFunctionIdsByIndustry = useMemo(() => {
    const map = new Map<string, Set<string>>();

    industryFunctionItems.forEach((item) => {
      if (!map.has(item.industryId)) {
        map.set(item.industryId, new Set<string>());
      }
      map.get(item.industryId)?.add(item.functionId);
    });

    return map;
  }, [industryFunctionItems]);

  const industryMappingCountByIndustry = useMemo(() => {
    const counts = new Map<string, number>();

    industryFunctionItems.forEach((item) => {
      counts.set(item.industryId, (counts.get(item.industryId) ?? 0) + 1);
    });

    return counts;
  }, [industryFunctionItems]);

  const skillMappingCountByFunction = useMemo(() => {
    const counts = new Map<
      string,
      {
        total: number;
        core: number;
        support: number;
      }
    >();

    functionSkillItems.forEach((item) => {
      if (!counts.has(item.functionId)) {
        counts.set(item.functionId, { total: 0, core: 0, support: 0 });
      }

      const current = counts.get(item.functionId);
      if (!current) return;

      current.total += 1;
      if (item.type === 'core') current.core += 1;
      if (item.type === 'support') current.support += 1;
    });

    return counts;
  }, [functionSkillItems]);

  const linkedFunctionIdsForStudioIndustry = useMemo(
    () => linkedFunctionIdsByIndustry.get(studioIndustryId) ?? new Set<string>(),
    [linkedFunctionIdsByIndustry, studioIndustryId]
  );

  const selectedStudioIndustry = useMemo(
    () => industryOptions.find((item) => item.id === studioIndustryId) ?? null,
    [industryOptions, studioIndustryId]
  );

  const filteredStudioFunctions = useMemo(() => {
    const keyword = studioFunctionSearch.trim().toLowerCase();

    if (!keyword) return functionOptions;

    return functionOptions.filter((item) =>
      `${item.code} ${item.name}`.toLowerCase().includes(keyword)
    );
  }, [functionOptions, studioFunctionSearch]);

  const selectedStudioFunction = useMemo(
    () => functionOptions.find((item) => item.id === studioFunctionId) ?? null,
    [functionOptions, studioFunctionId]
  );

  const selectedStudioFunctionSkills = useMemo(
    () => functionSkillItems.filter((item) => item.functionId === studioFunctionId),
    [functionSkillItems, studioFunctionId]
  );

  const selectedStudioFunctionSkillBySkillId = useMemo(() => {
    const map = new Map<string, AdminFunctionSkillMapping>();

    selectedStudioFunctionSkills.forEach((item) => {
      map.set(item.skillId, item);
    });

    return map;
  }, [selectedStudioFunctionSkills]);

  const studioCoreSkills = useMemo(
    () => selectedStudioFunctionSkills.filter((item) => item.type === 'core'),
    [selectedStudioFunctionSkills]
  );

  const studioSupportSkills = useMemo(
    () => selectedStudioFunctionSkills.filter((item) => item.type === 'support'),
    [selectedStudioFunctionSkills]
  );

  const studioVisibleSkills = useMemo(() => {
    const keyword = studioSkillSearch.trim().toLowerCase();

    const normalized = skillOptions.filter((item) => {
      if (keyword && !`${item.code} ${item.name}`.toLowerCase().includes(keyword)) {
        return false;
      }

      const isLinked = selectedStudioFunctionSkillBySkillId.has(item.id);

      if (studioSkillFilterMode === 'linked') return isLinked;
      if (studioSkillFilterMode === 'unlinked') return !isLinked;
      return true;
    });

    return normalized.slice(0, 120);
  }, [skillOptions, studioSkillSearch, studioSkillFilterMode, selectedStudioFunctionSkillBySkillId]);

  const sortedIndustryFunctionItems = useMemo(() => {
    const getIndustryLabel = (item: AdminIndustryFunctionMapping) =>
      (item.industry?.name || item.industry?.code || item.industryId || '').toLowerCase();
    const getFunctionLabel = (item: AdminIndustryFunctionMapping) =>
      (item.jobFunction?.name || item.jobFunction?.code || item.functionId || '').toLowerCase();

    return [...industryFunctionItems].sort((a, b) => {
      let comparison = 0;

      if (industryFunctionSortBy === 'industry') {
        comparison = getIndustryLabel(a).localeCompare(getIndustryLabel(b));
      } else if (industryFunctionSortBy === 'jobFunction') {
        comparison = getFunctionLabel(a).localeCompare(getFunctionLabel(b));
      } else {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }

      return industryFunctionSortOrder === 'asc' ? comparison : -comparison;
    });
  }, [industryFunctionItems, industryFunctionSortBy, industryFunctionSortOrder]);

  const pagedIndustryFunctionItems = useMemo(() => {
    const startIndex = industryFunctionPage * industryFunctionRowsPerPage;
    return sortedIndustryFunctionItems.slice(startIndex, startIndex + industryFunctionRowsPerPage);
  }, [sortedIndustryFunctionItems, industryFunctionPage, industryFunctionRowsPerPage]);

  const sortedFunctionSkillItems = useMemo(() => {
    const getFunctionLabel = (item: AdminFunctionSkillMapping) =>
      (item.jobFunction?.name || item.jobFunction?.code || item.functionId || '').toLowerCase();
    const getSkillLabel = (item: AdminFunctionSkillMapping) =>
      (item.skill?.name || item.skill?.code || item.skillId || '').toLowerCase();

    return [...functionSkillItems].sort((a, b) => {
      let comparison = 0;

      if (functionSkillSortBy === 'jobFunction') {
        comparison = getFunctionLabel(a).localeCompare(getFunctionLabel(b));
      } else if (functionSkillSortBy === 'skill') {
        comparison = getSkillLabel(a).localeCompare(getSkillLabel(b));
      } else if (functionSkillSortBy === 'type') {
        comparison = a.type.localeCompare(b.type);
      } else {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }

      return functionSkillSortOrder === 'asc' ? comparison : -comparison;
    });
  }, [functionSkillItems, functionSkillSortBy, functionSkillSortOrder]);

  const pagedFunctionSkillItems = useMemo(() => {
    const startIndex = functionSkillPage * functionSkillRowsPerPage;
    return sortedFunctionSkillItems.slice(startIndex, startIndex + functionSkillRowsPerPage);
  }, [sortedFunctionSkillItems, functionSkillPage, functionSkillRowsPerPage]);

  const createMutation = useCreateJobIndustry(activeResource);
  const updateMutation = useUpdateJobIndustry(activeResource);
  const deactivateMutation = useDeactivateJobIndustry(activeResource);
  const createIndustryFunctionMutation = useCreateIndustryFunctionMapping();
  const deleteIndustryFunctionMutation = useDeleteIndustryFunctionMapping();
  const createFunctionSkillMutation = useCreateFunctionSkillMapping();
  const updateFunctionSkillMutation = useUpdateFunctionSkillMapping();
  const deleteFunctionSkillMutation = useDeleteFunctionSkillMapping();

  useEffect(() => {
    setIndustryFunctionPage(0);
  }, [industryFunctionSearch, industryFunctionIndustryFilter, industryFunctionFunctionFilter]);

  useEffect(() => {
    setFunctionSkillPage(0);
  }, [functionSkillSearch, functionSkillFunctionFilter, functionSkillSkillFilter, functionSkillTypeFilter]);

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(sortedIndustryFunctionItems.length / industryFunctionRowsPerPage) - 1);
    if (industryFunctionPage > maxPage) {
      setIndustryFunctionPage(maxPage);
    }
  }, [industryFunctionPage, industryFunctionRowsPerPage, sortedIndustryFunctionItems.length]);

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(sortedFunctionSkillItems.length / functionSkillRowsPerPage) - 1);
    if (functionSkillPage > maxPage) {
      setFunctionSkillPage(maxPage);
    }
  }, [functionSkillPage, functionSkillRowsPerPage, sortedFunctionSkillItems.length]);

  useEffect(() => {
    if (!studioIndustryId && industryOptions.length > 0) {
      setStudioIndustryId(industryOptions[0].id);
    }
  }, [studioIndustryId, industryOptions]);

  useEffect(() => {
    if (!studioIndustryId) return;

    const linkedIds = linkedFunctionIdsByIndustry.get(studioIndustryId) ?? new Set<string>();

    if (linkedIds.size === 0) {
      if (studioFunctionId) {
        setStudioFunctionId('');
      }
      return;
    }

    if (!studioFunctionId || !linkedIds.has(studioFunctionId)) {
      setStudioFunctionId(Array.from(linkedIds)[0]);
    }
  }, [studioIndustryId, studioFunctionId, linkedFunctionIdsByIndustry]);

  const handleTabChange = (_: SyntheticEvent, value: MasterDataTab) => {
    setActiveTab(value);
    setEditingId(null);
    setEditForm({});
    setDeactivateTarget(null);
    setDeleteIndustryFunctionTarget(null);
    setDeleteFunctionSkillTarget(null);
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

  const handleCreateIndustryFunction = async () => {
    if (!industryFunctionForm.industryId || !industryFunctionForm.functionId) {
      notifyError('Industry and job function are required.');
      return;
    }

    try {
      await createIndustryFunctionMutation.mutateAsync(industryFunctionForm);
      notifySuccess('Industry-function mapping created.');
      setIndustryFunctionForm(defaultIndustryFunctionForm);
    } catch (error) {
      const parsed = parseApiError(error, 'Failed to create industry-function mapping.');
      notifyError(parsed.message);
    }
  };

  const confirmDeleteIndustryFunction = async () => {
    if (!deleteIndustryFunctionTarget) return;

    try {
      await deleteIndustryFunctionMutation.mutateAsync(deleteIndustryFunctionTarget.id);
      notifySuccess('Industry-function mapping deleted.');
      setDeleteIndustryFunctionTarget(null);
    } catch (error) {
      const parsed = parseApiError(error, 'Failed to delete industry-function mapping.');
      notifyError(parsed.message);
    }
  };

  const handleCreateFunctionSkill = async () => {
    if (!functionSkillForm.functionId || !functionSkillForm.skillId) {
      notifyError('Job function and skill are required.');
      return;
    }

    try {
      await createFunctionSkillMutation.mutateAsync(functionSkillForm);
      notifySuccess('Function-skill mapping created.');
      setFunctionSkillForm(defaultFunctionSkillForm);
    } catch (error) {
      const parsed = parseApiError(error, 'Failed to create function-skill mapping.');
      notifyError(parsed.message);
    }
  };

  const handleUpdateFunctionSkillType = async (item: AdminFunctionSkillMapping) => {
    const nextType = functionSkillTypeDrafts[item.id] ?? item.type;

    if (nextType === item.type) {
      notifySuccess('Type is unchanged.');
      return;
    }

    try {
      await updateFunctionSkillMutation.mutateAsync({ id: item.id, type: nextType });
      notifySuccess('Function-skill mapping updated.');
    } catch (error) {
      const parsed = parseApiError(error, 'Failed to update function-skill mapping.');
      notifyError(parsed.message);
    }
  };

  const confirmDeleteFunctionSkill = async () => {
    if (!deleteFunctionSkillTarget) return;

    try {
      await deleteFunctionSkillMutation.mutateAsync(deleteFunctionSkillTarget.id);
      notifySuccess('Function-skill mapping deleted.');
      setDeleteFunctionSkillTarget(null);
    } catch (error) {
      const parsed = parseApiError(error, 'Failed to delete function-skill mapping.');
      notifyError(parsed.message);
    }
  };

  const handleToggleIndustryFunctionLink = async (functionId: string) => {
    if (!studioIndustryId) {
      notifyError('Select an industry first.');
      return;
    }

    const existing = industryFunctionItems.find(
      (item) => item.industryId === studioIndustryId && item.functionId === functionId
    );

    try {
      if (existing) {
        await deleteIndustryFunctionMutation.mutateAsync(existing.id);
        notifySuccess('Function unlinked from industry.');

        if (studioFunctionId === functionId) {
          setStudioFunctionId('');
        }
        return;
      }

      await createIndustryFunctionMutation.mutateAsync({
        industryId: studioIndustryId,
        functionId
      });
      notifySuccess('Function linked to industry.');
      setStudioFunctionId(functionId);
    } catch (error) {
      const parsed = parseApiError(error, 'Failed to update industry-function link.');
      notifyError(parsed.message);
    }
  };

  const handleApplyStudioSkillType = async (skillId: string, nextType: FunctionSkillType | null) => {
    if (!studioFunctionId) {
      notifyError('Select a linked function first.');
      return;
    }

    const existing = selectedStudioFunctionSkillBySkillId.get(skillId);

    try {
      if (nextType === null) {
        if (!existing) return;

        await deleteFunctionSkillMutation.mutateAsync(existing.id);
        notifySuccess('Skill removed from function.');
        return;
      }

      if (!existing) {
        await createFunctionSkillMutation.mutateAsync({
          functionId: studioFunctionId,
          skillId,
          type: nextType
        });
        notifySuccess('Skill linked to function.');
        return;
      }

      if (existing.type === nextType) return;

      await updateFunctionSkillMutation.mutateAsync({
        id: existing.id,
        type: nextType
      });
      notifySuccess('Skill type updated.');
    } catch (error) {
      const parsed = parseApiError(error, 'Failed to update function-skill link.');
      notifyError(parsed.message);
    }
  };

  const handleIndustryFunctionSort = (field: IndustryFunctionSortField) => {
    if (industryFunctionSortBy === field) {
      setIndustryFunctionSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }

    setIndustryFunctionSortBy(field);
    setIndustryFunctionSortOrder('asc');
  };

  const handleFunctionSkillSort = (field: FunctionSkillSortField) => {
    if (functionSkillSortBy === field) {
      setFunctionSkillSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }

    setFunctionSkillSortBy(field);
    setFunctionSkillSortOrder('asc');
  };

  const isIndustryFunctionMutating =
    createIndustryFunctionMutation.isPending || deleteIndustryFunctionMutation.isPending;

  const isFunctionSkillMutating =
    createFunctionSkillMutation.isPending ||
    updateFunctionSkillMutation.isPending ||
    deleteFunctionSkillMutation.isPending;

  return (
    <Stack
      spacing={3}
      sx={{
        '& .MuiOutlinedInput-root': {
          borderRadius: UI_RADIUS.control
        },
        '& .MuiButton-root': {
          borderRadius: UI_RADIUS.control
        },
        '& .MuiChip-root': {
          borderRadius: UI_RADIUS.control
        }
      }}
    >
      <Stack spacing={1.5}>
        <Typography variant="h3" fontWeight={700}>
          Master Data Workspace
        </Typography>
        <Typography color="text.secondary" maxWidth={900}>
          Curate business catalogs and mapping rules for recruitment flows. This workspace is optimized for operations:
          review quality, adjust taxonomy, then publish stable references to product teams.
        </Typography>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1}>
          <Chip label="1. Define catalogs" variant="outlined" />
          <Chip label="2. Link taxonomy mappings" variant="outlined" />
          <Chip label="3. Keep status lifecycle clean" variant="outlined" />
        </Stack>
      </Stack>

      <Card variant="outlined" sx={{ borderRadius: UI_RADIUS.panel }}>
        <Box sx={{ px: 2, pt: 2 }}>
          <Typography variant="subtitle1" fontWeight={700}>
            Workspace Sections
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Choose a catalog or mapping set to manage. Each section has its own health snapshot and action area.
          </Typography>
        </Box>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ px: 1 }}
        >
          {RESOURCE_OPTIONS.map((option) => (
            <Tab key={option.resource} value={option.resource} label={option.label} />
          ))}
          {MAPPING_TAB_OPTIONS.map((option) => (
            <Tab key={option.key} value={option.key} label={option.label} />
          ))}
        </Tabs>
      </Card>

      {isMasterDataTab && (
        <>
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
            <Stack spacing={2.5}>
              <Stack spacing={0.75}>
                <Typography variant="h5" fontWeight={700}>
                  {resourceMeta.label} Snapshot
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  View data quality at a glance before editing records.
                </Typography>
              </Stack>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                    lg: 'repeat(4, minmax(0, 1fr))'
                  },
                  gap: 1.5
                }}
              >
                <SummaryCard
                  label="Total Records"
                  value={masterDataSummary.total}
                  helper={`Current result set for ${resourceMeta.plural.toLowerCase()}`}
                />
                <SummaryCard label="Active" value={masterDataSummary.active} helper="Available for operational usage" />
                <SummaryCard label="Inactive" value={masterDataSummary.inactive} helper="Hidden from new assignments" />
                <SummaryCard label="Deprecated" value={masterDataSummary.deprecated} helper="Scheduled for replacement" />
              </Box>

              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                  <Typography variant="body2" color="text.secondary">
                    Active coverage
                  </Typography>
                  <Typography variant="body2" fontWeight={700}>
                    {masterDataSummary.activeRate}%
                  </Typography>
                </Stack>
                <LinearProgress variant="determinate" value={masterDataSummary.activeRate} sx={{ borderRadius: UI_RADIUS.pill }} />
              </Box>
            </Stack>
          </Card>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', xl: '360px minmax(0, 1fr)' },
              gap: 2.5,
              alignItems: 'start'
            }}
          >
            <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
              <Stack spacing={2}>
                <Typography variant="h5" fontWeight={700}>
                  Add New {resourceMeta.singular}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Use stable code conventions and clear names so downstream teams can reuse this catalog safely.
                </Typography>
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
                {resourceMeta.supportsDescription && (
                  <TextField
                    label="Description"
                    value={createForm.description ?? ''}
                    onChange={(e) => setCreateForm((prev) => ({ ...prev, description: e.target.value }))}
                    multiline
                    rows={3}
                    fullWidth
                  />
                )}
                <Button variant="contained" onClick={handleCreate} disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Creating...' : `Create ${resourceMeta.singular}`}
                </Button>
              </Stack>
            </Card>

            <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={1} justifyContent="space-between" alignItems={{ md: 'center' }}>
                  <Box>
                    <Typography variant="h5" fontWeight={700}>
                      Browse and Maintain {resourceMeta.plural}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Edit attributes, update lifecycle status, and keep references consistent.
                    </Typography>
                  </Box>
                  <Chip label={`${items.length} records`} color="primary" variant="outlined" />
                </Stack>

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

                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                  <Chip
                    label="All statuses"
                    clickable
                    variant={statusFilter === '' ? 'filled' : 'outlined'}
                    color={statusFilter === '' ? 'primary' : 'default'}
                    onClick={() => setStatusFilter('')}
                  />
                  {STATUS_OPTIONS.map((item) => (
                    <Chip
                      key={item}
                      label={formatStatus(item)}
                      clickable
                      variant={statusFilter === item ? 'filled' : 'outlined'}
                      color={statusFilter === item ? statusColor(item) : 'default'}
                      onClick={() => setStatusFilter(item)}
                    />
                  ))}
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
                  <Box sx={{ overflowX: 'auto' }}>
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
                                    onChange={(e) =>
                                      setEditForm((prev) => ({ ...prev, status: e.target.value as MasterDataStatus }))
                                    }
                                    size="small"
                                    sx={{ minWidth: 160 }}
                                  >
                                    {STATUS_OPTIONS.map((status) => (
                                      <MenuItem key={status} value={status}>
                                        {formatStatus(status)}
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
                                      <Button
                                        size="small"
                                        variant="contained"
                                        onClick={() => saveEdit(item)}
                                        disabled={updateMutation.isPending}
                                      >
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
                  </Box>
                )}
              </Stack>
            </Card>
          </Box>
        </>
      )}

      {activeTab === 'taxonomy-studio' && (
        <Stack spacing={2.5}>
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
            <Stack spacing={2}>
              <Stack spacing={0.75}>
                <Typography variant="h5" fontWeight={700}>
                  Taxonomy Studio
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  A single workspace to manage the full chain: Industry to Function to Skill. Link and review relationships
                  without switching between disconnected mapping tables.
                </Typography>
              </Stack>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                    xl: 'repeat(4, minmax(0, 1fr))'
                  },
                  gap: 1.5
                }}
              >
                <SummaryCard label="Industries" value={industryOptions.length} helper="Active industry catalogs" />
                <SummaryCard label="Functions" value={functionOptions.length} helper="Active job functions" />
                <SummaryCard label="Skills" value={skillOptions.length} helper="Active skill catalogs" />
                <SummaryCard
                  label="Industry Coverage"
                  value={`${industryFunctionSummary.industryCoverage}%`}
                  helper="Industries with at least one linked function"
                />
              </Box>
            </Stack>
          </Card>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                lg: '320px minmax(0, 1fr)',
                xl: '320px minmax(0, 1fr) minmax(0, 1fr)'
              },
              gap: 2.5,
              alignItems: 'start'
            }}
          >
            <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
              <Stack spacing={1.5}>
                <Typography variant="h6" fontWeight={700}>
                  1. Pick Industry
                </Typography>

                <TextField
                  select
                  label="Industry"
                  value={studioIndustryId}
                  onChange={(e) => setStudioIndustryId(e.target.value)}
                  fullWidth
                >
                  {industryOptions.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.name}
                    </MenuItem>
                  ))}
                </TextField>

                <Box sx={{ maxHeight: 360, overflowY: 'auto', pr: 0.5 }}>
                  <Stack spacing={1}>
                    {industryOptions.map((item) => {
                      const mappingCount = industryMappingCountByIndustry.get(item.id) ?? 0;
                      const isSelected = item.id === studioIndustryId;

                      return (
                        <Button
                          key={item.id}
                          fullWidth
                          variant={isSelected ? 'contained' : 'outlined'}
                          color={isSelected ? 'primary' : 'inherit'}
                          onClick={() => setStudioIndustryId(item.id)}
                          sx={{ justifyContent: 'space-between', textTransform: 'none', py: 1.1 }}
                        >
                          <Box sx={{ textAlign: 'left', overflow: 'hidden', mr: 1 }}>
                            <Typography fontWeight={600} noWrap>
                              {item.name}
                            </Typography>
                            <Typography variant="caption" sx={{ opacity: 0.8 }} noWrap>
                              {item.code}
                            </Typography>
                          </Box>
                          <Chip
                            size="small"
                            label={mappingCount}
                            color={mappingCount > 0 ? 'success' : 'default'}
                            variant={isSelected ? 'filled' : 'outlined'}
                          />
                        </Button>
                      );
                    })}
                  </Stack>
                </Box>
              </Stack>
            </Card>

            <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
              <Stack spacing={2}>
                <Stack spacing={0.5}>
                  <Typography variant="h6" fontWeight={700}>
                    2. Link Functions
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Industry:{' '}
                    <Typography component="span" variant="body2" fontWeight={700}>
                      {selectedStudioIndustry?.name ?? 'Not selected'}
                    </Typography>
                  </Typography>
                </Stack>

                <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
                  <TextField
                    label="Search function"
                    placeholder="Search by code or name"
                    value={studioFunctionSearch}
                    onChange={(e) => setStudioFunctionSearch(e.target.value)}
                    fullWidth
                  />
                  <Chip
                    label={`${linkedFunctionIdsForStudioIndustry.size} linked`}
                    color="success"
                    variant="outlined"
                    sx={{ alignSelf: { xs: 'flex-start', md: 'center' } }}
                  />
                </Stack>

                {isIndustryFunctionLoading && (
                  <Stack alignItems="center" sx={{ py: 4 }}>
                    <CircularProgress />
                  </Stack>
                )}

                {isIndustryFunctionError && <Alert severity="error">Failed to load industry-function mappings.</Alert>}

                {!isIndustryFunctionLoading && (
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                      gap: 1.25,
                      maxHeight: 540,
                      overflowY: 'auto',
                      pr: 0.5
                    }}
                  >
                    {filteredStudioFunctions.map((item) => {
                      const isLinked = linkedFunctionIdsForStudioIndustry.has(item.id);
                      const isFocused = studioFunctionId === item.id;
                      const skillStats = skillMappingCountByFunction.get(item.id) ?? {
                        total: 0,
                        core: 0,
                        support: 0
                      };

                      return (
                        <Card
                          key={item.id}
                          variant="outlined"
                          sx={{
                            p: 1.5,
                            borderRadius: UI_RADIUS.tile,
                            borderColor: isFocused ? 'primary.main' : isLinked ? 'success.light' : 'divider',
                            bgcolor: isFocused ? 'action.selected' : 'background.paper'
                          }}
                        >
                          <Stack spacing={1.25}>
                            <Stack direction="row" justifyContent="space-between" spacing={1} alignItems="flex-start">
                              <Box sx={{ minWidth: 0 }}>
                                <Typography fontWeight={700} noWrap>
                                  {item.name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" noWrap>
                                  {item.code}
                                </Typography>
                              </Box>
                              <Chip
                                size="small"
                                label={isLinked ? 'Linked' : 'Unlinked'}
                                color={isLinked ? 'success' : 'default'}
                                variant={isLinked ? 'filled' : 'outlined'}
                              />
                            </Stack>

                            <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
                              <Chip size="small" label={`${skillStats.total} skills`} variant="outlined" />
                              <Chip size="small" label={`${skillStats.core} core`} color="success" variant="outlined" />
                              <Chip size="small" label={`${skillStats.support} support`} color="info" variant="outlined" />
                            </Stack>

                            <Stack direction="row" spacing={1}>
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => setStudioFunctionId(item.id)}
                                disabled={!isLinked}
                              >
                                View Skills
                              </Button>
                              <Button
                                size="small"
                                color={isLinked ? 'error' : 'primary'}
                                variant={isLinked ? 'outlined' : 'contained'}
                                onClick={() => handleToggleIndustryFunctionLink(item.id)}
                                disabled={isIndustryFunctionMutating}
                              >
                                {isLinked ? 'Unlink' : 'Link'}
                              </Button>
                            </Stack>
                          </Stack>
                        </Card>
                      );
                    })}
                  </Box>
                )}
              </Stack>
            </Card>

            <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
              <Stack spacing={2}>
                <Stack spacing={0.5}>
                  <Typography variant="h6" fontWeight={700}>
                    3. Assign Skills
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Function:{' '}
                    <Typography component="span" variant="body2" fontWeight={700}>
                      {selectedStudioFunction?.name ?? 'Choose a linked function from step 2'}
                    </Typography>
                  </Typography>
                </Stack>

                {!studioFunctionId && (
                  <Alert severity="info">
                    Select a linked function to edit core/support skill mapping.
                  </Alert>
                )}

                {studioFunctionId && (
                  <>
                    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                      <Chip size="small" label={`${studioCoreSkills.length} core`} color="success" variant="outlined" />
                      <Chip size="small" label={`${studioSupportSkills.length} support`} color="info" variant="outlined" />
                      <Chip
                        size="small"
                        label={`${selectedStudioFunctionSkills.length} total linked`}
                        color="primary"
                        variant="outlined"
                      />
                    </Stack>

                    <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
                      <TextField
                        label="Search skill"
                        placeholder="Search by code or name"
                        value={studioSkillSearch}
                        onChange={(e) => setStudioSkillSearch(e.target.value)}
                        fullWidth
                      />
                      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ alignItems: 'center' }}>
                        <Chip
                          label="All"
                          clickable
                          variant={studioSkillFilterMode === 'all' ? 'filled' : 'outlined'}
                          color={studioSkillFilterMode === 'all' ? 'primary' : 'default'}
                          onClick={() => setStudioSkillFilterMode('all')}
                        />
                        <Chip
                          label="Linked"
                          clickable
                          variant={studioSkillFilterMode === 'linked' ? 'filled' : 'outlined'}
                          color={studioSkillFilterMode === 'linked' ? 'success' : 'default'}
                          onClick={() => setStudioSkillFilterMode('linked')}
                        />
                        <Chip
                          label="Unlinked"
                          clickable
                          variant={studioSkillFilterMode === 'unlinked' ? 'filled' : 'outlined'}
                          color={studioSkillFilterMode === 'unlinked' ? 'warning' : 'default'}
                          onClick={() => setStudioSkillFilterMode('unlinked')}
                        />
                      </Stack>
                    </Stack>

                    {isFunctionSkillLoading && (
                      <Stack alignItems="center" sx={{ py: 4 }}>
                        <CircularProgress />
                      </Stack>
                    )}

                    {isFunctionSkillError && <Alert severity="error">Failed to load function-skill mappings.</Alert>}

                    {!isFunctionSkillLoading && (
                      <Box
                        sx={{
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: UI_RADIUS.tile,
                          maxHeight: 540,
                          overflowY: 'auto'
                        }}
                      >
                        {studioVisibleSkills.length === 0 && (
                          <Alert severity="info" sx={{ borderRadius: UI_RADIUS.control }}>
                            No skills match current filters.
                          </Alert>
                        )}

                        {studioVisibleSkills.map((item, index) => {
                          const mapped = selectedStudioFunctionSkillBySkillId.get(item.id);
                          const currentType = mapped?.type ?? null;

                          return (
                            <Box
                              key={item.id}
                              sx={{
                                px: 1.5,
                                py: 1.25,
                                borderBottom: index === studioVisibleSkills.length - 1 ? 'none' : '1px solid',
                                borderColor: 'divider'
                              }}
                            >
                              <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.25} justifyContent="space-between">
                                <Box sx={{ minWidth: 0 }}>
                                  <Typography fontWeight={600} noWrap>
                                    {item.name}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary" noWrap>
                                    {item.code}
                                  </Typography>
                                </Box>
                                <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
                                  <Button
                                    size="small"
                                    variant={currentType === 'core' ? 'contained' : 'outlined'}
                                    color="success"
                                    onClick={() => handleApplyStudioSkillType(item.id, 'core')}
                                    disabled={isFunctionSkillMutating}
                                  >
                                    Core
                                  </Button>
                                  <Button
                                    size="small"
                                    variant={currentType === 'support' ? 'contained' : 'outlined'}
                                    color="info"
                                    onClick={() => handleApplyStudioSkillType(item.id, 'support')}
                                    disabled={isFunctionSkillMutating}
                                  >
                                    Support
                                  </Button>
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    color="inherit"
                                    onClick={() => handleApplyStudioSkillType(item.id, null)}
                                    disabled={isFunctionSkillMutating || !currentType}
                                  >
                                    Remove
                                  </Button>
                                </Stack>
                              </Stack>
                            </Box>
                          );
                        })}
                      </Box>
                    )}

                    {skillOptions.length > studioVisibleSkills.length && (
                      <Typography variant="caption" color="text.secondary">
                        Showing first {studioVisibleSkills.length} skills. Refine search to focus on a smaller set.
                      </Typography>
                    )}
                  </>
                )}
              </Stack>
            </Card>
          </Box>
        </Stack>
      )}

      {activeTab === 'industry-functions' && (
        <Stack spacing={2.5}>
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
            <Stack spacing={2.5}>
              <Stack spacing={0.75}>
                <Typography variant="h5" fontWeight={700}>
                  Industry - Function Mapping Health
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Track taxonomy coverage and close missing links between industries and job functions.
                </Typography>
              </Stack>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                    lg: 'repeat(4, minmax(0, 1fr))'
                  },
                  gap: 1.5
                }}
              >
                <SummaryCard label="Total Mappings" value={industryFunctionSummary.totalMappings} helper="Industry to role links" />
                <SummaryCard
                  label="Industries Linked"
                  value={industryFunctionSummary.linkedIndustries}
                  helper={`Out of ${industryOptions.length} active industries`}
                />
                <SummaryCard
                  label="Functions Linked"
                  value={industryFunctionSummary.linkedFunctions}
                  helper={`Out of ${functionOptions.length} active functions`}
                />
                <SummaryCard
                  label="Coverage"
                  value={`${industryFunctionSummary.industryCoverage}%`}
                  helper="Industry side coverage"
                />
              </Box>

              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                    <Typography variant="body2" color="text.secondary">
                      Industry coverage
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {industryFunctionSummary.industryCoverage}%
                    </Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={industryFunctionSummary.industryCoverage} sx={{ borderRadius: UI_RADIUS.pill }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                    <Typography variant="body2" color="text.secondary">
                      Function coverage
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {industryFunctionSummary.functionCoverage}%
                    </Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={industryFunctionSummary.functionCoverage} sx={{ borderRadius: UI_RADIUS.pill }} />
                </Box>
              </Stack>
            </Stack>
          </Card>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', xl: '360px minmax(0, 1fr)' },
              gap: 2.5,
              alignItems: 'start'
            }}
          >
            <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
              <Stack spacing={2}>
                <Typography variant="h5" fontWeight={700}>
                  Add Mapping
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Pair an industry with an allowed job function to drive downstream dropdown constraints.
                </Typography>

                <TextField
                  select
                  label="Industry"
                  value={industryFunctionForm.industryId}
                  onChange={(e) => setIndustryFunctionForm((prev) => ({ ...prev, industryId: e.target.value }))}
                  fullWidth
                >
                  <MenuItem value="">Select industry</MenuItem>
                  {industryOptions.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.code} - {item.name}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  label="Job Function"
                  value={industryFunctionForm.functionId}
                  onChange={(e) => setIndustryFunctionForm((prev) => ({ ...prev, functionId: e.target.value }))}
                  fullWidth
                >
                  <MenuItem value="">Select job function</MenuItem>
                  {functionOptions.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.code} - {item.name}
                    </MenuItem>
                  ))}
                </TextField>

                <Button
                  variant="contained"
                  onClick={handleCreateIndustryFunction}
                  disabled={createIndustryFunctionMutation.isPending}
                >
                  {createIndustryFunctionMutation.isPending ? 'Creating...' : 'Add Mapping'}
                </Button>
              </Stack>
            </Card>

            <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={1} justifyContent="space-between" alignItems={{ md: 'center' }}>
                  <Box>
                    <Typography variant="h5" fontWeight={700}>
                      Browse Mappings
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Review links and remove outdated combinations.
                    </Typography>
                  </Box>
                  <Chip label={`${industryFunctionItems.length} mappings`} color="primary" variant="outlined" />
                </Stack>

                <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5}>
                  <TextField
                    label="Search"
                    placeholder="Search by industry/function code or name"
                    value={industryFunctionSearch}
                    onChange={(e) => setIndustryFunctionSearch(e.target.value)}
                    fullWidth
                  />
                  <TextField
                    select
                    label="Filter Industry"
                    value={industryFunctionIndustryFilter}
                    onChange={(e) => setIndustryFunctionIndustryFilter(e.target.value)}
                    sx={{ minWidth: 240 }}
                  >
                    <MenuItem value="">All industries</MenuItem>
                    {industryOptions.map((item) => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    label="Filter Job Function"
                    value={industryFunctionFunctionFilter}
                    onChange={(e) => setIndustryFunctionFunctionFilter(e.target.value)}
                    sx={{ minWidth: 240 }}
                  >
                    <MenuItem value="">All job functions</MenuItem>
                    {functionOptions.map((item) => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    variant="text"
                    onClick={() => {
                      setIndustryFunctionSearch('');
                      setIndustryFunctionIndustryFilter('');
                      setIndustryFunctionFunctionFilter('');
                    }}
                  >
                    Clear
                  </Button>
                </Stack>

                <Divider />

                {isIndustryFunctionLoading && (
                  <Stack alignItems="center" sx={{ py: 4 }}>
                    <CircularProgress />
                  </Stack>
                )}

                {isIndustryFunctionError && <Alert severity="error">Failed to load industry-function mappings.</Alert>}

                {!isIndustryFunctionLoading && industryFunctionItems.length === 0 && (
                  <Alert severity="info">No industry-function mappings found with current filters.</Alert>
                )}

                {!isIndustryFunctionLoading && industryFunctionItems.length > 0 && (
                  <>
                    <Box sx={{ overflowX: 'auto' }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell sortDirection={industryFunctionSortBy === 'industry' ? industryFunctionSortOrder : false}>
                              <TableSortLabel
                                active={industryFunctionSortBy === 'industry'}
                                direction={industryFunctionSortBy === 'industry' ? industryFunctionSortOrder : 'asc'}
                                onClick={() => handleIndustryFunctionSort('industry')}
                              >
                                Industry
                              </TableSortLabel>
                            </TableCell>
                            <TableCell sortDirection={industryFunctionSortBy === 'jobFunction' ? industryFunctionSortOrder : false}>
                              <TableSortLabel
                                active={industryFunctionSortBy === 'jobFunction'}
                                direction={industryFunctionSortBy === 'jobFunction' ? industryFunctionSortOrder : 'asc'}
                                onClick={() => handleIndustryFunctionSort('jobFunction')}
                              >
                                Job Function
                              </TableSortLabel>
                            </TableCell>
                            <TableCell sortDirection={industryFunctionSortBy === 'createdAt' ? industryFunctionSortOrder : false}>
                              <TableSortLabel
                                active={industryFunctionSortBy === 'createdAt'}
                                direction={industryFunctionSortBy === 'createdAt' ? industryFunctionSortOrder : 'asc'}
                                onClick={() => handleIndustryFunctionSort('createdAt')}
                              >
                                Created At
                              </TableSortLabel>
                            </TableCell>
                            <TableCell align="right">Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {pagedIndustryFunctionItems.map((item) => (
                            <TableRow key={item.id} hover>
                              <TableCell>
                                {item.industry ? `${item.industry.code} - ${item.industry.name}` : item.industryId}
                              </TableCell>
                              <TableCell>
                                {item.jobFunction ? `${item.jobFunction.code} - ${item.jobFunction.name}` : item.functionId}
                              </TableCell>
                              <TableCell>{formatDateTime(item.createdAt)}</TableCell>
                              <TableCell align="right">
                                <Button
                                  size="small"
                                  color="error"
                                  variant="outlined"
                                  onClick={() => setDeleteIndustryFunctionTarget(item)}
                                  disabled={deleteIndustryFunctionMutation.isPending}
                                >
                                  Delete
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </Box>

                    <TablePagination
                      component="div"
                      count={sortedIndustryFunctionItems.length}
                      page={industryFunctionPage}
                      rowsPerPage={industryFunctionRowsPerPage}
                      onPageChange={(_, nextPage) => setIndustryFunctionPage(nextPage)}
                      onRowsPerPageChange={(event) => {
                        setIndustryFunctionRowsPerPage(Number(event.target.value));
                        setIndustryFunctionPage(0);
                      }}
                      rowsPerPageOptions={[5, 10, 25, 50]}
                    />
                  </>
                )}
              </Stack>
            </Card>
          </Box>
        </Stack>
      )}

      {activeTab === 'function-skills' && (
        <Stack spacing={2.5}>
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
            <Stack spacing={2.5}>
              <Stack spacing={0.75}>
                <Typography variant="h5" fontWeight={700}>
                  Function - Skill Mapping Health
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Control capability expectations per function with core/support skill classification.
                </Typography>
              </Stack>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                    lg: 'repeat(4, minmax(0, 1fr))'
                  },
                  gap: 1.5
                }}
              >
                <SummaryCard label="Total Mappings" value={functionSkillSummary.totalMappings} helper="Function to skill links" />
                <SummaryCard label="Core Skills" value={functionSkillSummary.coreCount} helper="Must-have skills by function" />
                <SummaryCard
                  label="Support Skills"
                  value={functionSkillSummary.supportCount}
                  helper="Complementary capability set"
                />
                <SummaryCard
                  label="Skills Linked"
                  value={functionSkillSummary.linkedSkills}
                  helper={`Out of ${skillOptions.length} active skills`}
                />
              </Box>

              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                    <Typography variant="body2" color="text.secondary">
                      Function coverage
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {functionSkillSummary.functionCoverage}%
                    </Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={functionSkillSummary.functionCoverage} sx={{ borderRadius: UI_RADIUS.pill }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                    <Typography variant="body2" color="text.secondary">
                      Skill coverage
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {functionSkillSummary.skillCoverage}%
                    </Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={functionSkillSummary.skillCoverage} sx={{ borderRadius: UI_RADIUS.pill }} />
                </Box>
              </Stack>
            </Stack>
          </Card>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', xl: '380px minmax(0, 1fr)' },
              gap: 2.5,
              alignItems: 'start'
            }}
          >
            <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
              <Stack spacing={2}>
                <Typography variant="h5" fontWeight={700}>
                  Add Mapping
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Define which skills are core or support for each function.
                </Typography>

                <TextField
                  select
                  label="Job Function"
                  value={functionSkillForm.functionId}
                  onChange={(e) => setFunctionSkillForm((prev) => ({ ...prev, functionId: e.target.value }))}
                  fullWidth
                >
                  <MenuItem value="">Select job function</MenuItem>
                  {functionOptions.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.code} - {item.name}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  label="Skill"
                  value={functionSkillForm.skillId}
                  onChange={(e) => setFunctionSkillForm((prev) => ({ ...prev, skillId: e.target.value }))}
                  fullWidth
                >
                  <MenuItem value="">Select skill</MenuItem>
                  {skillOptions.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.code} - {item.name}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  label="Type"
                  value={functionSkillForm.type}
                  onChange={(e) =>
                    setFunctionSkillForm((prev) => ({ ...prev, type: e.target.value as FunctionSkillType }))
                  }
                  fullWidth
                >
                  {FUNCTION_SKILL_TYPE_OPTIONS.map((item) => (
                    <MenuItem key={item} value={item}>
                      {formatFunctionSkillType(item)}
                    </MenuItem>
                  ))}
                </TextField>

                <Button variant="contained" onClick={handleCreateFunctionSkill} disabled={createFunctionSkillMutation.isPending}>
                  {createFunctionSkillMutation.isPending ? 'Creating...' : 'Add Mapping'}
                </Button>
              </Stack>
            </Card>

            <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={1} justifyContent="space-between" alignItems={{ md: 'center' }}>
                  <Box>
                    <Typography variant="h5" fontWeight={700}>
                      Browse Mappings
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Maintain role-skill links and adjust classification without touching raw IDs.
                    </Typography>
                  </Box>
                  <Chip label={`${functionSkillItems.length} mappings`} color="primary" variant="outlined" />
                </Stack>

                <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5}>
                  <TextField
                    label="Search"
                    placeholder="Search by function/skill code or name"
                    value={functionSkillSearch}
                    onChange={(e) => setFunctionSkillSearch(e.target.value)}
                    fullWidth
                  />
                  <TextField
                    select
                    label="Filter Job Function"
                    value={functionSkillFunctionFilter}
                    onChange={(e) => setFunctionSkillFunctionFilter(e.target.value)}
                    sx={{ minWidth: 220 }}
                  >
                    <MenuItem value="">All job functions</MenuItem>
                    {functionOptions.map((item) => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    label="Filter Skill"
                    value={functionSkillSkillFilter}
                    onChange={(e) => setFunctionSkillSkillFilter(e.target.value)}
                    sx={{ minWidth: 220 }}
                  >
                    <MenuItem value="">All skills</MenuItem>
                    {skillOptions.map((item) => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    label="Filter Type"
                    value={functionSkillTypeFilter}
                    onChange={(e) => setFunctionSkillTypeFilter(e.target.value as FunctionSkillType | '')}
                    sx={{ minWidth: 180 }}
                  >
                    <MenuItem value="">All types</MenuItem>
                    {FUNCTION_SKILL_TYPE_OPTIONS.map((item) => (
                      <MenuItem key={item} value={item}>
                        {formatFunctionSkillType(item)}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    variant="text"
                    onClick={() => {
                      setFunctionSkillSearch('');
                      setFunctionSkillFunctionFilter('');
                      setFunctionSkillSkillFilter('');
                      setFunctionSkillTypeFilter('');
                    }}
                  >
                    Clear
                  </Button>
                </Stack>

                <Divider />

                {isFunctionSkillLoading && (
                  <Stack alignItems="center" sx={{ py: 4 }}>
                    <CircularProgress />
                  </Stack>
                )}

                {isFunctionSkillError && <Alert severity="error">Failed to load function-skill mappings.</Alert>}

                {!isFunctionSkillLoading && functionSkillItems.length === 0 && (
                  <Alert severity="info">No function-skill mappings found with current filters.</Alert>
                )}

                {!isFunctionSkillLoading && functionSkillItems.length > 0 && (
                  <>
                    <Box sx={{ overflowX: 'auto' }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell sortDirection={functionSkillSortBy === 'jobFunction' ? functionSkillSortOrder : false}>
                              <TableSortLabel
                                active={functionSkillSortBy === 'jobFunction'}
                                direction={functionSkillSortBy === 'jobFunction' ? functionSkillSortOrder : 'asc'}
                                onClick={() => handleFunctionSkillSort('jobFunction')}
                              >
                                Job Function
                              </TableSortLabel>
                            </TableCell>
                            <TableCell sortDirection={functionSkillSortBy === 'skill' ? functionSkillSortOrder : false}>
                              <TableSortLabel
                                active={functionSkillSortBy === 'skill'}
                                direction={functionSkillSortBy === 'skill' ? functionSkillSortOrder : 'asc'}
                                onClick={() => handleFunctionSkillSort('skill')}
                              >
                                Skill
                              </TableSortLabel>
                            </TableCell>
                            <TableCell sortDirection={functionSkillSortBy === 'type' ? functionSkillSortOrder : false}>
                              <TableSortLabel
                                active={functionSkillSortBy === 'type'}
                                direction={functionSkillSortBy === 'type' ? functionSkillSortOrder : 'asc'}
                                onClick={() => handleFunctionSkillSort('type')}
                              >
                                Type
                              </TableSortLabel>
                            </TableCell>
                            <TableCell sortDirection={functionSkillSortBy === 'createdAt' ? functionSkillSortOrder : false}>
                              <TableSortLabel
                                active={functionSkillSortBy === 'createdAt'}
                                direction={functionSkillSortBy === 'createdAt' ? functionSkillSortOrder : 'asc'}
                                onClick={() => handleFunctionSkillSort('createdAt')}
                              >
                                Created At
                              </TableSortLabel>
                            </TableCell>
                            <TableCell align="right">Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {pagedFunctionSkillItems.map((item) => {
                            const currentType = functionSkillTypeDrafts[item.id] ?? item.type;

                            return (
                              <TableRow key={item.id} hover>
                                <TableCell>
                                  {item.jobFunction ? `${item.jobFunction.code} - ${item.jobFunction.name}` : item.functionId}
                                </TableCell>
                                <TableCell>{item.skill ? `${item.skill.code} - ${item.skill.name}` : item.skillId}</TableCell>
                                <TableCell>
                                  <TextField
                                    select
                                    size="small"
                                    value={currentType}
                                    onChange={(e) =>
                                      setFunctionSkillTypeDrafts((prev) => ({
                                        ...prev,
                                        [item.id]: e.target.value as FunctionSkillType
                                      }))
                                    }
                                    sx={{ minWidth: 150 }}
                                  >
                                    {FUNCTION_SKILL_TYPE_OPTIONS.map((type) => (
                                      <MenuItem key={type} value={type}>
                                        {formatFunctionSkillType(type)}
                                      </MenuItem>
                                    ))}
                                  </TextField>
                                </TableCell>
                                <TableCell>{formatDateTime(item.createdAt)}</TableCell>
                                <TableCell align="right" sx={{ minWidth: 250 }}>
                                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      onClick={() => handleUpdateFunctionSkillType(item)}
                                      disabled={updateFunctionSkillMutation.isPending || currentType === item.type}
                                    >
                                      Update Type
                                    </Button>
                                    <Button
                                      size="small"
                                      color="error"
                                      variant="outlined"
                                      onClick={() => setDeleteFunctionSkillTarget(item)}
                                      disabled={deleteFunctionSkillMutation.isPending}
                                    >
                                      Delete
                                    </Button>
                                  </Stack>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </Box>

                    <TablePagination
                      component="div"
                      count={sortedFunctionSkillItems.length}
                      page={functionSkillPage}
                      rowsPerPage={functionSkillRowsPerPage}
                      onPageChange={(_, nextPage) => setFunctionSkillPage(nextPage)}
                      onRowsPerPageChange={(event) => {
                        setFunctionSkillRowsPerPage(Number(event.target.value));
                        setFunctionSkillPage(0);
                      }}
                      rowsPerPageOptions={[5, 10, 25, 50]}
                    />
                  </>
                )}
              </Stack>
            </Card>
          </Box>
        </Stack>
      )}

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

      <Dialog
        open={Boolean(deleteIndustryFunctionTarget)}
        onClose={() => (deleteIndustryFunctionMutation.isPending ? null : setDeleteIndustryFunctionTarget(null))}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {deleteIndustryFunctionTarget
              ? `Delete mapping ${deleteIndustryFunctionTarget.industry?.name ?? deleteIndustryFunctionTarget.industryId} -> ${deleteIndustryFunctionTarget.jobFunction?.name ?? deleteIndustryFunctionTarget.functionId}?`
              : ''}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteIndustryFunctionTarget(null)}
            disabled={deleteIndustryFunctionMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={confirmDeleteIndustryFunction}
            disabled={deleteIndustryFunctionMutation.isPending}
          >
            {deleteIndustryFunctionMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(deleteFunctionSkillTarget)}
        onClose={() => (deleteFunctionSkillMutation.isPending ? null : setDeleteFunctionSkillTarget(null))}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {deleteFunctionSkillTarget
              ? `Delete mapping ${deleteFunctionSkillTarget.jobFunction?.name ?? deleteFunctionSkillTarget.functionId} -> ${deleteFunctionSkillTarget.skill?.name ?? deleteFunctionSkillTarget.skillId}?`
              : ''}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteFunctionSkillTarget(null)}
            disabled={deleteFunctionSkillMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={confirmDeleteFunctionSkill}
            disabled={deleteFunctionSkillMutation.isPending}
          >
            {deleteFunctionSkillMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

