import { Box, Typography } from '@mui/material';

interface RenderedTextProps {
  text: string;
  showCursor?: boolean;
}

const RenderedText = ({ text, showCursor }: RenderedTextProps) => (
  <Box sx={{ lineHeight: 1.7 }}>
    {text.split('\n').map((line, i) => (
      <Typography key={i} variant="body2" component="p" sx={{ mb: 0.5 }}>
        {line
          .split(/(\*\*[^*]+\*\*)/)
          .map((part, j) => (part.startsWith('**') && part.endsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part))}
      </Typography>
    ))}
    {showCursor && (
      <Typography component="span" sx={{ opacity: 0.5, animation: 'blink 1s steps(2) infinite' }}>
        ▋
      </Typography>
    )}
  </Box>
);

export default RenderedText;
