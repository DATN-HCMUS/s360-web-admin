import { Button, Card, CardActions, CardContent, Divider, Stack, Typography } from '@mui/material';
import { OpenInNew } from '@mui/icons-material';
import type { HrScholarship } from '../model/types';

interface ScholarshipStatsSidebarProps {
  scholarship: HrScholarship;
  onViewApplications: () => void;
}

const ScholarshipStatsSidebar = ({ scholarship, onViewApplications }: ScholarshipStatsSidebarProps) => {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Statistics
        </Typography>
        <Stack spacing={2}>
          <Stack>
            <Typography variant="caption" color="text.secondary">
              Total Applications
            </Typography>
            <Typography variant="h5">{scholarship.applicationCount || 0}</Typography>
          </Stack>
          <Divider />
          <Stack>
            <Typography variant="caption" color="text.secondary">
              Awarded Count
            </Typography>
            <Typography variant="h5">{scholarship.awardedCount || 0}</Typography>
          </Stack>
          <Divider />
          <Stack>
            <Typography variant="caption" color="text.secondary">
              Available Slots
            </Typography>
            <Typography variant="h5">{(scholarship.totalSlots || 0) - (scholarship.awardedCount || 0)}</Typography>
          </Stack>
        </Stack>
      </CardContent>
      <CardActions>
        <Button fullWidth variant="contained" startIcon={<OpenInNew />} onClick={onViewApplications}>
          View Applications
        </Button>
      </CardActions>
    </Card>
  );
};

export default ScholarshipStatsSidebar;

