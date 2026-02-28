import MainCard from 'components/cards/MainCard';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Avatar, Stack, Typography, Chip, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

// Mock data
const teamMembers = [
    { id: 1, name: 'John Doe', role: 'Developer', status: 'Active', avatar: 'assets/images/users/user-1.png' },
    { id: 2, name: 'Jane Smith', role: 'Designer', status: 'On Leave', avatar: 'assets/images/users/user-2.png' },
    { id: 3, name: 'Mike Johnson', role: 'Product Manager', status: 'Active', avatar: 'assets/images/users/user-3.png' },
    { id: 4, name: 'Emily Davis', role: 'Developer', status: 'Offline', avatar: 'assets/images/users/user-4.png' },
    { id: 5, name: 'Chris Wilson', role: 'QA', status: 'Active', avatar: 'assets/images/users/user-5.png' },
];

export default function Team() {
    return (
        <MainCard title="Team Members">
            <TableContainer sx={{ boxShadow: 'none' }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>User</TableCell>
                            <TableCell>Role</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="right">Actions</TableCell>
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
                                        label={member.status} 
                                        color={member.status === 'Active' ? 'success' : member.status === 'On Leave' ? 'warning' : 'default'} 
                                        size="small" 
                                    />
                                </TableCell>
                                <TableCell align="right">
                                    <IconButton size="small"><EditIcon /></IconButton>
                                    <IconButton size="small" color="error"><DeleteIcon /></IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </MainCard>
    );
}
