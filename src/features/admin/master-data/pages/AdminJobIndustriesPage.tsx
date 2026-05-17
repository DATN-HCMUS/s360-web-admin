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
  IconButton,
  InputAdornment,
  LinearProgress,
  MenuItem,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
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
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogItem, setEditDialogItem] = useState<AdminMasterDataItem | null>(null);
  const [editForm, setEditForm] = useState<Partial<AdminMasterDataItem>>({});
  const [deactivateTarget, setDeactivateTarget] = useState<{
    item: AdminMasterDataItem;
    singular: string;
  } | null>(null);
  const [industryFunctionSearch, setIndustryFunctionSearch] = useState('');
  const [industryFunctionIndustryFilter, setIndustryFunctionIndustryFilter] = useState('');
  const [industryFunctionFunctionFilter, setIndustryFunctionFunctionFilter] = useState('');
  const [industryFunctionForm, setIndustryFunctionForm] = useState(defaultIndustryFunctionForm);
  const [addIFDialogOpen, setAddIFDialogOpen] = useState(false);
  const [deleteIndustryFunctionTarget, setDeleteIndustryFunctionTarget] = useState<AdminIndustryFunctionMapping | null>(null);
  const [functionSkillSearch, setFunctionSkillSearch] = useState('');
  const [functionSkillFunctionFilter, setFunctionSkillFunctionFilter] = useState('');
  const [functionSkillSkillFilter, setFunctionSkillSkillFilter] = useState('');
  const [functionSkillTypeFilter, setFunctionSkillTypeFilter] = useState<FunctionSkillType | ''>('');
  const [functionSkillForm, setFunctionSkillForm] = useState(defaultFunctionSkillForm);
  const [addFSDialogOpen, setAddFSDialogOpen] = useState(false);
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
  const [studioIndustrySearch, setStudioIndustrySearch] = useState('');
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

  const filteredStudioIndustries = useMemo(() => {
    const keyword = studioIndustrySearch.trim().toLowerCase();
    if (!keyword) return industryOptions;
    return industryOptions.filter((item) =>
      `${item.code} ${item.name}`.toLowerCase().includes(keyword)
    );
  }, [industryOptions, studioIndustrySearch]);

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
    setEditDialogItem(null);
    setEditForm({});
    setCreateDialogOpen(false);
    setCreateForm(defaultCreateForm);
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
      setCreateDialogOpen(false);
    } catch {
      notifyError(`Failed to create ${resourceMeta.singular.toLowerCase()}.`);
    }
  };

  const openEdit = (item: AdminMasterDataItem) => {
    setEditDialogItem(item);
    setEditForm({
      code: item.code,
      name: item.name,
      description: item.description ?? '',
      status: item.status
    });
  };

  const closeEdit = () => {
    setEditDialogItem(null);
    setEditForm({});
  };

  const saveEdit = async () => {
    if (!editDialogItem) return;
    if (!editForm.code?.toString().trim() || !editForm.name?.toString().trim()) {
      notifyError('Code and name are required.');
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: editDialogItem.id,
        code: editForm.code?.toString(),
        name: editForm.name?.toString(),
        description: resourceMeta.supportsDescription ? editForm.description?.toString() : undefined,
        status: editForm.status as MasterDataStatus | undefined
      });
      notifySuccess(`${resourceMeta.singular} updated.`);
      closeEdit();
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
      setAddIFDialogOpen(false);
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
      setAddFSDialogOpen(false);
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
        '& .MuiOutlinedInput-root': { borderRadius: UI_RADIUS.control },
        '& .MuiButton-root': { borderRadius: UI_RADIUS.control },
        '& .MuiChip-root': { borderRadius: UI_RADIUS.control }
      }}
    >
      {/* â”€â”€ Page Header â”€â”€ */}
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1.5}>
        <Box>
          <Typography variant="h3" fontWeight={700}>
            Master Data
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            Manage catalogs, taxonomy mappings and lifecycle status.
          </Typography>
        </Box>
        {isMasterDataTab && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setCreateForm(defaultCreateForm);
              setCreateDialogOpen(true);
            }}
          >
            Add {resourceMeta.singular}
          </Button>
        )}
      </Stack>

      {/* â”€â”€ Tab Navigation â”€â”€ */}
      <Card variant="outlined" sx={{ borderRadius: UI_RADIUS.panel }}>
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

      {/* â”€â”€ Master Data Catalog Tabs â”€â”€ */}
      {isMasterDataTab && (
        <>
          {/* Stats Row */}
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
            <SummaryCard label="Total Records" value={masterDataSummary.total} helper={`All ${resourceMeta.plural.toLowerCase()}`} />
            <SummaryCard label="Active" value={masterDataSummary.active} helper="In operational use" />
            <SummaryCard label="Inactive" value={masterDataSummary.inactive} helper="Hidden from assignments" />
            <SummaryCard label="Deprecated" value={masterDataSummary.deprecated} helper="Scheduled for replacement" />
          </Box>

          {/* Active coverage bar */}
          <Card variant="outlined" sx={{ px: 2.5, py: 2, borderRadius: UI_RADIUS.panel }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Active coverage
              </Typography>
              <Typography variant="body2" fontWeight={700}>
                {masterDataSummary.activeRate}%
              </Typography>
            </Stack>
            <LinearProgress variant="determinate" value={masterDataSummary.activeRate} sx={{ borderRadius: UI_RADIUS.pill }} />
          </Card>

          {/* Table Card */}
          <Card variant="outlined" sx={{ borderRadius: UI_RADIUS.panel }}>
            {/* Filter Bar */}
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={1.5}
              sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}
              alignItems={{ md: 'center' }}
            >
              <TextField
                placeholder="Search code or name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                size="small"
                sx={{ flex: 1 }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                      </InputAdornment>
                    ),
                    endAdornment: search ? (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={() => setSearch('')}>
                          <ClearIcon fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ) : null
                  }
                }}
              />
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <Chip
                  label="All"
                  clickable
                  size="small"
                  variant={statusFilter === '' ? 'filled' : 'outlined'}
                  color={statusFilter === '' ? 'primary' : 'default'}
                  onClick={() => setStatusFilter('')}
                />
                {STATUS_OPTIONS.map((s) => (
                  <Chip
                    key={s}
                    label={formatStatus(s)}
                    clickable
                    size="small"
                    variant={statusFilter === s ? 'filled' : 'outlined'}
                    color={statusFilter === s ? statusColor(s) : 'default'}
                    onClick={() => setStatusFilter(s)}
                  />
                ))}
              </Stack>
              <Chip label={`${items.length} records`} color="primary" variant="outlined" size="small" />
            </Stack>

            {/* Table */}
            {isLoading && (
              <Stack alignItems="center" sx={{ py: 6 }}>
                <CircularProgress />
              </Stack>
            )}
            {isError && <Alert severity="error" sx={{ m: 2 }}>Failed to load {resourceMeta.plural.toLowerCase()}.</Alert>}
            {!isLoading && items.length === 0 && (
              <Alert severity="info" sx={{ m: 2 }}>No {resourceMeta.plural.toLowerCase()} found for the current filters.</Alert>
            )}
            {!isLoading && items.length > 0 && (
              <TableContainer>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Code</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                      {resourceMeta.supportsDescription && <TableCell sx={{ fontWeight: 700 }}>Description</TableCell>}
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Updated</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.id} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600} sx={{ fontFamily: 'monospace' }}>
                            {item.code}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{item.name}</Typography>
                        </TableCell>
                        {resourceMeta.supportsDescription && (
                          <TableCell sx={{ maxWidth: 280 }}>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                maxWidth: 280
                              }}
                            >
                              {item.description || ''}
                            </Typography>
                          </TableCell>
                        )}
                        <TableCell>
                          <Chip size="small" label={formatStatus(item.status)} color={statusColor(item.status)} />
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" color="text.secondary">
                            {formatDateTime(item.updatedAt)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                            <Tooltip title="Edit">
                              <IconButton size="small" onClick={() => openEdit(item)}>
                                <EditOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title={item.status === 'inactive' ? 'Already inactive' : 'Deactivate'}>
                              <span>
                                <IconButton
                                  size="small"
                                  color="warning"
                                  onClick={() => requestDeactivate(item)}
                                  disabled={deactivateMutation.isPending || item.status === 'inactive'}
                                >
                                  <BlockOutlinedIcon fontSize="small" />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Card>
        </>
      )}

      {/* -- Taxonomy Studio Tab -- */}
      {activeTab === 'taxonomy-studio' && (
        <Stack spacing={2}>
          {/* Compact stats bar */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, minmax(0, 1fr))' },
              gap: 1.5
            }}
          >
            <SummaryCard label="Industries" value={industryOptions.length} helper="Active catalogs" />
            <SummaryCard label="Functions" value={functionOptions.length} helper="Active functions" />
            <SummaryCard label="Skills" value={skillOptions.length} helper="Active skills" />
            <SummaryCard
              label="Industry Coverage"
              value={`${industryFunctionSummary.industryCoverage}%`}
              helper="Industries with 1+ function"
            />
          </Box>

          {/* Workflow hint */}
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip size="small" label="1 · Pick Industry" variant="outlined" />
            <Typography variant="caption" color="text.secondary">→</Typography>
            <Chip size="small" label="2 · Link Functions" variant="outlined" />
            <Typography variant="caption" color="text.secondary">→</Typography>
            <Chip size="small" label="3 · Assign Skills" variant="outlined" />
          </Stack>

          {/* Three-panel workspace */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                lg: '260px 1fr',
                xl: '260px 1fr 1fr'
              },
              gap: 2,
              alignItems: 'start'
            }}
          >
            {/* Panel 1: Industry picker */}
            <Card
              variant="outlined"
              sx={{ borderRadius: UI_RADIUS.panel, overflow: 'hidden', position: 'sticky', top: 80 }}
            >
              <Box sx={{ px: 2, pt: 1.5, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="overline" sx={{ fontSize: 10, letterSpacing: 1, color: 'text.secondary' }}>
                  Step 1
                </Typography>
                <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.2, mb: 1 }}>
                  Industry
                </Typography>
                <TextField
                  placeholder="Search..."
                  value={studioIndustrySearch}
                  onChange={(e) => setStudioIndustrySearch(e.target.value)}
                  size="small"
                  fullWidth
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                        </InputAdornment>
                      ),
                      endAdornment: studioIndustrySearch ? (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setStudioIndustrySearch('')}>
                            <ClearIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                        </InputAdornment>
                      ) : null
                    }
                  }}
                />
              </Box>

              <Box sx={{ maxHeight: 480, overflowY: 'auto' }}>
                {filteredStudioIndustries.length === 0 && (
                  <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 2 }}>
                    No industries match.
                  </Typography>
                )}
                {filteredStudioIndustries.map((item) => {
                  const mappingCount = industryMappingCountByIndustry.get(item.id) ?? 0;
                  const isSelected = item.id === studioIndustryId;

                  return (
                    <Box
                      key={item.id}
                      onClick={() => setStudioIndustryId(item.id)}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        px: 1.5,
                        py: 0.9,
                        cursor: 'pointer',
                        borderLeft: '3px solid',
                        borderLeftColor: isSelected ? 'primary.main' : 'transparent',
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        bgcolor: isSelected ? 'primary.50' : 'transparent',
                        transition: 'background 0.12s, border-color 0.12s',
                        '&:hover': { bgcolor: isSelected ? 'primary.50' : 'action.hover' },
                        '&:last-child': { borderBottom: 'none' }
                      }}
                    >
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          variant="body2"
                          fontWeight={isSelected ? 700 : 400}
                          noWrap
                          color={isSelected ? 'primary.main' : 'text.primary'}
                        >
                          {item.name}
                        </Typography>
                        <Typography variant="caption" color="text.disabled" noWrap>
                          {item.code}
                        </Typography>
                      </Box>
                      <Chip
                        size="small"
                        label={mappingCount}
                        color={mappingCount > 0 ? 'success' : 'default'}
                        variant={isSelected ? 'filled' : 'outlined'}
                        sx={{ flexShrink: 0, height: 20, fontSize: 11 }}
                      />
                    </Box>
                  );
                })}
              </Box>
            </Card>

            {/* Panel 2: Functions for selected industry */}
            <Card variant="outlined" sx={{ borderRadius: UI_RADIUS.panel, overflow: 'hidden' }}>
              <Box sx={{ px: 2, pt: 1.5, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="overline" sx={{ fontSize: 10, letterSpacing: 1, color: 'text.secondary' }}>
                  Step 2
                </Typography>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                    Functions
                  </Typography>
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <Chip
                      size="small"
                      label={`${linkedFunctionIdsForStudioIndustry.size} linked`}
                      color={linkedFunctionIdsForStudioIndustry.size > 0 ? 'success' : 'default'}
                      variant="outlined"
                      sx={{ height: 22, fontSize: 11 }}
                    />
                    <Chip
                      size="small"
                      label={`${functionOptions.length - linkedFunctionIdsForStudioIndustry.size} free`}
                      variant="outlined"
                      sx={{ height: 22, fontSize: 11 }}
                    />
                  </Stack>
                </Stack>
                {selectedStudioIndustry ? (
                  <Typography variant="caption" color="text.secondary" noWrap>
                    {selectedStudioIndustry.name}
                  </Typography>
                ) : (
                  <Typography variant="caption" color="text.disabled">
                    Pick an industry first
                  </Typography>
                )}
              </Box>

              <Box sx={{ px: 2, py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <TextField
                  placeholder="Search functions..."
                  value={studioFunctionSearch}
                  onChange={(e) => setStudioFunctionSearch(e.target.value)}
                  size="small"
                  fullWidth
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                        </InputAdornment>
                      ),
                      endAdornment: studioFunctionSearch ? (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setStudioFunctionSearch('')}>
                            <ClearIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                        </InputAdornment>
                      ) : null
                    }
                  }}
                />
              </Box>

              {isIndustryFunctionLoading && (
                <Stack alignItems="center" sx={{ py: 5 }}>
                  <CircularProgress size={24} />
                </Stack>
              )}
              {isIndustryFunctionError && (
                <Alert severity="error" sx={{ m: 1.5 }}>
                  Failed to load mappings.
                </Alert>
              )}

              {!isIndustryFunctionLoading && (
                <Box sx={{ maxHeight: 520, overflowY: 'auto' }}>
                  {filteredStudioFunctions.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 2 }}>
                      No functions match.
                    </Typography>
                  )}
                  {filteredStudioFunctions.map((item) => {
                    const isLinked = linkedFunctionIdsForStudioIndustry.has(item.id);
                    const isFocused = studioFunctionId === item.id;
                    const skillStats = skillMappingCountByFunction.get(item.id) ?? { total: 0, core: 0, support: 0 };

                    return (
                      <Box
                        key={item.id}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          px: 1.5,
                          py: 0.9,
                          borderLeft: '3px solid',
                          borderLeftColor: isFocused
                            ? 'primary.main'
                            : isLinked
                              ? 'success.main'
                              : 'transparent',
                          borderBottom: '1px solid',
                          borderColor: 'divider',
                          bgcolor: isFocused ? 'primary.50' : 'transparent',
                          transition: 'background 0.12s, border-color 0.12s',
                          '&:hover': { bgcolor: isFocused ? 'primary.50' : 'action.hover' },
                          '&:last-child': { borderBottom: 'none' }
                        }}
                      >
                        <Box
                          sx={{ flex: 1, minWidth: 0, cursor: isLinked ? 'pointer' : 'default' }}
                          onClick={() => isLinked && setStudioFunctionId(item.id)}
                        >
                          <Typography
                            variant="body2"
                            fontWeight={isFocused ? 700 : isLinked ? 500 : 400}
                            noWrap
                            color={isLinked ? 'text.primary' : 'text.disabled'}
                          >
                            {item.name}
                          </Typography>
                          <Typography variant="caption" color="text.disabled" noWrap>
                            {item.code}
                          </Typography>
                        </Box>

                        {isLinked && skillStats.total > 0 && (
                          <Stack direction="row" spacing={0.4} flexShrink={0}>
                            <Chip
                              size="small"
                              label={`${skillStats.core}C`}
                              color="success"
                              variant="outlined"
                              sx={{ height: 18, fontSize: 10, px: 0 }}
                            />
                            <Chip
                              size="small"
                              label={`${skillStats.support}S`}
                              color="info"
                              variant="outlined"
                              sx={{ height: 18, fontSize: 10, px: 0 }}
                            />
                          </Stack>
                        )}

                        <Tooltip title={isLinked ? 'Unlink from industry' : 'Link to industry'}>
                          <IconButton
                            size="small"
                            color={isLinked ? 'error' : 'success'}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleIndustryFunctionLink(item.id);
                            }}
                            disabled={isIndustryFunctionMutating}
                            sx={{ flexShrink: 0 }}
                          >
                            {isLinked ? (
                              <LinkOffIcon sx={{ fontSize: 16 }} />
                            ) : (
                              <LinkIcon sx={{ fontSize: 16 }} />
                            )}
                          </IconButton>
                        </Tooltip>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </Card>

            {/* Panel 3: Skills for selected function */}
            <Card variant="outlined" sx={{ borderRadius: UI_RADIUS.panel, overflow: 'hidden' }}>
              <Box sx={{ px: 2, pt: 1.5, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="overline" sx={{ fontSize: 10, letterSpacing: 1, color: 'text.secondary' }}>
                  Step 3
                </Typography>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                    Skills
                  </Typography>
                  {studioFunctionId && (
                    <Stack direction="row" spacing={0.75}>
                      <Chip
                        size="small"
                        label={`${studioCoreSkills.length} core`}
                        color="success"
                        variant="outlined"
                        sx={{ height: 22, fontSize: 11 }}
                      />
                      <Chip
                        size="small"
                        label={`${studioSupportSkills.length} support`}
                        color="info"
                        variant="outlined"
                        sx={{ height: 22, fontSize: 11 }}
                      />
                    </Stack>
                  )}
                </Stack>
                {selectedStudioFunction ? (
                  <Typography variant="caption" color="text.secondary" noWrap>
                    {selectedStudioIndustry?.name} {'\u2192'} {selectedStudioFunction.name}
                  </Typography>
                ) : (
                  <Typography variant="caption" color="text.disabled">
                    Click a linked function to assign skills
                  </Typography>
                )}
              </Box>

              {!studioFunctionId ? (
                <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ py: 8, px: 3 }}>
                  <LinkIcon sx={{ fontSize: 40, color: 'text.disabled' }} />
                  <Typography variant="body2" color="text.secondary" textAlign="center">
                    Select a linked function from Step 2 to assign Core and Support skills.
                  </Typography>
                </Stack>
              ) : (
                <>
                  <Box sx={{ px: 2, py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Stack spacing={1}>
                      <TextField
                        placeholder="Search skills..."
                        value={studioSkillSearch}
                        onChange={(e) => setStudioSkillSearch(e.target.value)}
                        size="small"
                        fullWidth
                        slotProps={{
                          input: {
                            startAdornment: (
                              <InputAdornment position="start">
                                <SearchIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                              </InputAdornment>
                            ),
                            endAdornment: studioSkillSearch ? (
                              <InputAdornment position="end">
                                <IconButton size="small" onClick={() => setStudioSkillSearch('')}>
                                  <ClearIcon sx={{ fontSize: 14 }} />
                                </IconButton>
                              </InputAdornment>
                            ) : null
                          }
                        }}
                      />
                      <ToggleButtonGroup
                        size="small"
                        exclusive
                        value={studioSkillFilterMode}
                        onChange={(_, val) => val && setStudioSkillFilterMode(val)}
                        sx={{ '& .MuiToggleButton-root': { py: 0.3, px: 1.5, fontSize: 12 } }}
                      >
                        <ToggleButton value="all">All</ToggleButton>
                        <ToggleButton value="linked">Core / Support</ToggleButton>
                        <ToggleButton value="unlinked">Unlinked</ToggleButton>
                      </ToggleButtonGroup>
                    </Stack>
                  </Box>

                  {isFunctionSkillLoading && (
                    <Stack alignItems="center" sx={{ py: 5 }}>
                      <CircularProgress size={24} />
                    </Stack>
                  )}
                  {isFunctionSkillError && (
                    <Alert severity="error" sx={{ m: 1.5 }}>
                      Failed to load mappings.
                    </Alert>
                  )}

                  {!isFunctionSkillLoading && (
                    <Box sx={{ maxHeight: 520, overflowY: 'auto' }}>
                      {studioVisibleSkills.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 2 }}>
                          No skills match the current filter.
                        </Typography>
                      )}
                      {studioVisibleSkills.map((skill, index) => {
                        const mapped = selectedStudioFunctionSkillBySkillId.get(skill.id);
                        const currentType = mapped?.type ?? null;

                        return (
                          <Box
                            key={skill.id}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1.5,
                              px: 1.5,
                              py: 0.75,
                              borderLeft: '3px solid',
                              borderLeftColor:
                                currentType === 'core'
                                  ? 'success.main'
                                  : currentType === 'support'
                                    ? 'info.main'
                                    : 'transparent',
                              borderBottom:
                                index === studioVisibleSkills.length - 1 ? 'none' : '1px solid',
                              borderColor: 'divider',
                              transition: 'border-color 0.12s'
                            }}
                          >
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                variant="body2"
                                fontWeight={currentType ? 600 : 400}
                                noWrap
                                color={currentType ? 'text.primary' : 'text.secondary'}
                              >
                                {skill.name}
                              </Typography>
                              <Typography variant="caption" color="text.disabled" noWrap>
                                {skill.code}
                              </Typography>
                            </Box>

                            <ToggleButtonGroup
                              size="small"
                              exclusive
                              value={currentType}
                              onChange={(_, newType) =>
                                handleApplyStudioSkillType(
                                  skill.id,
                                  newType as FunctionSkillType | null
                                )
                              }
                              disabled={isFunctionSkillMutating}
                              sx={{
                                flexShrink: 0,
                                '& .MuiToggleButton-root': { py: 0.3, px: 1.25, fontSize: 11 },
                                '& .MuiToggleButton-root.Mui-selected[value="core"]': {
                                  bgcolor: 'success.main',
                                  color: '#fff',
                                  '&:hover': { bgcolor: 'success.dark' }
                                },
                                '& .MuiToggleButton-root.Mui-selected[value="support"]': {
                                  bgcolor: 'info.main',
                                  color: '#fff',
                                  '&:hover': { bgcolor: 'info.dark' }
                                }
                              }}
                            >
                              <ToggleButton value="core">Core</ToggleButton>
                              <ToggleButton value="support">Support</ToggleButton>
                            </ToggleButtonGroup>
                          </Box>
                        );
                      })}
                    </Box>
                  )}

                  {skillOptions.length > studioVisibleSkills.length && (
                    <Box sx={{ px: 2, py: 0.75, borderTop: '1px solid', borderColor: 'divider' }}>
                      <Typography variant="caption" color="text.disabled">
                        Showing {studioVisibleSkills.length} of {skillOptions.length} — search to narrow results
                      </Typography>
                    </Box>
                  )}
                </>
              )}
            </Card>
          </Box>
        </Stack>
      )}

      {/* -- Industry-Function Mapping Tab -- */}
      {activeTab === 'industry-functions' && (
        <Stack spacing={2.5}>
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
            <Stack spacing={2.5}>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1}>
                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    Industry — Function Mappings
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Track taxonomy coverage and manage industry-to-function links.
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setIndustryFunctionForm(defaultIndustryFunctionForm);
                    setAddIFDialogOpen(true);
                  }}
                >
                  Add Mapping
                </Button>
              </Stack>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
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
                <SummaryCard label="Coverage" value={`${industryFunctionSummary.industryCoverage}%`} helper="Industry side coverage" />
              </Box>

              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                    <Typography variant="caption" color="text.secondary">Industry coverage</Typography>
                    <Typography variant="caption" fontWeight={700}>{industryFunctionSummary.industryCoverage}%</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={industryFunctionSummary.industryCoverage} sx={{ borderRadius: UI_RADIUS.pill }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                    <Typography variant="caption" color="text.secondary">Function coverage</Typography>
                    <Typography variant="caption" fontWeight={700}>{industryFunctionSummary.functionCoverage}%</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={industryFunctionSummary.functionCoverage} sx={{ borderRadius: UI_RADIUS.pill }} />
                </Box>
              </Stack>
            </Stack>
          </Card>

          <Card variant="outlined" sx={{ borderRadius: UI_RADIUS.panel }}>
            <Stack
              direction={{ xs: 'column', lg: 'row' }}
              spacing={1.5}
              sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}
              alignItems={{ lg: 'center' }}
            >
              <TextField
                placeholder="Search by industry or function..."
                value={industryFunctionSearch}
                onChange={(e) => setIndustryFunctionSearch(e.target.value)}
                size="small"
                sx={{ flex: 1 }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                      </InputAdornment>
                    )
                  }
                }}
              />
              <TextField
                select
                label="Industry"
                value={industryFunctionIndustryFilter}
                onChange={(e) => setIndustryFunctionIndustryFilter(e.target.value)}
                size="small"
                sx={{ minWidth: 200 }}
              >
                <MenuItem value="">All industries</MenuItem>
                {industryOptions.map((item) => (
                  <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Job Function"
                value={industryFunctionFunctionFilter}
                onChange={(e) => setIndustryFunctionFunctionFilter(e.target.value)}
                size="small"
                sx={{ minWidth: 200 }}
              >
                <MenuItem value="">All functions</MenuItem>
                {functionOptions.map((item) => (
                  <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
                ))}
              </TextField>
              {(industryFunctionSearch || industryFunctionIndustryFilter || industryFunctionFunctionFilter) && (
                <Button
                  size="small"
                  variant="text"
                  startIcon={<ClearIcon fontSize="small" />}
                  onClick={() => {
                    setIndustryFunctionSearch('');
                    setIndustryFunctionIndustryFilter('');
                    setIndustryFunctionFunctionFilter('');
                  }}
                >
                  Clear
                </Button>
              )}
              <Chip label={`${industryFunctionItems.length} mappings`} color="primary" variant="outlined" size="small" />
            </Stack>

            {isIndustryFunctionLoading && <Stack alignItems="center" sx={{ py: 6 }}><CircularProgress /></Stack>}
            {isIndustryFunctionError && <Alert severity="error" sx={{ m: 2 }}>Failed to load industry-function mappings.</Alert>}
            {!isIndustryFunctionLoading && industryFunctionItems.length === 0 && (
              <Alert severity="info" sx={{ m: 2 }}>No mappings found with current filters.</Alert>
            )}
            {!isIndustryFunctionLoading && industryFunctionItems.length > 0 && (
              <>
                <TableContainer>
                  <Table size="small" stickyHeader>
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
                            Created
                          </TableSortLabel>
                        </TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {pagedIndustryFunctionItems.map((item) => (
                        <TableRow key={item.id} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>
                              {item.industry?.name ?? item.industryId}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {item.industry?.code ?? ''}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {item.jobFunction?.name ?? item.functionId}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {item.jobFunction?.code ?? ''}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption" color="text.secondary">
                              {formatDateTime(item.createdAt)}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip title="Delete mapping">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => setDeleteIndustryFunctionTarget(item)}
                                disabled={deleteIndustryFunctionMutation.isPending}
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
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
          </Card>
        </Stack>
      )}

      {/* -- Function-Skill Mapping Tab -- */}
      {activeTab === 'function-skills' && (
        <Stack spacing={2.5}>
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: UI_RADIUS.panel }}>
            <Stack spacing={2.5}>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1}>
                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    Function — Skill Mappings
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Core/support skill classification per job function.
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setFunctionSkillForm(defaultFunctionSkillForm);
                    setAddFSDialogOpen(true);
                  }}
                >
                  Add Mapping
                </Button>
              </Stack>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
                  gap: 1.5
                }}
              >
                <SummaryCard label="Total Mappings" value={functionSkillSummary.totalMappings} helper="Function to skill links" />
                <SummaryCard label="Core Skills" value={functionSkillSummary.coreCount} helper="Must-have skills by function" />
                <SummaryCard label="Support Skills" value={functionSkillSummary.supportCount} helper="Complementary capability set" />
                <SummaryCard
                  label="Skills Linked"
                  value={functionSkillSummary.linkedSkills}
                  helper={`Out of ${skillOptions.length} active skills`}
                />
              </Box>

              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                    <Typography variant="caption" color="text.secondary">Function coverage</Typography>
                    <Typography variant="caption" fontWeight={700}>{functionSkillSummary.functionCoverage}%</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={functionSkillSummary.functionCoverage} sx={{ borderRadius: UI_RADIUS.pill }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                    <Typography variant="caption" color="text.secondary">Skill coverage</Typography>
                    <Typography variant="caption" fontWeight={700}>{functionSkillSummary.skillCoverage}%</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={functionSkillSummary.skillCoverage} sx={{ borderRadius: UI_RADIUS.pill }} />
                </Box>
              </Stack>
            </Stack>
          </Card>

          <Card variant="outlined" sx={{ borderRadius: UI_RADIUS.panel }}>
            <Stack
              direction={{ xs: 'column', lg: 'row' }}
              spacing={1.5}
              sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}
              alignItems={{ lg: 'center' }}
            >
              <TextField
                placeholder="Search by function or skill..."
                value={functionSkillSearch}
                onChange={(e) => setFunctionSkillSearch(e.target.value)}
                size="small"
                sx={{ flex: 1 }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                      </InputAdornment>
                    )
                  }
                }}
              />
              <TextField
                select
                label="Job Function"
                value={functionSkillFunctionFilter}
                onChange={(e) => setFunctionSkillFunctionFilter(e.target.value)}
                size="small"
                sx={{ minWidth: 200 }}
              >
                <MenuItem value="">All functions</MenuItem>
                {functionOptions.map((item) => (
                  <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Skill"
                value={functionSkillSkillFilter}
                onChange={(e) => setFunctionSkillSkillFilter(e.target.value)}
                size="small"
                sx={{ minWidth: 200 }}
              >
                <MenuItem value="">All skills</MenuItem>
                {skillOptions.map((item) => (
                  <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Type"
                value={functionSkillTypeFilter}
                onChange={(e) => setFunctionSkillTypeFilter(e.target.value as FunctionSkillType | '')}
                size="small"
                sx={{ minWidth: 140 }}
              >
                <MenuItem value="">All types</MenuItem>
                {FUNCTION_SKILL_TYPE_OPTIONS.map((item) => (
                  <MenuItem key={item} value={item}>{formatFunctionSkillType(item)}</MenuItem>
                ))}
              </TextField>
              {(functionSkillSearch || functionSkillFunctionFilter || functionSkillSkillFilter || functionSkillTypeFilter) && (
                <Button
                  size="small"
                  variant="text"
                  startIcon={<ClearIcon fontSize="small" />}
                  onClick={() => {
                    setFunctionSkillSearch('');
                    setFunctionSkillFunctionFilter('');
                    setFunctionSkillSkillFilter('');
                    setFunctionSkillTypeFilter('');
                  }}
                >
                  Clear
                </Button>
              )}
              <Chip label={`${functionSkillItems.length} mappings`} color="primary" variant="outlined" size="small" />
            </Stack>

            {isFunctionSkillLoading && <Stack alignItems="center" sx={{ py: 6 }}><CircularProgress /></Stack>}
            {isFunctionSkillError && <Alert severity="error" sx={{ m: 2 }}>Failed to load function-skill mappings.</Alert>}
            {!isFunctionSkillLoading && functionSkillItems.length === 0 && (
              <Alert severity="info" sx={{ m: 2 }}>No mappings found with current filters.</Alert>
            )}
            {!isFunctionSkillLoading && functionSkillItems.length > 0 && (
              <>
                <TableContainer>
                  <Table size="small" stickyHeader>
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
                            Created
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
                              <Typography variant="body2" fontWeight={600}>
                                {item.jobFunction?.name ?? item.functionId}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {item.jobFunction?.code ?? ''}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {item.skill?.name ?? item.skillId}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {item.skill?.code ?? ''}
                              </Typography>
                            </TableCell>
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
                                sx={{ minWidth: 130 }}
                              >
                                {FUNCTION_SKILL_TYPE_OPTIONS.map((type) => (
                                  <MenuItem key={type} value={type}>
                                    {formatFunctionSkillType(type)}
                                  </MenuItem>
                                ))}
                              </TextField>
                            </TableCell>
                            <TableCell>
                              <Typography variant="caption" color="text.secondary">
                                {formatDateTime(item.createdAt)}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                                <Tooltip title={currentType === item.type ? 'Type unchanged' : 'Save type change'}>
                                  <span>
                                    <IconButton
                                      size="small"
                                      color="primary"
                                      onClick={() => handleUpdateFunctionSkillType(item)}
                                      disabled={updateFunctionSkillMutation.isPending || currentType === item.type}
                                    >
                                      <EditOutlinedIcon fontSize="small" />
                                    </IconButton>
                                  </span>
                                </Tooltip>
                                <Tooltip title="Delete mapping">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => setDeleteFunctionSkillTarget(item)}
                                    disabled={deleteFunctionSkillMutation.isPending}
                                  >
                                    <DeleteOutlineIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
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
          </Card>
        </Stack>
      )}

      {/* Create Dialog */}
      <Dialog
        open={createDialogOpen}
        onClose={() => !createMutation.isPending && setCreateDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Add {resourceMeta.singular}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              label="Code"
              value={createForm.code}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, code: e.target.value }))}
              fullWidth
              autoFocus
              helperText="Unique identifier used by downstream systems (e.g. TECH, FIN)"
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
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setCreateDialogOpen(false)} disabled={createMutation.isPending}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleCreate} disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Creating...' : `Create ${resourceMeta.singular}`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={Boolean(editDialogItem)}
        onClose={() => !updateMutation.isPending && closeEdit()}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit {resourceMeta.singular}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              label="Code"
              value={editForm.code ?? ''}
              onChange={(e) => setEditForm((prev) => ({ ...prev, code: e.target.value }))}
              fullWidth
              autoFocus
            />
            <TextField
              label="Name"
              value={editForm.name ?? ''}
              onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
              fullWidth
            />
            {resourceMeta.supportsDescription && (
              <TextField
                label="Description"
                value={editForm.description ?? ''}
                onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
                multiline
                rows={3}
                fullWidth
              />
            )}
            <TextField
              select
              label="Status"
              value={(editForm.status as MasterDataStatus) ?? ''}
              onChange={(e) => setEditForm((prev) => ({ ...prev, status: e.target.value as MasterDataStatus }))}
              fullWidth
            >
              {STATUS_OPTIONS.map((status) => (
                <MenuItem key={status} value={status}>
                  {formatStatus(status)}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closeEdit} disabled={updateMutation.isPending}>
            Cancel
          </Button>
          <Button variant="contained" onClick={saveEdit} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Deactivate Confirm Dialog */}
      <Dialog open={Boolean(deactivateTarget)} onClose={closeDeactivateDialog} fullWidth maxWidth="xs">
        <DialogTitle>Confirm Deactivation</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {deactivateTarget
              ? `Deactivate "${deactivateTarget.item.name}"? Its status will be set to INACTIVE.`
              : ''}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeactivateDialog} disabled={deactivateMutation.isPending}>Cancel</Button>
          <Button color="warning" variant="contained" onClick={confirmDeactivate} disabled={deactivateMutation.isPending}>
            {deactivateMutation.isPending ? 'Deactivating...' : 'Deactivate'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Industry-Function Mapping Dialog */}
      <Dialog
        open={addIFDialogOpen}
        onClose={() => !createIndustryFunctionMutation.isPending && setAddIFDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Add Industry — Function Mapping</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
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
                  <Stack>
                    <Typography variant="body2" fontWeight={600}>{item.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.code}</Typography>
                  </Stack>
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
                  <Stack>
                    <Typography variant="body2" fontWeight={600}>{item.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.code}</Typography>
                  </Stack>
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setAddIFDialogOpen(false)} disabled={createIndustryFunctionMutation.isPending}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleCreateIndustryFunction} disabled={createIndustryFunctionMutation.isPending}>
            {createIndustryFunctionMutation.isPending ? 'Creating...' : 'Add Mapping'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Industry-Function Confirm Dialog */}
      <Dialog
        open={Boolean(deleteIndustryFunctionTarget)}
        onClose={() => !deleteIndustryFunctionMutation.isPending && setDeleteIndustryFunctionTarget(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete Mapping</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {deleteIndustryFunctionTarget
              ? `Delete the link between "${deleteIndustryFunctionTarget.industry?.name ?? deleteIndustryFunctionTarget.industryId}" and "${deleteIndustryFunctionTarget.jobFunction?.name ?? deleteIndustryFunctionTarget.functionId}"?`
              : ''}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteIndustryFunctionTarget(null)} disabled={deleteIndustryFunctionMutation.isPending}>Cancel</Button>
          <Button color="error" variant="contained" onClick={confirmDeleteIndustryFunction} disabled={deleteIndustryFunctionMutation.isPending}>
            {deleteIndustryFunctionMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Function-Skill Mapping Dialog */}
      <Dialog
        open={addFSDialogOpen}
        onClose={() => !createFunctionSkillMutation.isPending && setAddFSDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Add Function — Skill Mapping</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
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
                  <Stack>
                    <Typography variant="body2" fontWeight={600}>{item.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.code}</Typography>
                  </Stack>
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
                  <Stack>
                    <Typography variant="body2" fontWeight={600}>{item.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.code}</Typography>
                  </Stack>
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Skill Type"
              value={functionSkillForm.type}
              onChange={(e) => setFunctionSkillForm((prev) => ({ ...prev, type: e.target.value as FunctionSkillType }))}
              fullWidth
              helperText="Core: must-have skills · Support: complementary skills"
            >
              {FUNCTION_SKILL_TYPE_OPTIONS.map((item) => (
                <MenuItem key={item} value={item}>{formatFunctionSkillType(item)}</MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setAddFSDialogOpen(false)} disabled={createFunctionSkillMutation.isPending}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleCreateFunctionSkill} disabled={createFunctionSkillMutation.isPending}>
            {createFunctionSkillMutation.isPending ? 'Creating...' : 'Add Mapping'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Function-Skill Confirm Dialog */}
      <Dialog
        open={Boolean(deleteFunctionSkillTarget)}
        onClose={() => !deleteFunctionSkillMutation.isPending && setDeleteFunctionSkillTarget(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete Mapping</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {deleteFunctionSkillTarget
              ? `Delete the link between "${deleteFunctionSkillTarget.jobFunction?.name ?? deleteFunctionSkillTarget.functionId}" and "${deleteFunctionSkillTarget.skill?.name ?? deleteFunctionSkillTarget.skillId}"?`
              : ''}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteFunctionSkillTarget(null)} disabled={deleteFunctionSkillMutation.isPending}>Cancel</Button>
          <Button color="error" variant="contained" onClick={confirmDeleteFunctionSkill} disabled={deleteFunctionSkillMutation.isPending}>
            {deleteFunctionSkillMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
