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

export default function SkillsAdminPage() {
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
    <PageShell eyebrow="Quản trị dữ liệu" title="Kỹ năng" subtitle="Kiểm tra sẵn sàng phân loại trước khi kích hoạt quy trình quản lý kỹ năng.">

      <DataHealthPanel query={dataHealthQuery} />

      <SectionCard
        title="Danh mục kỹ năng"
        description="Nền tảng tra cứu trước khi kích hoạt quy trình chỉnh sửa."
        actions={
          <TextField
            label="Tìm kỹ năng"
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
