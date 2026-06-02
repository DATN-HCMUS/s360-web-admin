import PageShell from 'shared/ui/components/PageShell';
import SectionCard from 'shared/ui/components/SectionCard';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Stack,
  Typography,
  Chip,
  IconButton
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

// Mock data
const teamMembers = [
  { id: 1, name: 'John Doe', role: 'Developer', status: 'Active' },
  { id: 2, name: 'Jane Smith', role: 'Designer', status: 'On Leave' },
  { id: 3, name: 'Mike Johnson', role: 'Product Manager', status: 'Active' },
  { id: 4, name: 'Emily Davis', role: 'Developer', status: 'Offline' },
  { id: 5, name: 'Chris Wilson', role: 'QA', status: 'Active' }
];

export default function TeamPage() {
  return (
    <PageShell eyebrow="Quản lý đội ngũ" title="Thành viên nhóm" subtitle="Danh sách thành viên và phân công vai trò.">
      <SectionCard>
      <TableContainer sx={{ boxShadow: 'none' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Thành viên</TableCell>
              <TableCell>Vai trò</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell align="right">Hành động</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {teamMembers.map((member) => (
              <TableRow key={member.id}>
                <TableCell>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar>{member.name.charAt(0)}</Avatar>
                    <Typography variant="subtitle1">{member.name}</Typography>
                  </Stack>
                </TableCell>
                <TableCell>{member.role}</TableCell>
                <TableCell>
                  <Chip
                    label={member.status === 'Active' ? 'Đang hoạt động' : member.status === 'On Leave' ? 'Vắng mặt' : 'Ngoại tuyến'}
                    color={member.status === 'Active' ? 'success' : member.status === 'On Leave' ? 'warning' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small">
                    <EditIcon />
                  </IconButton>
                  <IconButton size="small" color="error">
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      </SectionCard>
    </PageShell>
  );
}
