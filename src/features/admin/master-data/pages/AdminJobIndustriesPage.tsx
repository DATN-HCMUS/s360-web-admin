import { type SyntheticEvent, useMemo, useState } from 'react';
import { Box, Button, Card, Chip, Stack, Tab, Tabs, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PageShell from 'shared/ui/components/PageShell';
import MasterDataDialogs from '../components/MasterDataDialogs';
import MasterDataCatalogTab from '../components/tabs/MasterDataCatalogTab';
import IndustryFunctionMappingTab from '../components/tabs/IndustryFunctionMappingTab';
import FunctionSkillMappingTab from '../components/tabs/FunctionSkillMappingTab';
import TaxonomyIndustryPanel from '../components/TaxonomyIndustryPanel';
import TaxonomyFunctionPanel from '../components/TaxonomyFunctionPanel';
import TaxonomySkillPanel from '../components/TaxonomySkillPanel';
import SummaryMetricCard from '../components/SummaryMetricCard';
import { useMasterDataCatalog } from '../hooks/useMasterDataCatalog';
import { useIndustryFunctionMappingTab } from '../hooks/useIndustryFunctionMappingTab';
import { useFunctionSkillMappingTab } from '../hooks/useFunctionSkillMappingTab';
import { useTaxonomyStudio } from '../hooks/useTaxonomyStudio';
import { useIndustryFunctionMappings, useFunctionSkillMappings, useJobIndustries } from '../index';
import type { MasterDataResource } from '../index';
import { useTranslation } from 'react-i18next';

type MasterDataTab = MasterDataResource | 'taxonomy-studio' | 'industry-functions' | 'function-skills';

const UI_RADIUS = { panel: 4, control: 2 } as const;

export default function AdminJobIndustriesPage() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<MasterDataTab>('job-industries');

  const resourceOptions = useMemo<Array<{
    resource: MasterDataResource;
    label: string;
    singular: string;
    plural: string;
    supportsDescription: boolean;
  }>>(
    () => [
      {
        resource: 'job-industries',
        label: t('admin.masterData.tabIndustries', 'Ngành nghề'),
        singular: t('admin.masterData.singularIndustries', 'ngành nghề'),
        plural: t('admin.masterData.pluralIndustries', 'ngành nghề'),
        supportsDescription: true
      },
      {
        resource: 'job-functions',
        label: t('admin.masterData.tabFunctions', 'Vị trí công việc'),
        singular: t('admin.masterData.singularFunctions', 'vị trí công việc'),
        plural: t('admin.masterData.pluralFunctions', 'vị trí công việc'),
        supportsDescription: true
      },
      {
        resource: 'job-experience-levels',
        label: t('admin.masterData.tabExperienceLevels', 'Cấp bậc kinh nghiệm'),
        singular: t('admin.masterData.singularExperienceLevels', 'cấp bậc kinh nghiệm'),
        plural: t('admin.masterData.pluralExperienceLevels', 'cấp bậc kinh nghiệm'),
        supportsDescription: false
      },
      {
        resource: 'skills',
        label: t('admin.masterData.tabSkills', 'Kỹ năng'),
        singular: t('admin.masterData.singularSkills', 'kỹ năng'),
        plural: t('admin.masterData.pluralSkills', 'kỹ năng'),
        supportsDescription: true
      }
    ],
    [t]
  );

  const isMasterDataTab = useMemo(() => resourceOptions.some((r) => r.resource === activeTab), [activeTab, resourceOptions]);

  const activeResource = useMemo<MasterDataResource>(
    () => (isMasterDataTab ? (activeTab as MasterDataResource) : 'job-industries'),
    [activeTab, isMasterDataTab]
  );

  const resourceMeta = useMemo(() => resourceOptions.find((r) => r.resource === activeResource) ?? resourceOptions[0], [activeResource, resourceOptions]);

  // Shared option queries
  const { data: industryOptions = [] } = useJobIndustries({ status: 'active' }, 'job-industries');
  const { data: functionOptions = [] } = useJobIndustries({ status: 'active' }, 'job-functions');
  const { data: skillOptions = [] } = useJobIndustries({ status: 'active' }, 'skills');

  // Unfiltered mapping data for the taxonomy studio (separate from the tab-filtered queries)
  const { data: allIFItems = [], isLoading: isIFLoading, isError: isIFError } = useIndustryFunctionMappings({});
  const { data: allFSItems = [], isLoading: isFSLoading, isError: isFSError } = useFunctionSkillMappings({});

  const catalog = useMasterDataCatalog(activeResource, resourceMeta);
  const ifMapping = useIndustryFunctionMappingTab({ industryOptions, functionOptions });
  const fsMapping = useFunctionSkillMappingTab({ functionOptions, skillOptions });

  const studio = useTaxonomyStudio({
    industryOptions,
    functionOptions,
    skillOptions,
    allIndustryFunctionItems: allIFItems as Parameters<typeof useTaxonomyStudio>[0]['allIndustryFunctionItems'],
    allFunctionSkillItems: allFSItems,
    isIndustryFunctionMutating: ifMapping.createMutation.isPending || ifMapping.deleteMutation.isPending,
    isFunctionSkillMutating: fsMapping.createMutation.isPending || fsMapping.updateMutation.isPending || fsMapping.deleteMutation.isPending,
    isIndustryFunctionLoading: isIFLoading,
    isIndustryFunctionError: isIFError,
    isFunctionSkillLoading: isFSLoading,
    isFunctionSkillError: isFSError
  });

  const handleTabChange = (_: SyntheticEvent, value: MasterDataTab) => setActiveTab(value);

  const studioIndustryCoverage = useMemo(() => {
    const linked = new Set(allIFItems.map((i) => i.industryId));
    return industryOptions.length > 0 ? Math.round((linked.size / industryOptions.length) * 100) : 0;
  }, [allIFItems, industryOptions]);

  return (
    <PageShell
      eyebrow={t('admin.masterData.eyebrow')}
      title={t('admin.masterData.title')}
      subtitle={t('admin.masterData.subtitle')}
      actions={
        isMasterDataTab ? (
          <Button variant="contained" startIcon={<AddIcon />} onClick={catalog.openCreateDialog}>
            {t('admin.masterData.addResource', 'Thêm {{resource}}', { resource: resourceMeta.singular })}
          </Button>
        ) : null
      }
      sx={{
        '& .MuiOutlinedInput-root': { borderRadius: UI_RADIUS.control },
        '& .MuiButton-root': { borderRadius: UI_RADIUS.control },
        '& .MuiChip-root': { borderRadius: UI_RADIUS.control }
      }}
    >
      {/* Tab Navigation */}
      <Card variant="outlined" sx={{ borderRadius: UI_RADIUS.panel }}>
        <Tabs value={activeTab} onChange={handleTabChange} variant="scrollable" scrollButtons="auto" sx={{ px: 1 }}>
          {resourceOptions.map((option) => (
            <Tab key={option.resource} value={option.resource} label={option.label} />
          ))}
          <Tab value="taxonomy-studio" label={t('admin.jobIndustries.taxonomyStudio')} />
        </Tabs>
      </Card>

      {/* Master Data Catalog Tabs */}
      {isMasterDataTab && <MasterDataCatalogTab resourceMeta={resourceMeta} {...catalog} />}

      {/* Taxonomy Studio Tab */}
      {activeTab === 'taxonomy-studio' && (
        <Stack spacing={2}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.5 }}>
            <SummaryMetricCard label={t('fields.industry')} value={industryOptions.length} helper={t('admin.masterData.activeCatalog', 'Danh mục đang hoạt động')} />
            <SummaryMetricCard label={t('admin.masterData.summaryRoles')} value={functionOptions.length} helper={t('admin.masterData.activeRoles', 'Vị trí đang hoạt động')} />
            <SummaryMetricCard label={t('admin.skills.title')} value={skillOptions.length} helper={t('admin.masterData.activeSkills', 'Kỹ năng đang hoạt động')} />
            <SummaryMetricCard
              label={t('admin.masterData.summaryCoverage')}
              value={`${studioIndustryCoverage}%`}
              helper={t('admin.masterData.activeCoverage', 'Ngành nghề có từ 1 vị trí trở lên')}
            />
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip size="small" label={t('admin.masterData.step1')} variant="outlined" />
            <Typography variant="caption" color="text.secondary">
              →
            </Typography>
            <Chip size="small" label={t('admin.masterData.step2')} variant="outlined" />
            <Typography variant="caption" color="text.secondary">
              →
            </Typography>
            <Chip size="small" label={t('admin.masterData.step3', '3 · Gán kỹ năng')} variant="outlined" />
          </Stack>
          <Box
            sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '260px 1fr', xl: '260px 1fr 1fr' }, gap: 2, alignItems: 'start' }}
          >
            <TaxonomyIndustryPanel
              search={studio.industrySearch}
              onSearchChange={studio.setIndustrySearch}
              industries={studio.filteredIndustries}
              selectedIndustryId={studio.studioIndustryId}
              mappingCountByIndustry={studio.industryMappingCountByIndustry}
              onSelectIndustry={studio.setStudioIndustryId}
            />
            <TaxonomyFunctionPanel
              search={studio.functionSearch}
              onSearchChange={studio.setFunctionSearch}
              functions={studio.filteredFunctions}
              selectedIndustryName={studio.selectedIndustry?.name}
              selectedFunctionId={studio.studioFunctionId}
              linkedFunctionIds={studio.linkedFunctionIdsForIndustry}
              totalFunctionCount={functionOptions.length}
              skillStatsByFunction={studio.skillMappingCountByFunction}
              onSelectFunction={studio.setStudioFunctionId}
              onToggleLink={studio.handleToggleIndustryFunctionLink}
              isMutating={studio.isMutating}
              isLoading={studio.isIndustryFunctionLoading}
              isError={studio.isIndustryFunctionError}
            />
            <TaxonomySkillPanel
              search={studio.skillSearch}
              onSearchChange={studio.setSkillSearch}
              filterMode={studio.skillFilterMode}
              onFilterModeChange={studio.setSkillFilterMode}
              selectedFunctionId={studio.studioFunctionId}
              selectedIndustryName={studio.selectedIndustry?.name}
              selectedFunctionName={studio.selectedFunction?.name}
              coreCount={studio.coreSkillsCount}
              supportCount={studio.supportSkillsCount}
              skills={studio.visibleSkills}
              totalSkillsCount={skillOptions.length}
              skillMappingBySkillId={studio.skillMappingBySkillId}
              onApplySkillType={studio.handleApplyStudioSkillType}
              isMutating={studio.isMutating}
              isLoading={studio.isFunctionSkillLoading}
              isError={studio.isFunctionSkillError}
            />
          </Box>
        </Stack>
      )}

      {/* Industry-Function Mapping Tab */}
      {activeTab === 'industry-functions' && (
        <IndustryFunctionMappingTab industryOptions={industryOptions} functionOptions={functionOptions} {...ifMapping} />
      )}

      {/* Function-Skill Mapping Tab */}
      {activeTab === 'function-skills' && (
        <FunctionSkillMappingTab functionOptions={functionOptions} skillOptions={skillOptions} {...fsMapping} />
      )}

      {/* ─── Dialogs ─── */}
      <MasterDataDialogs
        resourceMeta={resourceMeta}
        catalog={catalog}
        ifMapping={ifMapping}
        fsMapping={fsMapping}
        industryOptions={industryOptions}
        functionOptions={functionOptions}
        skillOptions={skillOptions}
      />
    </PageShell>
  );
}
