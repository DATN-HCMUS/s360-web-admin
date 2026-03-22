import { Box, Chip, Divider, Grid, Stack, Typography, Card, CardMedia } from '@mui/material';
import type { HrScholarship, HrScholarshipStatus } from '../model/types';
import DetailItem from './DetailItem';

interface ScholarshipDetailContentProps {
  scholarship: HrScholarship;
}

const getStatusColor = (status: HrScholarshipStatus) => {
  const colors: Record<HrScholarshipStatus, 'default' | 'warning' | 'success' | 'error' | 'info'> = {
    draft: 'default',
    pending: 'warning',
    active: 'success',
    expired: 'error',
    closed: 'info'
  };

  return colors[status];
};

const ScholarshipDetailContent = ({ scholarship }: ScholarshipDetailContentProps) => {
  return (
    <Stack spacing={3}>
      {scholarship.imageUrl && (
        <Card sx={{ mb: 2 }}>
          <CardMedia
            component="img"
            image={scholarship.imageUrl}
            alt={scholarship.title}
            sx={{
              width: '100%',
              height: 'auto',
              maxHeight: 400,
              objectFit: 'cover'
            }}
          />
        </Card>
      )}

      <Stack>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ mb: 1 }}>
              {scholarship.title}
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              {scholarship.company}
            </Typography>
          </Box>
          <Chip label={scholarship.status} color={getStatusColor(scholarship.status)} />
        </Stack>
        <Divider />
      </Stack>

      <Stack>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Description
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {scholarship.description || 'No description provided'}
        </Typography>
      </Stack>

      <Divider />

      <Stack>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Financial Information
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailItem label="Amount" value={`${scholarship.amountCurrency} $${scholarship.amount.toLocaleString()}`} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailItem label="Total Slots" value={scholarship.totalSlots} />
          </Grid>
        </Grid>
      </Stack>

      <Divider />

      <Stack>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Dates
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailItem label="Deadline" value={new Date(scholarship.deadline).toLocaleDateString()} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailItem label="Created" value={new Date(scholarship.createdAt).toLocaleDateString()} />
          </Grid>
        </Grid>
      </Stack>

      <Divider />

      <Stack>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Requirements
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailItem label="Minimum GPA" value={scholarship.minGPA} />
          </Grid>
        </Grid>
        {scholarship.targetMajors && scholarship.targetMajors.length > 0 && (
          <Stack sx={{ mt: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Target Majors
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
              {scholarship.targetMajors.map((major, idx) => (
                <Chip key={idx} label={major} />
              ))}
            </Stack>
          </Stack>
        )}
      </Stack>

      {scholarship.requirements && scholarship.requirements.length > 0 && (
        <>
          <Divider />
          <Stack>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Requirements
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 3 }}>
              {scholarship.requirements.map((req, idx) => (
                <li key={idx}>
                  <Typography variant="body2">{req}</Typography>
                </li>
              ))}
            </Box>
          </Stack>
        </>
      )}

      {scholarship.benefits && scholarship.benefits.length > 0 && (
        <>
          <Divider />
          <Stack>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Benefits
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 3 }}>
              {scholarship.benefits.map((benefit, idx) => (
                <li key={idx}>
                  <Typography variant="body2">{benefit}</Typography>
                </li>
              ))}
            </Box>
          </Stack>
        </>
      )}
    </Stack>
  );
};

export default ScholarshipDetailContent;
