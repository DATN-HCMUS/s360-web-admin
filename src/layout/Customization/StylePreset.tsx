// material-ui
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// project imports
import useConfig from 'hooks/useConfig';
import type { StylePreset } from 'config';

// ==============================|| CUSTOMIZATION - STYLE PRESET ||============================== //

const PRESETS: {
  id: StylePreset;
  label: string;
  description: string;
  preview: { bg: string; cardBg: string; accent: string; radius: string; border: string; shadow: string };
}[] = [
  {
    id: 'default',
    label: 'Default',
    description: 'Material — clean & professional',
    preview: {
      bg: '#f8fafc',
      cardBg: '#ffffff',
      accent: '#2196f3',
      radius: '8px',
      border: '1px solid #e3e8ef',
      shadow: '0 1px 4px rgba(0,0,0,0.08)'
    }
  },
  {
    id: 'glass',
    label: 'Glass',
    description: 'Glassmorphism — ethereal & dark',
    preview: {
      bg: '#0d0d1a',
      cardBg: 'rgba(255,255,255,0.07)',
      accent: '#f472b6',
      radius: '16px',
      border: '1px solid rgba(255,255,255,0.12)',
      shadow: '0 8px 32px rgba(0,0,0,0.5)'
    }
  },
  {
    id: 'neo',
    label: 'Neo',
    description: 'Neobrutalism — raw & mechanical',
    preview: { bg: '#fdfcf0', cardBg: '#ffffff', accent: '#a3e635', radius: '0px', border: '2px solid #000', shadow: '5px 5px 0px #000' }
  },
  {
    id: 'apple',
    label: 'Apple',
    description: 'Cupertino — restrained & precise',
    preview: {
      bg: '#f5f5f7',
      cardBg: '#ffffff',
      accent: '#0071e3',
      radius: '14px',
      border: '0.5px solid rgba(0,0,0,0.08)',
      shadow: '0 2px 8px rgba(0,0,0,0.06)'
    }
  },
  {
    id: 'prose',
    label: 'Prose',
    description: 'Editorial — warm & serene',
    preview: {
      bg: '#f7f4ef',
      cardBg: '#fefcf8',
      accent: '#8b6847',
      radius: '6px',
      border: '1px solid #e2dbd2',
      shadow: '0 1px 4px rgba(50,41,42,0.08)'
    }
  }
];

export default function StylePresetPicker() {
  const {
    state: { stylePreset },
    setField
  } = useConfig();

  return (
    <Stack sx={{ p: 2, gap: 2.5 }}>
      <Typography variant="h5">STYLE PRESET</Typography>
      <Grid container spacing={1.25}>
        {PRESETS.map((preset) => {
          const active = stylePreset === preset.id;
          const p = preset.preview;

          return (
            <Grid key={preset.id} size={12}>
              <Tooltip title={preset.description} placement="left">
                <Box
                  onClick={() => setField('stylePreset', preset.id)}
                  sx={{
                    cursor: 'pointer',
                    borderRadius: 2.5,
                    border: active ? '2px solid' : '2px solid transparent',
                    borderColor: active ? 'primary.main' : 'transparent',
                    bgcolor: active ? 'primary.light' : 'grey.50',
                    p: 0.75,
                    transition: 'all 200ms ease',
                    '&:hover': { bgcolor: active ? 'primary.light' : 'grey.100' }
                  }}
                >
                  {/* Mini preview strip */}
                  <Box
                    sx={{
                      borderRadius: 1.5,
                      overflow: 'hidden',
                      border: '1px solid',
                      borderColor: 'divider',
                      display: 'flex',
                      alignItems: 'stretch',
                      height: 52
                    }}
                  >
                    {/* Sidebar slice */}
                    <Box sx={{ width: 28, bgcolor: p.cardBg, borderRight: p.border, flexShrink: 0, background: p.bg, opacity: 0.9 }} />

                    {/* Content area */}
                    <Box sx={{ flex: 1, bgcolor: p.bg, py: 0.75, px: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      {/* Card mockup */}
                      <Box
                        sx={{
                          borderRadius: p.radius,
                          border: p.border,
                          boxShadow: p.shadow,
                          bgcolor: p.cardBg,
                          height: 22,
                          display: 'flex',
                          alignItems: 'center',
                          px: 0.75,
                          gap: 0.5
                        }}
                      >
                        <Box sx={{ width: 8, height: 8, borderRadius: p.radius === '0px' ? 0 : '50%', bgcolor: p.accent, flexShrink: 0 }} />
                        <Box sx={{ flex: 1, height: 3, borderRadius: 1, bgcolor: p.accent, opacity: 0.25 }} />
                        <Box sx={{ width: '30%', height: 3, borderRadius: 1, bgcolor: p.accent, opacity: 0.15 }} />
                      </Box>
                      {/* Button mockup */}
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Box
                          sx={{
                            height: 10,
                            width: 36,
                            borderRadius: p.radius === '0px' ? 0 : '4px',
                            bgcolor: p.accent,
                            border: p.radius === '0px' ? '1.5px solid #000' : 'none',
                            boxShadow: p.radius === '0px' ? '2px 2px 0px #000' : 'none'
                          }}
                        />
                        <Box
                          sx={{
                            height: 10,
                            width: 24,
                            borderRadius: p.radius === '0px' ? 0 : '4px',
                            bgcolor: 'transparent',
                            border: p.border,
                            opacity: 0.6
                          }}
                        />
                      </Box>
                    </Box>
                  </Box>

                  {/* Label */}
                  <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mt: 0.75, px: 0.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: active ? 700 : 500, color: active ? 'primary.main' : 'text.primary' }}>
                      {preset.label}
                    </Typography>
                    {active && <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main' }} />}
                  </Stack>
                </Box>
              </Tooltip>
            </Grid>
          );
        })}
      </Grid>
    </Stack>
  );
}
