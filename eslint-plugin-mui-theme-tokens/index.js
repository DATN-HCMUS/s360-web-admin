/**
 * ESLint Plugin: mui-theme-tokens
 *
 * Prevents developers from using hardcoded style values that bypass
 * the MUI theme token system. When a forbidden value is detected in
 * an `sx` prop, `style` prop, or `styled()` callback, ESLint reports
 * an error with the correct token-based replacement.
 *
 * ── WHY ──
 * This project's theme system works through MUI's ThemeProvider:
 *   - Colors     → theme.palette.primary.main, 'primary.main' in sx
 *   - Spacing    → numeric scale (p: 1 = theme.spacing(1) = 8px)
 *   - Radius     → borderRadius: 1 (uses theme.shape.borderRadius)
 *   - Typography → theme.typography.h1, variant="h1"
 *
 * If a developer writes `color: '#1976d2'` instead of `color: 'primary.main'`,
 * that element will NOT respond when the theme's primary color changes.
 *
 * ── RULES ──
 * 1. no-hardcoded-colors       — hex / rgb / rgba / named colors in sx/styled
 * 2. no-hardcoded-border-radius — borderRadius with px/rem/em units in sx/styled
 * 3. no-hardcoded-spacing      — p/m/gap etc. with '8px' string in sx (use number)
 * 4. prefer-sx-over-style      — warns when `style={}` is used on MUI components
 */

// ── Color helpers ──────────────────────────────────────────────────────────────

const HEX_COLOR_RE = /#[0-9a-fA-F]{3,8}\b/;
const FUNC_COLOR_RE = /^(rgba?|hsla?)\s*\(/i;

/** MUI-semantic palette strings that are always safe inside sx */
const SAFE_COLOR_RE = [
  /^(primary|secondary|error|warning|info|success)\.(light|main|dark|\d{2,3}|contrastText)$/,
  /^(text|background|action)\./,
  /^grey\.\d{3}$/,
  /^(divider|inherit|transparent|currentColor|unset|initial)$/i,
  /^var\(/,
];

function isSafeColor(value) {
  return SAFE_COLOR_RE.some((r) => r.test(String(value)));
}

function detectHardcodedColor(value) {
  if (typeof value !== 'string') return null;
  if (isSafeColor(value)) return null;

  if (HEX_COLOR_RE.test(value)) {
    return {
      matched: value,
      message: `Hardcoded color '${value}' bypasses the MUI palette.`,
      fix: `Use a palette token, e.g. 'primary.main', 'text.secondary', or theme.palette.X`,
    };
  }
  if (FUNC_COLOR_RE.test(value)) {
    return {
      matched: value,
      message: `Hardcoded color function '${value}' bypasses the MUI palette.`,
      fix: `Use a palette token or CSS variable: 'primary.main', 'var(--mui-palette-primary-main)'`,
    };
  }
  return null;
}

// ── Named CSS colors (common subset) ─────────────────────────────────────────
const NAMED_COLORS = new Set([
  'red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink',
  'black', 'white', 'gray', 'grey', 'cyan', 'magenta', 'brown',
  'lime', 'navy', 'teal', 'silver', 'gold', 'maroon', 'olive',
  'coral', 'salmon', 'khaki', 'indigo', 'violet', 'crimson',
]);

const COLOR_PROPS = new Set([
  'color', 'bgcolor', 'background', 'backgroundColor',
  'borderColor', 'borderTopColor', 'borderBottomColor',
  'borderLeftColor', 'borderRightColor', 'outlineColor',
  'fill', 'stroke', 'caretColor', 'textDecorationColor',
  'boxShadow',  // often contains color tokens
]);

// ── Spacing helpers ────────────────────────────────────────────────────────────

/** sx shorthand + CSS longhand spacing/sizing props where raw px is a smell */
const SPACING_PROPS = new Set([
  'p', 'pt', 'pb', 'pl', 'pr', 'px', 'py',
  'm', 'mt', 'mb', 'ml', 'mr', 'mx', 'my',
  'padding', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight',
  'paddingInline', 'paddingBlock',
  'margin', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight',
  'marginInline', 'marginBlock',
  'gap', 'rowGap', 'columnGap',
]);

const PX_VALUE_RE = /^\d+(\.\d+)?(px|rem|em)$/;

function detectHardcodedSpacing(propName, value) {
  if (!SPACING_PROPS.has(propName)) return null;
  if (typeof value !== 'string') return null;
  if (!PX_VALUE_RE.test(value)) return null;
  const numMatch = value.match(/^(\d+(\.\d+)?)(px)/);
  const suggestion = numMatch ? Math.round(parseFloat(numMatch[1]) / 8) : 'N';
  return {
    matched: value,
    message: `Hardcoded spacing '${value}' for '${propName}' bypasses MUI's spacing scale.`,
    fix: `Use a numeric token: ${propName}: ${suggestion} (= theme.spacing(${suggestion}) = ${suggestion * 8}px)`,
  };
}

// ── Border-radius helpers ────────────────────────────────────────────────────

function detectHardcodedRadius(propName, value) {
  if (propName !== 'borderRadius') return null;
  if (typeof value !== 'string') return null;
  if (!PX_VALUE_RE.test(value)) return null;
  const numMatch = value.match(/^(\d+(\.\d+)?)(px)/);
  const suggestion = numMatch ? Math.round(parseFloat(numMatch[1]) / 4) : 'N';
  return {
    matched: value,
    message: `Hardcoded borderRadius '${value}' bypasses theme.shape.borderRadius.`,
    fix: `Use a numeric token: borderRadius: ${suggestion} (MUI multiplies by theme.shape.borderRadius)`,
  };
}

// ── AST helpers ──────────────────────────────────────────────────────────────

/**
 * Extract { propName, valueNode } pairs from an ObjectExpression.
 * Handles spread, computed keys are skipped (can't statically analyse).
 */
function extractObjectProps(node) {
  if (!node || node.type !== 'ObjectExpression') return [];
  const props = [];
  for (const prop of node.properties) {
    if (prop.type !== 'Property') continue;
    const keyName =
      prop.key.type === 'Identifier' ? prop.key.name :
      prop.key.type === 'Literal' ? String(prop.key.value) : null;
    if (!keyName) continue;
    props.push({ keyName, valueNode: prop.value });
  }
  return props;
}

/** Get the static string/number value of a literal node (or null). */
function literalValue(node) {
  if (node.type === 'Literal') return node.value;
  return null;
}

/**
 * Check all properties of an ObjectExpression (sx value or styled return).
 * Calls `report(node, violation)` for each offending property.
 */
function checkStyleObject(objNode, report) {
  for (const { keyName, valueNode } of extractObjectProps(objNode)) {
    const val = literalValue(valueNode);
    if (val === null) continue; // skip dynamic values

    // 1. Color check on known color props
    if (COLOR_PROPS.has(keyName)) {
      const violation = detectHardcodedColor(val);
      if (violation) { report(valueNode, violation); continue; }
    }

    // 2. Named CSS colors on any color prop
    if (COLOR_PROPS.has(keyName) && typeof val === 'string' && NAMED_COLORS.has(val.toLowerCase())) {
      report(valueNode, {
        matched: val,
        message: `Named CSS color '${val}' bypasses the MUI palette.`,
        fix: `Use a semantic palette token like 'error.main', 'text.primary', etc.`,
      });
      continue;
    }

    // 3. Spacing check
    const spacingViolation = detectHardcodedSpacing(keyName, val);
    if (spacingViolation) { report(valueNode, spacingViolation); continue; }

    // 4. Border-radius check
    const radiusViolation = detectHardcodedRadius(keyName, val);
    if (radiusViolation) { report(valueNode, radiusViolation); }
  }
}

// ── Rule: no-hardcoded-colors ────────────────────────────────────────────────

const noHardcodedColors = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow hardcoded colors in sx props and styled() that bypass MUI palette tokens',
      category: 'Theme Compliance',
      recommended: true,
    },
    schema: [],
    messages: {
      hardcoded: '{{ message }}\n  Fix: {{ fix }}',
    },
  },
  create(context) {
    function reportNode(node, violation) {
      context.report({
        node,
        messageId: 'hardcoded',
        data: { message: violation.message, fix: violation.fix },
      });
    }

    function checkSxObject(objNode) {
      for (const { keyName, valueNode } of extractObjectProps(objNode)) {
        const val = literalValue(valueNode);
        if (val === null) continue;
        if (!COLOR_PROPS.has(keyName)) continue;

        const violation = detectHardcodedColor(val) ||
          (typeof val === 'string' && NAMED_COLORS.has(val.toLowerCase()) && {
            matched: val,
            message: `Named CSS color '${val}' bypasses the MUI palette.`,
            fix: `Use a semantic token: 'primary.main', 'error.main', 'text.secondary', etc.`,
          });

        if (violation) reportNode(valueNode, violation);
      }
    }

    return {
      // sx={{ color: '#hex' }} or sx={{ ...spread, color: 'red' }}
      JSXAttribute(node) {
        if (node.name.name !== 'sx') return;
        const val = node.value;
        if (!val || val.type !== 'JSXExpressionContainer') return;
        checkSxObject(val.expression);
      },

      // styled(Box)(({ theme }) => ({ color: '#hex' }))
      // styled(Box)({ color: '#hex' })
      CallExpression(node) {
        // Detect the inner call: styled(X)(...)
        if (
          node.callee.type === 'CallExpression' &&
          node.callee.callee.name === 'styled'
        ) {
          for (const arg of node.arguments) {
            if (arg.type === 'ObjectExpression') {
              checkSxObject(arg);
            }
            if (arg.type === 'ArrowFunctionExpression' || arg.type === 'FunctionExpression') {
              const body = arg.body;
              if (body.type === 'ObjectExpression') checkSxObject(body);
              // ({ theme }) => ({ ... }) — body is paren-wrapped ObjectExpression
              if (body.type === 'ObjectExpression') checkSxObject(body);
            }
          }
        }
      },
    };
  },
};

// ── Rule: no-hardcoded-border-radius ─────────────────────────────────────────

const noHardcodedBorderRadius = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow borderRadius with px/rem values in sx props — use MUI numeric scale instead',
      category: 'Theme Compliance',
      recommended: true,
    },
    schema: [],
    messages: {
      hardcoded: '{{ message }}\n  Fix: {{ fix }}',
    },
  },
  create(context) {
    function checkObjectForRadius(objNode) {
      for (const { keyName, valueNode } of extractObjectProps(objNode)) {
        const val = literalValue(valueNode);
        if (val === null) continue;
        const violation = detectHardcodedRadius(keyName, val);
        if (violation) {
          context.report({
            node: valueNode,
            messageId: 'hardcoded',
            data: { message: violation.message, fix: violation.fix },
          });
        }
      }
    }

    return {
      JSXAttribute(node) {
        if (node.name.name !== 'sx') return;
        const val = node.value;
        if (!val || val.type !== 'JSXExpressionContainer') return;
        checkObjectForRadius(val.expression);
      },
      CallExpression(node) {
        if (
          node.callee.type === 'CallExpression' &&
          node.callee.callee.name === 'styled'
        ) {
          for (const arg of node.arguments) {
            if (arg.type === 'ObjectExpression') checkObjectForRadius(arg);
            if (arg.type === 'ArrowFunctionExpression' || arg.type === 'FunctionExpression') {
              const body = arg.body;
              if (body.type === 'ObjectExpression') checkObjectForRadius(body);
            }
          }
        }
      },
    };
  },
};

// ── Rule: no-hardcoded-spacing ────────────────────────────────────────────────

const noHardcodedSpacing = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow px/rem spacing strings in sx props — use MUI numeric scale (p: 1 = 8px)',
      category: 'Theme Compliance',
      recommended: true,
    },
    schema: [],
    messages: {
      hardcoded: '{{ message }}\n  Fix: {{ fix }}',
    },
  },
  create(context) {
    function checkObjectForSpacing(objNode) {
      for (const { keyName, valueNode } of extractObjectProps(objNode)) {
        const val = literalValue(valueNode);
        if (val === null) continue;
        const violation = detectHardcodedSpacing(keyName, val);
        if (violation) {
          context.report({
            node: valueNode,
            messageId: 'hardcoded',
            data: { message: violation.message, fix: violation.fix },
          });
        }
      }
    }

    return {
      JSXAttribute(node) {
        if (node.name.name !== 'sx') return;
        const val = node.value;
        if (!val || val.type !== 'JSXExpressionContainer') return;
        checkObjectForSpacing(val.expression);
      },
      CallExpression(node) {
        if (
          node.callee.type === 'CallExpression' &&
          node.callee.callee.name === 'styled'
        ) {
          for (const arg of node.arguments) {
            if (arg.type === 'ObjectExpression') checkObjectForSpacing(arg);
            if (arg.type === 'ArrowFunctionExpression' || arg.type === 'FunctionExpression') {
              const body = arg.body;
              if (body.type === 'ObjectExpression') checkObjectForSpacing(body);
            }
          }
        }
      },
    };
  },
};

// ── Rule: prefer-sx-over-style ────────────────────────────────────────────────

/**
 * MUI components that accept the `sx` prop. Using raw `style={}`
 * bypasses the theme system entirely (no palette tokens, no spacing scale,
 * no dark-mode toggling via colorSchemes).
 */
const MUI_COMPONENTS = new Set([
  'Box', 'Stack', 'Grid', 'Grid2', 'Paper', 'Card', 'CardContent',
  'CardHeader', 'CardActions', 'CardMedia',
  'Typography', 'Button', 'IconButton', 'Fab', 'ButtonBase',
  'TextField', 'InputBase', 'Input', 'OutlinedInput', 'FilledInput',
  'Select', 'MenuItem', 'Checkbox', 'Radio', 'Switch', 'Slider',
  'FormControl', 'FormLabel', 'FormGroup', 'FormHelperText',
  'List', 'ListItem', 'ListItemButton', 'ListItemText', 'ListItemIcon',
  'Table', 'TableBody', 'TableCell', 'TableHead', 'TableRow', 'TableContainer',
  'Divider', 'Avatar', 'Badge', 'Chip', 'Tooltip',
  'Dialog', 'DialogTitle', 'DialogContent', 'DialogActions',
  'Drawer', 'AppBar', 'Toolbar', 'Menu', 'Popover', 'Popper',
  'Alert', 'Snackbar', 'LinearProgress', 'CircularProgress',
  'Accordion', 'AccordionSummary', 'AccordionDetails',
  'Tab', 'Tabs', 'Breadcrumbs', 'Link', 'Rating', 'Skeleton',
  'SpeedDial', 'ToggleButton', 'ToggleButtonGroup',
  'Container', 'ImageList', 'ImageListItem',
]);

const preferSxOverStyle = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Prefer sx prop over style prop on MUI components to maintain theme responsiveness',
      category: 'Theme Compliance',
      recommended: true,
    },
    schema: [],
    messages: {
      usesx: `Avoid 'style' prop on MUI component <{{ component }}>. Use 'sx' instead so theme tokens (palette, spacing, borderRadius) are applied correctly.\n  Docs: https://mui.com/system/getting-started/the-sx-prop/`,
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.name !== 'style') return;

        // Only fire on known MUI components
        const jsxEl = node.parent;
        if (!jsxEl || jsxEl.type !== 'JSXOpeningElement') return;
        const elName = jsxEl.name;
        const componentName =
          elName.type === 'JSXIdentifier' ? elName.name :
          elName.type === 'JSXMemberExpression' ? elName.property.name : null;

        if (!componentName || !MUI_COMPONENTS.has(componentName)) return;

        context.report({
          node,
          messageId: 'usesx',
          data: { component: componentName },
        });
      },
    };
  },
};

// ── Plugin Export ────────────────────────────────────────────────────────────

const plugin = {
  meta: {
    name: 'eslint-plugin-mui-theme-tokens',
    version: '1.0.0',
  },
  rules: {
    'no-hardcoded-colors': noHardcodedColors,
    'no-hardcoded-border-radius': noHardcodedBorderRadius,
    'no-hardcoded-spacing': noHardcodedSpacing,
    'prefer-sx-over-style': preferSxOverStyle,
  },
};

export default plugin;
