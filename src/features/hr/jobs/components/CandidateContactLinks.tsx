import { Box, Link, Stack } from '@mui/material';
import { Email as EmailIcon, Phone as PhoneIcon, LinkedIn as LinkedInIcon, Language as LanguageIcon } from '@mui/icons-material';
import type { CandidateItem } from '../model/types';
import { RevealablePhone } from './RevealablePhone';

interface CandidateContactLinksProps {
  candidate: CandidateItem;
}

export function CandidateContactLinks({ candidate }: CandidateContactLinksProps) {
  const { candidate: profile, resumeUrl } = candidate;
  const showExtended = profile.visibility === 'public';

  return (
    <Stack spacing={1}>
      {profile.email && (
        <Stack direction="row" spacing={1} alignItems="center">
          <EmailIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
          <Link
            href={`mailto:${profile.email}`}
            component="a"
            target="_blank"
            rel="noopener noreferrer"
            sx={{ textDecoration: 'none', fontSize: '0.875rem' }}
          >
            {profile.email}
          </Link>
        </Stack>
      )}
      {profile.phone && (
        <Stack direction="row" spacing={1} alignItems="center">
          <PhoneIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
          <RevealablePhone phone={profile.phone} />
        </Stack>
      )}
      {showExtended && profile.linkedinUrl && (
        <Stack direction="row" spacing={1} alignItems="center">
          <LinkedInIcon sx={{ fontSize: 18, color: 'primary.main' }} />
          <Link
            href={profile.linkedinUrl}
            component="a"
            target="_blank"
            rel="noopener noreferrer"
            sx={{ textDecoration: 'none', fontSize: '0.875rem' }}
          >
            Xem LinkedIn
          </Link>
        </Stack>
      )}
      {showExtended && profile.portfolioUrl && (
        <Stack direction="row" spacing={1} alignItems="center">
          <LanguageIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
          <Link
            href={profile.portfolioUrl}
            component="a"
            target="_blank"
            rel="noopener noreferrer"
            sx={{ textDecoration: 'none', fontSize: '0.875rem' }}
          >
            Portfolio
          </Link>
        </Stack>
      )}
      {showExtended && profile.personalWebsite && (
        <Stack direction="row" spacing={1} alignItems="center">
          <LanguageIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
          <Link
            href={profile.personalWebsite}
            component="a"
            target="_blank"
            rel="noopener noreferrer"
            sx={{ textDecoration: 'none', fontSize: '0.875rem' }}
          >
            Website cá nhân
          </Link>
        </Stack>
      )}
      {resumeUrl && (
        <Stack direction="row" spacing={1} alignItems="center">
          <Box
            component="a"
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              textDecoration: 'none',
              fontSize: '0.875rem',
              color: 'primary.main',
              '&:hover': { textDecoration: 'underline' }
            }}
          >
            📄 Xem CV
          </Box>
        </Stack>
      )}
    </Stack>
  );
}
