import PropTypes from 'prop-types';
import React from 'react';

// material-ui
import { alpha } from '@mui/material/styles';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

// project imports
import BajajAreaChartCard from './BajajAreaChartCard';
import MainCard from 'components/cards/MainCard';
import SkeletonPopularCard from 'components/cards/Skeleton/PopularCard';
import { gridSpacing } from 'config/constants';

// assets
import ChevronRightOutlinedIcon from '@mui/icons-material/ChevronRightOutlined';
import MoreHorizOutlinedIcon from '@mui/icons-material/MoreHorizOutlined';
import KeyboardArrowUpOutlinedIcon from '@mui/icons-material/KeyboardArrowUpOutlined';
import KeyboardArrowDownOutlinedIcon from '@mui/icons-material/KeyboardArrowDownOutlined';

export default function PopularCard({ isLoading }) {
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <>
      {isLoading ? (
        <SkeletonPopularCard />
      ) : (
        <MainCard content={false}>
          <CardContent>
            <Stack sx={{ gap: gridSpacing }}>
              <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="h4">Popular Stocks</Typography>
                <IconButton size="small" sx={{ mt: -0.625 }}>
                  <MoreHorizOutlinedIcon
                    fontSize="small"
                    sx={{ cursor: 'pointer' }}
                    aria-controls="menu-popular-card"
                    aria-haspopup="true"
                    onClick={handleClick}
                  />
                </IconButton>
              </Stack>
              <Menu
                id="menu-popular-card"
                anchorEl={anchorEl}
                keepMounted
                open={Boolean(anchorEl)}
                onClose={handleClose}
                variant="selectedMenu"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              >
                <MenuItem onClick={handleClose}> Today</MenuItem>
                <MenuItem onClick={handleClose}> This Month</MenuItem>
                <MenuItem onClick={handleClose}> This Year </MenuItem>
              </Menu>

              <BajajAreaChartCard />
              {/* Stock rows ΓÇö borderRadius uses theme multiplier (not hardcoded px).
                  Text uses .main variants for contrast on any bg including glass dark. */}
              <Box>
                {[
                  { label: 'Bajaj Finery', price: '$1839.00', change: '10% Profit', up: true },
                  { label: 'TTML',         price: '$100.00',  change: '10% loss',   up: false },
                  { label: 'Reliance',     price: '$200.00',  change: '10% Profit', up: true },
                  { label: 'TTML',         price: '$189.00',  change: '10% loss',   up: false },
                  { label: 'Stolon',       price: '$189.00',  change: '10% loss',   up: false },
                ].map((row, i, arr) => (
                  <Box key={i}>
                    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography variant="subtitle1">{row.label}</Typography>
                      <Stack direction="row" sx={{ alignItems: 'center' }}>
                        <Typography variant="subtitle1">{row.price}</Typography>
                        <Avatar
                          variant="rounded"
                          sx={(theme) => ({
                            width: 16,
                            height: 16,
                            borderRadius: 1, // theme multiplier ΓÇö respects shape.borderRadius
                            bgcolor: row.up
                              ? alpha(theme.palette.success.main, 0.18)
                              : alpha(theme.palette.warning.main, 0.18),
                            color: row.up ? 'success.main' : 'warning.main',
                            ml: 2
                          })}
                        >
                          {row.up
                            ? <KeyboardArrowUpOutlinedIcon fontSize="small" color="inherit" />
                            : <KeyboardArrowDownOutlinedIcon fontSize="small" color="inherit" />}
                        </Avatar>
                      </Stack>
                    </Stack>
                    <Typography variant="subtitle2" sx={{ color: row.up ? 'success.main' : 'warning.main' }}>
                      {row.change}
                    </Typography>
                    {i < arr.length - 1 && <Divider sx={{ my: 1.5 }} />}
                  </Box>
                ))}
              </Box>
            </Stack>
          </CardContent>
          <CardActions sx={{ p: 1.25, pt: 0, justifyContent: 'center' }}>
            <Button size="small" disableElevation>
              View All
              <ChevronRightOutlinedIcon />
            </Button>
          </CardActions>
        </MainCard>
      )}
    </>
  );
}

PopularCard.propTypes = { isLoading: PropTypes.bool };
