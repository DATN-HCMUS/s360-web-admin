import type { StylePreset } from 'config';
import { defaultPreset } from './default';
import { glassPreset } from './glass';
import { neoPreset } from './neo';
import { applePreset } from './apple';
import { prosePreset } from './prose';

// ── Add a new theme: create one file in this folder, export it here ──
export const STYLE_PRESETS: Record<StylePreset, object> = {
  default: defaultPreset,
  glass: glassPreset,
  neo: neoPreset,
  apple: applePreset,
  prose: prosePreset
};

