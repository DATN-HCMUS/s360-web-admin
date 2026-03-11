import { Paper, Stack, Typography, Box } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

// ==============================|| STATUS TAB ||============================== //

export interface StatusTabProps {
  count: number;
  label: string;
  selected: boolean;
  onClick: () => void;
  color?: string;
  icon?: React.ReactNode;
}

const StatusTab = ({ count, label, selected, onClick, color, icon }: StatusTabProps) => {
  const theme = useTheme();
  const activeColor = color ?? theme.palette.primary.main;

  return (
    <Paper
      elevation={0}
      onClick={onClick}
      sx={{
        flex: 1,
        minWidth: 130,
        py: 2,
        px: 2,
        cursor: 'pointer',
        borderRadius: 3,
        border: '1.5px solid',
        borderColor: selected ? activeColor : 'divider',
        bgcolor: selected ? alpha(activeColor, 0.06) : 'background.paper',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          borderColor: selected ? activeColor : alpha(activeColor, 0.5),
          bgcolor: selected ? alpha(activeColor, 0.09) : alpha(activeColor, 0.03)
        }
      }}
    >
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 700,
            color: selected ? activeColor : 'text.primary',
            lineHeight: 1
          }}
        >
          {count}
        </Typography>
        {icon && (
          <Box
            sx={{
              p: 0.75,
              borderRadius: 1.5,
              bgcolor: selected ? alpha(activeColor, 0.15) : 'action.hover',
              color: selected ? activeColor : 'text.secondary',
              display: 'flex',
              '& svg': { fontSize: '1rem' }
            }}
          >
            {icon}
          </Box>
        )}
      </Stack>
      <Typography
        variant="caption"
        sx={{
          color: selected ? activeColor : 'text.secondary',
          fontWeight: selected ? 600 : 400,
          display: 'block',
          lineHeight: 1.3
        }}
      >
        {label}
      </Typography>
    </Paper>
  );
};

export default StatusTab;
