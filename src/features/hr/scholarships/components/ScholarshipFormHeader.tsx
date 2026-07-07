import { Button, Stack, Typography } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';

interface ScholarshipFormHeaderProps {
  title: string;
  subtitle: string;
  onBack: () => void;
}

export default function ScholarshipFormHeader({ title, subtitle, onBack }: ScholarshipFormHeaderProps) {
  return (
    <Stack spacing={1}>
      <Button startIcon={<ArrowBack />} onClick={onBack} sx={{ alignSelf: 'flex-start' }}>
        Quay lại danh sách học bổng
      </Button>
      <Stack spacing={0.5}>
        <Typography variant="h3">{title}</Typography>
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      </Stack>
    </Stack>
  );
}
