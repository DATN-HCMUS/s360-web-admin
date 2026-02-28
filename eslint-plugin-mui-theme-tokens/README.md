# eslint-plugin-mui-theme-tokens

Local ESLint plugin that enforces consistent usage of the MUI theme token system.  
Prevents hardcoded values that bypass the theme, ensuring a **single change in the theme file propagates everywhere**.

---

## Why

This project's theme system (`src/themes/`) works through MUI's `ThemeProvider`:

| Concern | Theme token | ❌ Hardcoded (bad) | ✅ Token-based (good) |
|---------|-------------|-------------------|-----------------------|
| Color | `theme.palette` | `color: '#1976d2'` | `color: 'primary.main'` |
| Spacing | `theme.spacing()` | `padding: '8px'` | `p: 1` (= 8px) |
| Radius | `theme.shape.borderRadius` | `borderRadius: '4px'` | `borderRadius: 1` |
| Style API | `sx` prop | `style={{ ... }}` on MUI components | `sx={{ ... }}` |

---

## Rules

### `mui-theme-tokens/no-hardcoded-colors` — **error**

Detects hex colors, `rgb()`, `rgba()`, `hsl()` and named CSS colors in `sx` props and `styled()` callbacks.

```tsx
// ❌ Error
<Box sx={{ color: '#1976d2', bgcolor: 'rgba(25,118,210,0.1)' }} />

// ✅ OK
<Box sx={{ color: 'primary.main', bgcolor: 'primary.light' }} />
```

Safe palette shorthand patterns (not flagged):
- `'primary.main'`, `'secondary.light'`, `'error.dark'`
- `'text.primary'`, `'text.secondary'`
- `'background.paper'`, `'background.default'`
- `'divider'`, `'transparent'`, `'inherit'`, `'currentColor'`
- `'var(--mui-palette-...)'`

---

### `mui-theme-tokens/no-hardcoded-border-radius` — **warn**

Detects `borderRadius` values with `px`/`rem`/`em` units in `sx` props.

```tsx
// ⚠ Warning
<Box sx={{ borderRadius: '4px' }} />

// ✅ OK — MUI multiplies by theme.shape.borderRadius (default 4px)
<Box sx={{ borderRadius: 1 }} />  // = 4px
<Box sx={{ borderRadius: 2 }} />  // = 8px
```

---

### `mui-theme-tokens/no-hardcoded-spacing` — **warn**

Detects `p`, `m`, `padding`, `margin`, `gap`, etc. with `px`/`rem` string values in `sx` props.

```tsx
// ⚠ Warning
<Box sx={{ padding: '16px', gap: '8px' }} />

// ✅ OK — MUI spacing scale: N * 8px
<Box sx={{ p: 2, gap: 1 }} />  // p=16px, gap=8px
```

---

### `mui-theme-tokens/prefer-sx-over-style` — **warn**

Warns when the `style` prop is used on known MUI components. The `style` prop bypasses the theme entirely — no palette tokens, no spacing scale, no dark mode adaptation.

```tsx
// ⚠ Warning
<Typography style={{ color: 'red', fontSize: '14px' }}>Text</Typography>

// ✅ OK
<Typography sx={{ color: 'error.main' }}>Text</Typography>
// or just use the variant system:
<Typography variant="body2" color="error">Text</Typography>
```

---

## Changing severity

Edit the rules section in `eslint.config.ts`:

```ts
'mui-theme-tokens/no-hardcoded-colors': 'error',    // block commit
'mui-theme-tokens/no-hardcoded-border-radius': 'warn',
'mui-theme-tokens/no-hardcoded-spacing': 'warn',
'mui-theme-tokens/prefer-sx-over-style': 'warn',
```

To **temporarily disable** a specific line:
```tsx
// eslint-disable-next-line mui-theme-tokens/no-hardcoded-colors
<Box sx={{ color: '#custom-brand-color' }} />
```

---

## Husky integration

| Hook | Runs | Purpose |
|------|------|---------|
| `pre-commit` | `lint-staged` | ESLint fix + Prettier on **staged files only** |
| `pre-push` | `tsc --noEmit` + full `eslint` | Type-check + full lint before pushing to remote |
