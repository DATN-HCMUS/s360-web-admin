import { Alert, Box, Chip, CircularProgress, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import type { UseQueryResult } from '@tanstack/react-query';
import type { Skill } from '../model/types';

interface SkillTableProps {
  query: UseQueryResult<Skill[], Error>;
}

export default function SkillTable({ query }: SkillTableProps) {
  const { t } = useTranslation();
  const { data = [], isLoading, isError, error } = query;

  if (isLoading) {
    return (
      <Box sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <CircularProgress size={22} />
          <Typography color="text.secondary">{t('admin.skills.tableLoading', 'Đang tải danh sách kỹ năng...')}</Typography>
        </Stack>
      </Box>
    );
  }

  if (isError) {
    return (
      <Alert severity="warning" variant="outlined">
        {t('admin.skills.tableError', 'Không thể tải danh sách kỹ năng')}{error?.message ? `: ${error.message}` : '.'}
      </Alert>
    );
  }

  return (
    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>{t('admin.skills.colSkill', 'Kỹ năng')}</TableCell>
            <TableCell>{t('admin.skills.colCategory', 'Danh mục')}</TableCell>
            <TableCell>{t('admin.skills.colStatus', 'Trạng thái')}</TableCell>
            <TableCell>{t('admin.skills.colAliases', 'Tên gọi khác')}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4}>
                <Typography color="text.secondary">{t('admin.skills.noSkills', 'Chưa có kỹ năng nào từ API.')}</Typography>
              </TableCell>
            </TableRow>
          ) : (
            data.map((skill) => (
              <TableRow key={skill.id} hover>
                <TableCell>
                  <Typography variant="subtitle2" fontWeight={700}>
                    {skill.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {skill.id}
                  </Typography>
                </TableCell>
                <TableCell>{skill.category ?? t('admin.skills.uncategorized', 'Chưa phân loại')}</TableCell>
                <TableCell>
                  <Chip label={skill.status} size="small" />
                </TableCell>
                <TableCell>{skill.aliases.slice(0, 3).join(', ') || t('common.none', 'Không có')}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Box>
  );
}
