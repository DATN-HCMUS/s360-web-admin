// ==============================|| OVERRIDES - LIST ITEM TEXT ||============================== //

export default function ListItemText(theme) {
  return {
    MuiListItemText: {
      styleOverrides: {
        primary: {
          // text.dark is a Berry custom light-only token: it has no dark-scheme counterpart
          // so in dark mode the CSS var falls back to grey900 (#212121) = invisible on dark bg.
          // Use text.primary which is correctly defined for every color scheme.
          color: theme.vars.palette.text.primary
        }
      }
    }
  };
}

