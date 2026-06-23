import { useEffect, useMemo, useState } from 'react';
import { parseApiError } from 'shared/api/error';
import { notifyError, notifySuccess } from 'utils/notification';
import {
  useCreateFunctionSkillMapping,
  useCreateIndustryFunctionMapping,
  useDeleteFunctionSkillMapping,
  useDeleteIndustryFunctionMapping,
  useUpdateFunctionSkillMapping
} from '../index';
import type { AdminFunctionSkillMapping, AdminIndustryFunctionMapping, AdminMasterDataItem, FunctionSkillType } from '../index';

export type StudioSkillFilterMode = 'all' | 'linked' | 'unlinked';

interface Params {
  industryOptions: AdminMasterDataItem[];
  functionOptions: AdminMasterDataItem[];
  skillOptions: AdminMasterDataItem[];
  /** All industry-function mappings (unfiltered, for accurate linked-state display) */
  allIndustryFunctionItems: AdminIndustryFunctionMapping[];
  /** All function-skill mappings (unfiltered) */
  allFunctionSkillItems: AdminFunctionSkillMapping[];
  isIndustryFunctionMutating: boolean;
  isFunctionSkillMutating: boolean;
  isIndustryFunctionLoading: boolean;
  isIndustryFunctionError: boolean;
  isFunctionSkillLoading: boolean;
  isFunctionSkillError: boolean;
}

export function useTaxonomyStudio({
  industryOptions,
  functionOptions,
  skillOptions,
  allIndustryFunctionItems,
  allFunctionSkillItems,
  isIndustryFunctionMutating,
  isFunctionSkillMutating,
  isIndustryFunctionLoading,
  isIndustryFunctionError,
  isFunctionSkillLoading,
  isFunctionSkillError
}: Params) {
  const [studioIndustryId, setStudioIndustryId] = useState('');
  const [studioFunctionId, setStudioFunctionId] = useState('');
  const [industrySearch, setIndustrySearch] = useState('');
  const [functionSearch, setFunctionSearch] = useState('');
  const [skillSearch, setSkillSearch] = useState('');
  const [skillFilterMode, setSkillFilterMode] = useState<StudioSkillFilterMode>('all');

  const createIndustryFunctionMutation = useCreateIndustryFunctionMapping();
  const deleteIndustryFunctionMutation = useDeleteIndustryFunctionMapping();
  const createFunctionSkillMutation = useCreateFunctionSkillMapping();
  const updateFunctionSkillMutation = useUpdateFunctionSkillMapping();
  const deleteFunctionSkillMutation = useDeleteFunctionSkillMapping();

  // Build linked-function-ids map from ALL (unfiltered) IF items
  const linkedFunctionIdsByIndustry = useMemo(() => {
    const map = new Map<string, Set<string>>();
    allIndustryFunctionItems.forEach((item) => {
      if (!map.has(item.industryId)) map.set(item.industryId, new Set());
      map.get(item.industryId)!.add(item.functionId);
    });
    return map;
  }, [allIndustryFunctionItems]);

  const industryMappingCountByIndustry = useMemo(() => {
    const counts = new Map<string, number>();
    allIndustryFunctionItems.forEach((item) => {
      counts.set(item.industryId, (counts.get(item.industryId) ?? 0) + 1);
    });
    return counts;
  }, [allIndustryFunctionItems]);

  const skillMappingCountByFunction = useMemo(() => {
    const counts = new Map<string, { total: number; core: number; support: number }>();
    allFunctionSkillItems.forEach((item) => {
      if (!counts.has(item.functionId)) counts.set(item.functionId, { total: 0, core: 0, support: 0 });
      const c = counts.get(item.functionId)!;
      c.total += 1;
      if (item.type === 'core') c.core += 1;
      else c.support += 1;
    });
    return counts;
  }, [allFunctionSkillItems]);

  const linkedFunctionIdsForIndustry = useMemo(
    () => linkedFunctionIdsByIndustry.get(studioIndustryId) ?? new Set<string>(),
    [linkedFunctionIdsByIndustry, studioIndustryId]
  );

  const selectedIndustry = useMemo(
    () => industryOptions.find((i) => i.id === studioIndustryId) ?? null,
    [industryOptions, studioIndustryId]
  );

  const selectedFunction = useMemo(
    () => functionOptions.find((f) => f.id === studioFunctionId) ?? null,
    [functionOptions, studioFunctionId]
  );

  const filteredIndustries = useMemo(() => {
    const kw = industrySearch.trim().toLowerCase();
    return kw ? industryOptions.filter((i) => `${i.code} ${i.name}`.toLowerCase().includes(kw)) : industryOptions;
  }, [industryOptions, industrySearch]);

  const filteredFunctions = useMemo(() => {
    const kw = functionSearch.trim().toLowerCase();
    return kw ? functionOptions.filter((f) => `${f.code} ${f.name}`.toLowerCase().includes(kw)) : functionOptions;
  }, [functionOptions, functionSearch]);

  const selectedFunctionSkills = useMemo(
    () => allFunctionSkillItems.filter((i) => i.functionId === studioFunctionId),
    [allFunctionSkillItems, studioFunctionId]
  );

  const skillMappingBySkillId = useMemo(() => {
    const map = new Map<string, AdminFunctionSkillMapping>();
    selectedFunctionSkills.forEach((i) => map.set(i.skillId, i));
    return map;
  }, [selectedFunctionSkills]);

  const coreSkills = useMemo(() => selectedFunctionSkills.filter((i) => i.type === 'core'), [selectedFunctionSkills]);
  const supportSkills = useMemo(() => selectedFunctionSkills.filter((i) => i.type === 'support'), [selectedFunctionSkills]);

  const visibleSkills = useMemo(() => {
    const kw = skillSearch.trim().toLowerCase();
    return skillOptions
      .filter((item) => {
        if (kw && !`${item.code} ${item.name}`.toLowerCase().includes(kw)) return false;
        const isLinked = skillMappingBySkillId.has(item.id);
        if (skillFilterMode === 'linked') return isLinked;
        if (skillFilterMode === 'unlinked') return !isLinked;
        return true;
      })
      .slice(0, 120);
  }, [skillOptions, skillSearch, skillFilterMode, skillMappingBySkillId]);

  // Auto-select first industry on load
  useEffect(() => {
    if (!studioIndustryId && industryOptions.length > 0) {
      setStudioIndustryId(industryOptions[0].id);
    }
  }, [studioIndustryId, industryOptions]);

  // Auto-select first linked function when industry changes
  useEffect(() => {
    if (!studioIndustryId) return;
    const linked = linkedFunctionIdsByIndustry.get(studioIndustryId) ?? new Set<string>();
    if (linked.size === 0) {
      if (studioFunctionId) setStudioFunctionId('');
      return;
    }
    if (!studioFunctionId || !linked.has(studioFunctionId)) {
      setStudioFunctionId(Array.from(linked)[0]);
    }
  }, [studioIndustryId, studioFunctionId, linkedFunctionIdsByIndustry]);

  const handleToggleIndustryFunctionLink = async (functionId: string) => {
    if (!studioIndustryId) {
      notifyError('Vui lòng chọn ngành nghề trước.');
      return;
    }
    const existing = allIndustryFunctionItems.find((item) => item.industryId === studioIndustryId && item.functionId === functionId);
    try {
      if (existing) {
        await deleteIndustryFunctionMutation.mutateAsync(existing.id);
        notifySuccess('Đã gỡ liên kết vị trí khỏi ngành nghề.');
        if (studioFunctionId === functionId) setStudioFunctionId('');
        return;
      }
      await createIndustryFunctionMutation.mutateAsync({ industryId: studioIndustryId, functionId });
      notifySuccess('Đã liên kết vị trí vào ngành nghề.');
      setStudioFunctionId(functionId);
    } catch (error) {
      notifyError(parseApiError(error, 'Không thể cập nhật liên kết ngành nghề - vị trí công việc.').message);
    }
  };

  const handleApplyStudioSkillType = async (skillId: string, nextType: FunctionSkillType | null) => {
    if (!studioFunctionId) {
      notifyError('Vui lòng chọn một vị trí đã liên kết trước.');
      return;
    }
    const existing = skillMappingBySkillId.get(skillId);
    try {
      if (nextType === null) {
        if (!existing) return;
        await deleteFunctionSkillMutation.mutateAsync(existing.id);
        notifySuccess('Đã gỡ kỹ năng khỏi vị trí công việc.');
        return;
      }
      if (!existing) {
        await createFunctionSkillMutation.mutateAsync({ functionId: studioFunctionId, skillId, type: nextType });
        notifySuccess('Đã liên kết kỹ năng với vị trí công việc.');
        return;
      }
      if (existing.type === nextType) return;
      await updateFunctionSkillMutation.mutateAsync({ id: existing.id, type: nextType });
      notifySuccess('Đã cập nhật loại kỹ năng.');
    } catch (error) {
      notifyError(parseApiError(error, 'Không thể cập nhật liên kết vị trí công việc - kỹ năng.').message);
    }
  };

  const isMutating =
    isIndustryFunctionMutating ||
    isFunctionSkillMutating ||
    createIndustryFunctionMutation.isPending ||
    deleteIndustryFunctionMutation.isPending ||
    createFunctionSkillMutation.isPending ||
    updateFunctionSkillMutation.isPending ||
    deleteFunctionSkillMutation.isPending;

  return {
    studioIndustryId,
    setStudioIndustryId,
    studioFunctionId,
    setStudioFunctionId,
    industrySearch,
    setIndustrySearch,
    functionSearch,
    setFunctionSearch,
    skillSearch,
    setSkillSearch,
    skillFilterMode,
    setSkillFilterMode,
    selectedIndustry,
    selectedFunction,
    filteredIndustries,
    filteredFunctions,
    visibleSkills,
    linkedFunctionIdsForIndustry,
    industryMappingCountByIndustry,
    skillMappingCountByFunction,
    skillMappingBySkillId,
    coreSkillsCount: coreSkills.length,
    supportSkillsCount: supportSkills.length,
    isMutating,
    isIndustryFunctionLoading,
    isIndustryFunctionError,
    isFunctionSkillLoading,
    isFunctionSkillError,
    handleToggleIndustryFunctionLink,
    handleApplyStudioSkillType
  };
}
