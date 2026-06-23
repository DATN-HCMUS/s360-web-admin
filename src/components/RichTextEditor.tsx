/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
import { useCallback, useRef } from 'react';
import { useEditor, EditorContent, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import ImageExtension from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { Color } from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import { Box, IconButton, Divider, Stack, Tooltip, Paper } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import ErrorBoundary from 'components/ErrorBoundary';
import { useTranslation } from 'react-i18next';
import {
  FormatBold,
  FormatItalic,
  FormatUnderlined,
  FormatStrikethrough,
  FormatListBulleted,
  FormatListNumbered,
  FormatQuote,
  Code as CodeIcon,
  FormatAlignLeft,
  FormatAlignCenter,
  FormatAlignRight,
  Highlight as HighlightIcon,
  Link as LinkIcon,
  LinkOff as LinkOffIcon,
  Image as ImageIcon,
  HorizontalRule as HrIcon,
  Undo,
  Redo,
  Title as HeadingIcon,
  FormatColorText
} from '@mui/icons-material';

// ==============================|| TOOLBAR BUTTON ||============================== //

interface ToolbarButtonProps {
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  tooltip: string;
  children: React.ReactNode;
}

const ToolbarButton = ({ onClick, isActive, disabled, tooltip, children }: ToolbarButtonProps) => {
  const theme = useTheme();
  return (
    <Tooltip title={tooltip} arrow>
      <IconButton
        size="small"
        onClick={onClick}
        disabled={disabled}
        sx={{
          width: 32,
          height: 32,
          borderRadius: 1.5,
          color: isActive ? 'primary.main' : 'text.secondary',
          bgcolor: isActive ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
          '&:hover': {
            bgcolor: isActive ? alpha(theme.palette.primary.main, 0.16) : 'action.hover'
          },
          '& svg': { fontSize: 18 }
        }}
      >
        {children}
      </IconButton>
    </Tooltip>
  );
};

// ==============================|| TOOLBAR ||============================== //

interface MenuBarProps {
  editor: Editor;
  onImageUpload?: (file: File) => Promise<string>;
}

const MenuBar = ({ editor, onImageUpload }: MenuBarProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const setLink = useCallback(() => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('Nhập URL:', previousUrl);

    if (url === null) return; // cancelled
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  const handleImageSelect = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      try {
        if (onImageUpload) {
          const uploadedUrl = await onImageUpload(file);
          if (uploadedUrl) {
            editor.chain().focus().setImage({ src: uploadedUrl }).run();
            event.target.value = '';
            return;
          }
        }

        // Fallback for local preview when no upload callback is provided.
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          if (result) {
            editor.chain().focus().setImage({ src: result }).run();
          }
        };
        reader.readAsDataURL(file);
      } finally {
        // Reset input so selecting the same file still triggers onChange.
        event.target.value = '';
      }
    },
    [editor, onImageUpload]
  );

  const addImage = useCallback(() => {
    // Mở file picker
    fileInputRef.current?.click();
  }, []);

  return (
    <Paper
      elevation={0}
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 0.25,
        p: 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: isDark ? alpha(theme.palette.background.paper, 0.94) : alpha(theme.palette.background.default, 0.9),
        backdropFilter: 'blur(10px) saturate(130%)',
        WebkitBackdropFilter: 'blur(10px) saturate(130%)'
      }}
    >
      {/* Text Formatting */}
      <Stack direction="row" gap={0.25}>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive('bold')}
          tooltip={t('editor.bold')}
        >
          <FormatBold />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive('italic')}
          tooltip={t('editor.italic')}
        >
          <FormatItalic />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive('underline')}
          tooltip={t('editor.underline')}
        >
          <FormatUnderlined />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          isActive={editor.isActive('strike')}
          tooltip={t('editor.strikethrough')}
        >
          <FormatStrikethrough />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHighlight().run()}
          isActive={editor.isActive('highlight')}
          tooltip={t('editor.highlight')}
        >
          <HighlightIcon />
        </ToolbarButton>
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <ToolbarButton onClick={() => document.getElementById('tiptap-color-picker')?.click()} tooltip={t('editor.textColor')}>
            <FormatColorText sx={{ color: editor.getAttributes('textStyle').color || 'inherit' }} />
          </ToolbarButton>
          <input
            id="tiptap-color-picker"
            type="color"
            value={editor.getAttributes('textStyle').color || (theme.palette.mode === 'dark' ? '#F5F5F7' : '#1C1C1E')}
            onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
            style={{ position: 'absolute', opacity: 0, width: 0, height: 0, overflow: 'hidden' }}
          />
        </Box>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleCode().run()}
          isActive={editor.isActive('code')}
          tooltip={t('editor.inlineCode')}
        >
          <CodeIcon />
        </ToolbarButton>
      </Stack>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      {/* Headings */}
      <Stack direction="row" gap={0.25}>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          isActive={editor.isActive('heading', { level: 2 })}
          tooltip={t('editor.heading2')}
        >
          <HeadingIcon />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          isActive={editor.isActive('heading', { level: 3 })}
          tooltip={t('editor.heading3')}
        >
          <Box component="span" sx={{ fontSize: 13, fontWeight: 700 }}>
            H3
          </Box>
        </ToolbarButton>
      </Stack>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      {/* Lists */}
      <Stack direction="row" gap={0.25}>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive('bulletList')}
          tooltip={t('editor.bulletList')}
        >
          <FormatListBulleted />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive('orderedList')}
          tooltip={t('editor.orderedList')}
        >
          <FormatListNumbered />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive('blockquote')}
          tooltip={t('editor.blockquote')}
        >
          <FormatQuote />
        </ToolbarButton>
      </Stack>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      {/* Alignment */}
      <Stack direction="row" gap={0.25}>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          isActive={editor.isActive({ textAlign: 'left' })}
          tooltip={t('editor.alignLeft')}
        >
          <FormatAlignLeft />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          isActive={editor.isActive({ textAlign: 'center' })}
          tooltip={t('editor.alignCenter')}
        >
          <FormatAlignCenter />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          isActive={editor.isActive({ textAlign: 'right' })}
          tooltip={t('editor.alignRight')}
        >
          <FormatAlignRight />
        </ToolbarButton>
      </Stack>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      {/* Insert */}
      <Stack direction="row" gap={0.25}>
        <ToolbarButton onClick={setLink} isActive={editor.isActive('link')} tooltip={t('editor.insertLink')}>
          <LinkIcon />
        </ToolbarButton>
        {editor.isActive('link') && (
          <ToolbarButton onClick={() => editor.chain().focus().unsetLink().run()} tooltip={t('editor.unlink')}>
            <LinkOffIcon />
          </ToolbarButton>
        )}
        <ToolbarButton onClick={addImage} tooltip={t('editor.insertImage')}>
          <ImageIcon />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().setHorizontalRule().run()} tooltip={t('editor.horizontalRule')}>
          <HrIcon />
        </ToolbarButton>
      </Stack>

      <Box sx={{ flex: 1 }} />

      {/* Undo/Redo */}
      <Stack direction="row" gap={0.25}>
        <ToolbarButton onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} tooltip={t('editor.undo')}>
          <Undo />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} tooltip={t('editor.redo')}>
          <Redo />
        </ToolbarButton>
      </Stack>

      {/* Hidden file input for image upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        style={{ display: 'none' }}
        onChange={handleImageSelect}
      />
    </Paper>
  );
};

// ==============================|| RICH TEXT EDITOR ||============================== //

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  maxHeight?: number;
  onImageUpload?: (file: File) => Promise<string>;
}

function RichTextEditorCore({
  content,
  onChange,
  placeholder = 'Nhập nội dung...',
  minHeight = 200,
  maxHeight = 500,
  onImageUpload
}: RichTextEditorProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] }
      }),
      TextStyle,
      Color,
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph']
      }),
      Highlight.configure({
        multicolor: false
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: '_blank'
        }
      }),
      ImageExtension.configure({
        inline: false,
        allowBase64: true
      }),
      Placeholder.configure({
        placeholder
      })
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    }
  });

  if (!editor) return null;

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: isDark ? alpha(theme.palette.background.paper, 0.96) : 'background.paper',
        borderRadius: 3,
        overflow: 'hidden',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
        '&:focus-within': {
          borderColor: 'primary.main'
        },

        // ── Editor content styles ──
        '& .tiptap': {
          minHeight,
          maxHeight,
          overflowY: 'auto',
          padding: '16px 20px',
          outline: 'none',
          backgroundColor: isDark ? alpha(theme.palette.common.white, 0.02) : theme.palette.background.paper,
          fontSize: '0.95rem',
          lineHeight: 1.75,
          color: theme.palette.text.primary,

          '& p': {
            margin: '0 0 0.75em 0'
          },
          '& h2': {
            fontSize: '1.35rem',
            fontWeight: 700,
            margin: '1.2em 0 0.5em',
            color: theme.palette.text.primary
          },
          '& h3': {
            fontSize: '1.15rem',
            fontWeight: 600,
            margin: '1em 0 0.4em',
            color: theme.palette.text.primary
          },
          '& ul, & ol': {
            paddingLeft: '1.5em',
            margin: '0.5em 0'
          },
          '& li': {
            marginBottom: '0.25em'
          },
          '& blockquote': {
            borderLeft: `3px solid ${theme.palette.primary.main}`,
            paddingLeft: '1em',
            marginLeft: 0,
            color: theme.palette.text.secondary,
            fontStyle: 'italic'
          },
          '& code': {
            backgroundColor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.22 : 0.08),
            borderRadius: 4,
            padding: '2px 6px',
            fontSize: '0.875em',
            fontFamily: '"Fira Code", "Consolas", monospace',
            color: theme.palette.mode === 'dark' ? theme.palette.primary.light : theme.palette.primary.dark
          },
          '& pre': {
            backgroundColor: isDark ? alpha(theme.palette.common.white, 0.05) : alpha(theme.palette.common.black, 0.03),
            border: '1px solid',
            borderColor: theme.palette.divider,
            borderRadius: 8,
            padding: '12px 16px',
            overflowX: 'auto',
            '& code': {
              backgroundColor: 'transparent',
              padding: 0,
              borderRadius: 0
            }
          },
          '& a': {
            color: theme.palette.primary.main,
            textDecoration: 'underline',
            cursor: 'pointer'
          },
          '& img': {
            maxWidth: '100%',
            height: 'auto',
            borderRadius: 8,
            margin: '0.75em 0'
          },
          '& hr': {
            border: 'none',
            borderTop: `1px solid ${theme.palette.divider}`,
            margin: '1.5em 0'
          },
          '& mark': {
            backgroundColor:
              theme.palette.mode === 'dark' ? alpha(theme.palette.warning.main, 0.35) : alpha(theme.palette.warning.light, 0.5),
            borderRadius: 2,
            padding: '1px 4px'
          },

          // Placeholder
          '& p.is-editor-empty:first-of-type::before': {
            color: isDark ? alpha(theme.palette.common.white, 0.42) : theme.palette.text.disabled,
            content: 'attr(data-placeholder)',
            float: 'left',
            height: 0,
            pointerEvents: 'none'
          }
        }
      }}
    >
      <MenuBar editor={editor} onImageUpload={onImageUpload} />
      <EditorContent editor={editor} />
    </Box>
  );
}

export default function RichTextEditor(props: Parameters<typeof RichTextEditorCore>[0]) {
  return (
    <ErrorBoundary>
      <RichTextEditorCore {...props} />
    </ErrorBoundary>
  );
}
