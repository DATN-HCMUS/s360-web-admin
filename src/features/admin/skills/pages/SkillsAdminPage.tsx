import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDebouncedValue } from 'shared/hooks';
import { TextField } from '@mui/material';
import PageShell from 'shared/ui/components/PageShell';
import SectionCard from 'shared/ui/components/SectionCard';
import DataHealthPanel from '../components/DataHealthPanel';
import SkillTable from '../components/SkillTable';
import { dataHealthApi } from '../api/dataHealthApi';
import { skillsApi } from '../api/skillsApi';
import { adminSkillKeys } from '../model/queryKeys';
import type { SkillFilters } from '../model/types';
import { useTranslation } from 'react-i18next';

export default function SkillsAdminPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 400);

  const filters = useMemo<SkillFilters>(
    () => ({
      search: debouncedSearch.trim() || undefined
    }),
    [debouncedSearch]
  );

  const dataHealthQuery = useQuery({
    queryKey: adminSkillKeys.dataHealth(),
    queryFn: dataHealthApi.getSummary,
    retry: 1
  });

  const skillsQuery = useQuery({
    queryKey: adminSkillKeys.list(filters),
    queryFn: () => skillsApi.list(filters),
    retry: 1
  });

  return (
    <PageShell eyebrow={t("admin.skills.eyebrow")} title={t("admin.skills.title")} subtitle={t("admin.skills.subtitle")}>

      <DataHealthPanel query={dataHealthQuery} />

      <SectionCard
        title={t("admin.skills.sectionTitle")}
        description="Nền tảng tra cứu trước khi kích hoạt quy trình chỉnh sửa."
        actions={
          <TextField
            label={t("admin.skills.searchPlaceholder")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            size="small"
            sx={{ minWidth: { xs: '100%', md: 280 } }}
          />
        }
      >
        <SkillTable query={skillsQuery} />
      </SectionCard>
    </PageShell>
  );
}
