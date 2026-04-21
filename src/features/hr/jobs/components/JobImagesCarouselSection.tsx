import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Chip, IconButton, Paper, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { ChevronLeft, ChevronRight, ImageOutlined } from '@mui/icons-material';
import { useTranslation } from 'shared/hooks';

interface JobImagesCarouselSectionProps {
  title: string;
  images: string[];
}

const JobImagesCarouselSection = ({ title, images }: JobImagesCarouselSectionProps) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;

    const { scrollLeft, clientWidth, scrollWidth } = container;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollState();
  }, [images.length, updateScrollState]);

  if (images.length === 0) return null;

  const scrollByPage = (direction: 'left' | 'right') => {
    const container = scrollRef.current;
    if (!container) return;

    const amount = container.clientWidth * 0.82;
    container.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{ mb: 2 }}>
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              display: 'grid',
              placeItems: 'center',
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color: 'primary.main'
            }}
          >
            <ImageOutlined />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={700}>
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('job.imagesHint')}
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center">
          <Chip label={`${images.length}`} size="small" color="primary" variant="outlined" sx={{ fontWeight: 600 }} />
          <IconButton
            size="small"
            onClick={() => scrollByPage('left')}
            disabled={!canScrollLeft}
            sx={{ border: '1px solid', borderColor: 'divider' }}
          >
            <ChevronLeft fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => scrollByPage('right')}
            disabled={!canScrollRight}
            sx={{ border: '1px solid', borderColor: 'divider' }}
          >
            <ChevronRight fontSize="small" />
          </IconButton>
        </Stack>
      </Stack>

      <Box
        ref={scrollRef}
        onScroll={updateScrollState}
        sx={{
          display: 'grid',
          gridAutoFlow: 'column',
          gridAutoColumns: { xs: '82%', sm: '52%', md: '38%' },
          gap: 2,
          overflowX: 'auto',
          pb: 0.5,
          scrollSnapType: 'x mandatory',
          scrollPaddingInline: 4,
          '&::-webkit-scrollbar': {
            height: 8
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: alpha(theme.palette.text.primary, 0.06),
            borderRadius: 999
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: alpha(theme.palette.primary.main, 0.35),
            borderRadius: 999
          }
        }}
      >
        {images.map((imageUrl, index) => (
          <Paper
            key={`${imageUrl}-${index}`}
            elevation={0}
            sx={{
              overflow: 'hidden',
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              scrollSnapAlign: 'start',
              bgcolor: 'background.paper'
            }}
          >
            <Box sx={{ position: 'relative', aspectRatio: '4 / 3', bgcolor: 'action.hover' }}>
              <Box
                component="img"
                src={imageUrl}
                alt={`${title} ${index + 1}`}
                loading="lazy"
                sx={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />

              <Chip
                label={`#${index + 1}`}
                size="small"
                sx={{
                  position: 'absolute',
                  top: 12,
                  left: 12,
                  bgcolor: alpha(theme.palette.common.black, 0.5),
                  color: 'common.white',
                  fontWeight: 700,
                  '& .MuiChip-label': { px: 1 }
                }}
              />

              <Box
                sx={{
                  position: 'absolute',
                  insetInline: 0,
                  bottom: 0,
                  height: '42%',
                  background: `linear-gradient(to top, ${alpha(theme.palette.common.black, 0.65)}, transparent)`
                }}
              />

              <Typography
                variant="subtitle2"
                sx={{
                  position: 'absolute',
                  left: 16,
                  right: 16,
                  bottom: 14,
                  color: 'common.white',
                  fontWeight: 700,
                  zIndex: 1
                }}
              >
                {title} {index + 1}
              </Typography>
            </Box>
          </Paper>
        ))}
      </Box>
    </Paper>
  );
};

export default JobImagesCarouselSection;
