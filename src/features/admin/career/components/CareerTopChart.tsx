import React from 'react';
import MainCard from 'components/cards/MainCard';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import useCareerTop from '../hooks/useCareerTop';
import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

export default function CareerTopChart({ metric = 'companies' }: { metric?: string }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { data, isLoading } = useCareerTop(metric, 5);

  if (isLoading) {
    return (
      <MainCard title={t('admin.career.topPerformers')} darkTitle>
        <Typography>Loading...</Typography>
      </MainCard>
    );
  }

  const items = data || [];
  const max = items.length ? Math.max(...items.map((i) => i.value)) : 1;

  return (
    <MainCard title={t('admin.career.topPerformers')} darkTitle>
      <Box sx={{ p: 1 }}>
        {/* <Typography variant="caption" color="text.secondary">
          Values represent counts (higher is better)
        </Typography> */}
        <List>
          {items.map((item, idx) => {
            const pct = Math.round((item.value / Math.max(max, 1)) * 100);
            return (
              <ListItem key={item.id} disableGutters sx={{ flexDirection: 'column', alignItems: 'flex-start', py: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                  <ListItemText primary={item.name} />
                  <Typography variant="subtitle2" sx={{ ml: 1 }}>
                    {item.value}
                  </Typography>
                </Box>
                <Box sx={{ width: '100%', mt: 1 }}>
                  <Box sx={{ bgcolor: theme.palette.mode === 'dark' ? '#2b2b2b' : '#f1f1f1', height: 8, borderRadius: 1 }}>
                    <Box sx={{ bgcolor: theme.palette.primary.main, width: `${pct}%`, height: 8, borderRadius: 1 }} />
                  </Box>
                </Box>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </MainCard>
  );
}
