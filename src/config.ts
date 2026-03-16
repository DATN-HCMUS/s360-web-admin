export const DASHBOARD_PATH = '/sample-page';
export const DEFAULT_THEME_MODE = 'system';

export const CSS_VAR_PREFIX = '';

export type StylePreset = 'default' | 'glass' | 'neo' | 'apple' | 'prose';

interface Config {
  fontFamily: string;
  borderRadius: number;
  outlinedFilled: boolean;
  presetColor: string;
  stylePreset: StylePreset;
}

const config: Config = {
  fontFamily: `'Inter', sans-serif`,
  borderRadius: 12,
  outlinedFilled: true,
  presetColor: 'default',
  stylePreset: 'apple'
};

export default config;

