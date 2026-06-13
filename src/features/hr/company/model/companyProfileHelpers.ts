import type { SvgIconComponent } from '@mui/icons-material';
import {
  Facebook as FacebookIcon,
  LinkedIn as LinkedInIcon,
  Instagram as InstagramIcon,
  YouTube as YouTubeIcon,
  Link as LinkIcon,
} from '@mui/icons-material';

// ─── Image upload constraints ────────────────────────────────────────────────
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const MIN_LOGO_DIMENSION = 256;
export const MIN_COVER_WIDTH = 1200;
export const MIN_COVER_HEIGHT = 400;

// ─── Social link fields config ───────────────────────────────────────────────
export const SOCIAL_FIELDS: ReadonlyArray<{
  key: string;
  label: string;
  color: string;
  icon: SvgIconComponent;
  placeholder: string;
}> = [
  { key: 'facebook', label: 'Facebook', color: '#1877F2', icon: FacebookIcon, placeholder: 'https://facebook.com/your-company' },
  { key: 'linkedin', label: 'LinkedIn', color: '#0A66C2', icon: LinkedInIcon, placeholder: 'https://linkedin.com/company/your-company' },
  { key: 'instagram', label: 'Instagram', color: '#E1306C', icon: InstagramIcon, placeholder: 'https://instagram.com/your-company' },
  { key: 'twitter', label: 'X / Twitter', color: '#0F1419', icon: LinkIcon, placeholder: 'https://x.com/your-company' },
  { key: 'youtube', label: 'YouTube', color: '#FF0000', icon: YouTubeIcon, placeholder: 'https://youtube.com/@your-company' },
];

// ─── Validators ───────────────────────────────────────────────────────────────
export function normalizeHttpUrl(value?: string | null): string | null {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const isValidPhone = (value: string): boolean =>
  /^[0-9+()\-\s]{8,20}$/.test(value);

export const isValidDomain = (value: string): boolean =>
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i.test(value);
