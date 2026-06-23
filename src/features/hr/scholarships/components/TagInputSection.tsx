import { Button, Chip, Stack, TextField, Typography } from '@mui/material';

interface TagInputSectionProps {
  title: string;
  inputLabel: string;
  inputValue: string;
  onInputChange: (value: string) => void;
  onAdd: () => void;
  items: string[];
  onRemove: (index: number) => void;
  addButtonLabel?: string;
}

const TagInputSection = ({
  title,
  inputLabel,
  inputValue,
  onInputChange,
  onAdd,
  items,
  onRemove,
  addButtonLabel = 'Thêm'
}: TagInputSectionProps) => {
  return (
    <Stack>
      <Typography variant="h6" sx={{ mb: 2 }}>
        {title}
      </Typography>
      <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
        <TextField
          size="small"
          label={inputLabel}
          value={inputValue}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onAdd();
            }
          }}
          fullWidth
        />
        <Button onClick={onAdd} variant="contained">
          {addButtonLabel}
        </Button>
      </Stack>
      <Stack direction="row" flexWrap="wrap" sx={{ gap: 1 }}>
        {items.map((item, idx) => (
          <Chip key={idx} label={item} onDelete={() => onRemove(idx)} sx={{ maxWidth: '100%' }} variant="outlined" />
        ))}
      </Stack>
    </Stack>
  );
};

export default TagInputSection;
