/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
import PropTypes from 'prop-types';
import { Activity, useState, type ReactNode } from 'react';

// material-ui
import { useColorScheme, useTheme, alpha } from '@mui/material/styles';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import Fab from '@mui/material/Fab';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import BrightnessAutoOutlinedIcon from '@mui/icons-material/BrightnessAutoOutlined';

// project imports
import FontFamily from './FontFamily';
import BorderRadius from './BorderRadius';
import StylePresetPicker from './StylePreset';

import { DEFAULT_THEME_MODE } from 'config';
import MainCard from 'components/cards/MainCard';
import AnimateButton from 'components/extended/AnimateButton';
import SimpleBar from 'components/third-party/SimpleBar';
import { useConfig } from 'shared/hooks';

// assets
import { IconSettings, IconPlus } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';

function CustomTabPanel({
  children,
  value,
  index,
  ...other
}: {
  children: ReactNode;
  value: number;
  index: number;
  [key: string]: unknown;
}) {
  const { t } = useTranslation();
  return (
    <div role="tabpanel" hidden={value !== index} id={`simple-tabpanel-${index}`} aria-labelledby={`simple-tab-${index}`} {...other}>
      <Activity mode={value === index ? 'visible' : 'hidden'}>
        <Box>{children}</Box>
      </Activity>
    </div>
  );
}

// -- Color Mode Section -------------------------------------------------------
function ColorModeSection() {
  const { t } = useTranslation();
  const { mode, setMode } = useColorScheme();
  const theme = useTheme();
  const current = mode ?? 'system';

  const options: { value: 'light' | 'system' | 'dark'; label: string; icon: React.ReactNode }[] = [
    { value: 'light', label: t('customization.light'), icon: <LightModeOutlinedIcon fontSize="small" /> },
    { value: 'system', label: t('customization.system'), icon: <BrightnessAutoOutlinedIcon fontSize="small" /> },
    { value: 'dark', label: t('customization.dark'), icon: <DarkModeOutlinedIcon fontSize="small" /> }
  ];

  return (
    <Stack sx={{ p: 2, gap: 1.5 }}>
      <Typography variant="h5">{t('customization.colorMode')}</Typography>
      <ButtonGroup fullWidth variant="outlined" size="small">
        {options.map(({ value, label, icon }) => {
          const active = current === value;
          return (
            <Button
              key={value}
              onClick={() => setMode(value)}
              startIcon={icon}
              sx={{
                fontWeight: active ? 700 : 400,
                bgcolor: active ? alpha(theme.palette.primary.main, 0.12) : 'transparent',
                color: active ? 'primary.main' : 'text.secondary',
                borderColor: active ? 'primary.main' : 'divider',
                '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.08) }
              }}
            >
              {label}
            </Button>
          );
        })}
      </ButtonGroup>
    </Stack>
  );
}

export default function Customization() {
  const { t } = useTranslation();
  const { resetState } = useConfig();
  const { setMode } = useColorScheme();

  // drawer on/off
  const [open, setOpen] = useState(false);
  const handleToggle = () => {
    setOpen(!open);
  };

  const handleReset = () => {
    setMode(DEFAULT_THEME_MODE);
    resetState();
  };

  return (
    <>
      {/* toggle button */}
      <Tooltip title={t('customization.liveCustomize')}>
        <Fab
          component="div"
          onClick={handleToggle}
          size="medium"
          variant="circular"
          color="secondary"
          sx={{
            borderRadius: 0,
            borderTopLeftRadius: '50%',
            borderBottomLeftRadius: '50%',
            borderTopRightRadius: '50%',
            borderBottomRightRadius: '4px',
            top: '25%',
            position: 'fixed',
            right: 10,
            zIndex: 1200,
            boxShadow: 'none'
          }}
        >
          <AnimateButton type="rotate">
            <IconButton color="inherit" disableRipple aria-label={t('customization.liveCustomizeLabel')}>
              <IconSettings />
            </IconButton>
          </AnimateButton>
        </Fab>
      </Tooltip>
      <Drawer anchor="right" onClose={handleToggle} open={open} slotProps={{ paper: { sx: { width: 375 } } }}>
        <Activity mode={open ? 'visible' : 'hidden'}>
          <SimpleBar sx={{}}>
            <MainCard content={false} border={false}>
              <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', p: 2.5, gap: 1.5 }}>
                <Typography variant="h5">{t('customization.themeCustomization')}</Typography>
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1.25 }}>
                  <Button variant="outlined" color="error" size="small" onClick={handleReset}>
                    {t('customization.reset')}
                  </Button>
                  <IconButton sx={{ p: 0, color: 'grey.600' }} onClick={handleToggle}>
                    <IconPlus size={24} style={{ transform: 'rotate(45deg)' }} />
                  </IconButton>
                </Stack>
              </Stack>
              <Divider />
              <Grid container spacing={2}>
                <Grid size={12}>
                  {/* color mode � Light / System / Dark */}
                  <ColorModeSection />
                  <Divider />
                </Grid>
                <Grid size={12}>
                  {/* style preset */}
                  <StylePresetPicker />
                  <Divider />
                </Grid>
                <Grid size={12}>
                  {/* font family */}
                  <FontFamily />
                  <Divider />
                </Grid>
                <Grid size={12}>
                  {/* border radius */}
                  <BorderRadius />
                  <Divider />
                </Grid>
              </Grid>
            </MainCard>
          </SimpleBar>
        </Activity>
      </Drawer>
    </>
  );
}

CustomTabPanel.propTypes = { children: PropTypes.node, value: PropTypes.number, index: PropTypes.number, other: PropTypes.any };
