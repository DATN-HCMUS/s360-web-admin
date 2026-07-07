import { useMemo } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { Box, FormHelperText, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import ErrorBoundary from 'components/ErrorBoundary';

// ==============================|| RICH TEXT EDITOR ||============================== //

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  error?: boolean;
  helperText?: string;
  required?: boolean;
}

/** Strip HTML tags and check if content is effectively empty */
export const isRichTextEmpty = (html: string): boolean => {
  if (!html) return true;
  const text = html.replace(/<[^>]*>/g, '').trim();
  return text.length === 0;
};

const RichTextEditorCore = ({ value, onChange, label, placeholder, error, helperText, required }: RichTextEditorProps) => {
  const theme = useTheme();

  const modules = useMemo(
    () => ({
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['link'],
        ['clean']
      ]
    }),
    []
  );

  const formats = useMemo(() => ['header', 'bold', 'italic', 'underline', 'strike', 'list', 'link'], []);

  return (
    <Box>
      {label && (
        <Typography variant="body2" fontWeight={500} sx={{ mb: 0.5, color: error ? 'error.main' : 'text.secondary' }}>
          {label}
          {required && (
            <Typography component="span" color="error.main">
              {' '}
              *
            </Typography>
          )}
        </Typography>
      )}
      <Box
        sx={{
          '& .quill': {
            borderRadius: 1
          },
          '& .ql-toolbar.ql-snow': {
            borderColor: error ? theme.palette.error.main : theme.palette.divider,
            borderTopLeftRadius: 8,
            borderTopRightRadius: 8,
            bgcolor: theme.palette.mode === 'dark' ? 'background.default' : 'grey.50',
            '& .ql-picker-label': {
              color: theme.palette.text.primary
            }
          },
          '& .ql-container.ql-snow': {
            borderColor: error ? theme.palette.error.main : theme.palette.divider,
            borderBottomLeftRadius: 8,
            borderBottomRightRadius: 8,
            minHeight: 120,
            fontSize: '0.875rem',
            fontFamily: theme.typography.fontFamily,
            bgcolor: theme.palette.background.paper
          },
          '& .ql-editor': {
            minHeight: 120,
            color: theme.palette.text.primary,
            '&.ql-blank::before': {
              color: theme.palette.text.disabled,
              fontStyle: 'normal'
            }
          },
          '& .ql-snow .ql-stroke': {
            stroke: theme.palette.text.primary
          },
          '& .ql-snow .ql-fill': {
            fill: theme.palette.text.primary
          },
          '& .ql-snow .ql-picker': {
            color: theme.palette.text.primary
          },
          '& .ql-snow .ql-picker-options': {
            bgcolor: theme.palette.background.paper,
            border: `1px solid ${theme.palette.divider}`,
            color: theme.palette.text.primary
          }
        }}
      >
        <ReactQuill theme="snow" value={value} onChange={onChange} modules={modules} formats={formats} placeholder={placeholder} />
      </Box>
      {helperText && (
        <FormHelperText error={error} sx={{ mx: 1.5 }}>
          {helperText}
        </FormHelperText>
      )}
    </Box>
  );
};

const RichTextEditor = (props: RichTextEditorProps) => (
  <ErrorBoundary>
    <RichTextEditorCore {...props} />
  </ErrorBoundary>
);

export default RichTextEditor;
