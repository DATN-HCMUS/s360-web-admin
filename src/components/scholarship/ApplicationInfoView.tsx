/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Grid, Typography, Box, Stack, Divider } from '@mui/material';
import FilePreview from 'components/FilePreview';

interface ApplicationInfoViewProps {
  application: {
    studentName: string;
    studentId: string;
    university: string;
    major: string;
    email: string;
    phone: string;
    gpa: number | string;
    year: string;
    summary: string;
    note: string;
    status: string;
    documents: Array<{
      id: string;
      name: string;
      url: string;
    }>;
  };
}

const ApplicationInfoView: React.FC<ApplicationInfoViewProps> = ({ application }) => {
  return (
    <Stack spacing={3}>
      {/* Student Info */}
      <Box>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom color="primary">
          Thông tin sinh viên
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary">
              Họ và tên
            </Typography>
            <Typography variant="body1" fontWeight={600}>
              {application.studentName}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary">
              Mã sinh viên
            </Typography>
            <Typography variant="body1" fontWeight={600}>
              {application.studentId}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary">
              Trường
            </Typography>
            <Typography variant="body1">{application.university}</Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary">
              Ngành học
            </Typography>
            <Typography variant="body1">{application.major}</Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary">
              Email
            </Typography>
            <Typography variant="body1">{application.email}</Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary">
              Số điện thoại
            </Typography>
            <Typography variant="body1">{application.phone}</Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary">
              GPA
            </Typography>
            <Typography variant="body1" fontWeight={700} color="warning.main">
              {application.gpa}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary">
              Năm học
            </Typography>
            <Typography variant="body1">{application.year}</Typography>
          </Grid>
        </Grid>
      </Box>

      <Divider />

      {/* Application Content */}
      <Box>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom color="primary">
          Nội dung ứng tuyển
        </Typography>
        <Stack spacing={2}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Tóm tắt hồ sơ
            </Typography>
            <Typography variant="body2">{application.summary || 'Không có tóm tắt.'}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Lời nhắn / Ghi chú
            </Typography>
            <Typography
              variant="body2"
              sx={{
                p: 1.5,
                bgcolor: 'action.hover',
                borderRadius: 1,
                fontStyle: 'italic',
                border: '1px solid',
                borderColor: 'divider'
              }}
            >
              {application.note ? `"${application.note}"` : 'Không có ghi chú.'}
            </Typography>
          </Box>
        </Stack>
      </Box>

      <Divider />

      {/* Documents with Preview */}
      <Box>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom color="primary">
          Hồ sơ đính kèm
        </Typography>
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          {application.documents?.length > 0 ? (
            application.documents.map((doc: any) => (
              <Grid size={12} key={doc.id}>
                <FilePreview url={doc.url} name={doc.name} />
              </Grid>
            ))
          ) : (
            <Grid size={12}>
              <Typography variant="body2" color="text.secondary">
                Không có hồ sơ đính kèm.
              </Typography>
            </Grid>
          )}
        </Grid>
      </Box>
    </Stack>
  );
};

export default ApplicationInfoView;
