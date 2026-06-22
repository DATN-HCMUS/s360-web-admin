import { LocalOfferOutlined } from '@mui/icons-material';
import { Alert, Box, Chip, Paper, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import type { HrJobDetail } from '../model/types';

interface JobSuggestedSkillsPanelProps {
  job: HrJobDetail;
}

export default function JobSuggestedSkillsPanel({ job }: JobSuggestedSkillsPanelProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const officialSkills = job.skills ?? [];
  const suggestedSkills = (job.aiExtractedSkills ?? []).filter((skill) => skill.name);
  const usesOfficialSkills = officialSkills.length > 0;

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Box sx={{ color: 'primary.main' }}>
            <LocalOfferOutlined fontSize="small" />
          </Box>
          <Typography variant="h5" fontWeight={700}>
            {t('hr.jobDetail.aiSuggestedSkillsTitle', 'AI-suggested skills')}
          </Typography>
        </Stack>

        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
          {usesOfficialSkills
            ? t(
                'hr.jobDetail.aiSuggestedSkillsOfficialHint',
                'Student fit checks prioritize the skills added by HR. Suggested skills are kept only as a reference.'
              )
            : t(
                'hr.jobDetail.aiSuggestedSkillsFallbackHint',
                'No official skills were added, so Student360 will use these suggested skills for student fit checks.'
              )}
        </Typography>

        {suggestedSkills.length > 0 ? (
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            {suggestedSkills.slice(0, 10).map((skill) => (
              <Chip
                key={`${skill.id ?? skill.name}-${skill.source}`}
                label={skill.name}
                variant={usesOfficialSkills ? 'outlined' : 'filled'}
                sx={{
                  borderRadius: 2,
                  bgcolor: usesOfficialSkills ? 'transparent' : alpha(theme.palette.primary.main, 0.11),
                  borderColor: alpha(theme.palette.primary.main, 0.35),
                  color: usesOfficialSkills ? 'primary.main' : 'primary.dark',
                  fontWeight: 700
                }}
              />
            ))}
          </Stack>
        ) : (
          <Alert severity="info" sx={{ borderRadius: 2 }}>
            {t(
              'hr.jobDetail.aiSuggestedSkillsEmpty',
              'No suggested skills yet. Add official skills or choose a job function with mapped skills for better student fit checks.'
            )}
          </Alert>
        )}
      </Stack>
    </Paper>
  );
}
