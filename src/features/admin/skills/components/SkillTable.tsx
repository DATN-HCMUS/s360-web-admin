import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import type { UseQueryResult } from '@tanstack/react-query';
import type { Skill } from '../model/types';

interface SkillTableProps {
  query: UseQueryResult<Skill[], Error>;
}

export default function SkillTable({ query }: SkillTableProps) {
  const { data = [], isLoading, isError, error } = query;

  if (isLoading) {
    return (
      <Box sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <CircularProgress size={22} />
          <Typography color="text.secondary">Loading skills...</Typography>
        </Stack>
      </Box>
    );
  }

  if (isError) {
    return (
      <Alert severity="warning" variant="outlined">
        Unable to load skills{error?.message ? `: ${error.message}` : '.'}
      </Alert>
    );
  }

  return (
    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Skill</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Aliases</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4}>
                <Typography color="text.secondary">No skills returned by the API yet.</Typography>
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
                <TableCell>{skill.category ?? 'Uncategorized'}</TableCell>
                <TableCell>
                  <Chip label={skill.status} size="small" />
                </TableCell>
                <TableCell>{skill.aliases.slice(0, 3).join(', ') || 'None'}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Box>
  );
}
