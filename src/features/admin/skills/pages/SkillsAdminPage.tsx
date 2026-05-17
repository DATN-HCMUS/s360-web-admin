import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, Stack, TextField, Typography } from '@mui/material';
import DataHealthPanel from '../components/DataHealthPanel';
import SkillTable from '../components/SkillTable';
import { dataHealthApi } from '../api/dataHealthApi';
import { skillsApi } from '../api/skillsApi';
import { adminSkillKeys } from '../model/queryKeys';
import type { SkillFilters } from '../model/types';

export default function SkillsAdminPage() {
  const [search, setSearch] = useState('');

  const filters = useMemo<SkillFilters>(
    () => ({
      search: search.trim() || undefined
    }),
    [search]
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
    <Stack spacing={3}>
      <Stack>
        <Typography variant="h3" fontWeight={700}>
          Skills
        </Typography>
        <Typography color="text.secondary">
          Review taxonomy readiness before enabling skill management workflows.
        </Typography>
      </Stack>

      <DataHealthPanel query={dataHealthQuery} />

      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} justifyContent="space-between">
            <Stack>
              <Typography variant="h5" fontWeight={700}>
                Skill Catalog
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Read-only foundation for search, review, and future edit workflows.
              </Typography>
            </Stack>
            <TextField
              label="Search skills"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              size="small"
              sx={{ minWidth: { xs: '100%', md: 280 } }}
            />
          </Stack>

          <SkillTable query={skillsQuery} />
        </Stack>
      </Card>
    </Stack>
  );
}
