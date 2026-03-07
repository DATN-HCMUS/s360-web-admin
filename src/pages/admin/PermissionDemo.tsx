import { Box, Typography, Stack, Chip, Button, Alert, Divider, Tooltip, Grid } from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  CheckCircleOutlined,
  CancelOutlined,
  LockOpen,
  Lock,
  Add,
  Edit,
  Delete,
  Visibility,
  Settings,
  Comment,
  Article,
  Person,
  AssignmentOutlined,
  WarningAmberOutlined,
  InfoOutlined,
  BlockOutlined,
  Tune
} from '@mui/icons-material';
import { usePermissions } from 'hooks/usePermissions';
import { useAppSelector } from 'redux/hooks';
import { WithPermission } from 'hoc/withPermission';
import MainCard from 'components/cards/MainCard';
import type { Permission } from 'types';
import { useState } from 'react';

export default function PermissionDemo() {
  const { role } = useAppSelector((state) => state.adminAuth);
  const { hasPermission, can, canCreate, canRead, canUpdate, canDelete, canManage, isAdmin, isManager, isMod } = usePermissions();
  const [actionLog, setActionLog] = useState<string[]>([]);

  const logAction = (action: string) => {
    setActionLog((prev) => [`[${new Date().toLocaleTimeString()}] ${action}`, ...prev].slice(0, 10));
  };

  const testPermissions = [
    { resource: 'users', action: 'create' as const },
    { resource: 'users', action: 'read' as const },
    { resource: 'users', action: 'update' as const },
    { resource: 'users', action: 'delete' as const },
    { resource: 'users', action: 'manage' as const },
    { resource: 'posts', action: 'create' as const },
    { resource: 'posts', action: 'read' as const },
    { resource: 'posts', action: 'update' as const },
    { resource: 'posts', action: 'delete' as const },
    { resource: 'comments', action: 'moderate' as const },
    { resource: 'settings', action: 'manage' as const }
  ];

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Box>
        <Typography variant="h3" gutterBottom>
          Permission System Demo
        </Typography>
        <Alert severity="info" icon={<InfoOutlined />}>
          This page demonstrates how the permission system works. Log in with different accounts to see how permissions differ per role.
        </Alert>
      </Box>

      {/* Row 1: Current User + All Permissions */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <MainCard title="Current User" sx={{ height: '100%' }}>
            <Stack spacing={2}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Name
                </Typography>
                <Typography variant="subtitle1" fontWeight={600}>
                  Admin User {/* Tạm thời cứng giá trị vì adminAuth chưa lưu profile đầy đủ */}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Email
                </Typography>
                <Typography variant="body2">admin@system.local</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Role
                </Typography>
                <Box sx={{ mt: 0.5 }}>
                  <Chip label={role || 'UNKNOWN'} color="primary" size="small" />
                </Box>
              </Box>
              <Divider />
              <Box>
                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                  Role Checks
                </Typography>
                <Stack spacing={0.75}>
                  {[
                    { label: 'isAdmin()', value: isAdmin() },
                    { label: 'isManager()', value: isManager() },
                    { label: 'isMod()', value: isMod() }
                  ].map(({ label, value }) => (
                    <Stack key={label} direction="row" alignItems="center" spacing={1}>
                      {value ? (
                        <CheckCircleOutlined fontSize="small" color="success" />
                      ) : (
                        <CancelOutlined fontSize="small" color="disabled" />
                      )}
                      <Typography variant="body2" color={value ? 'text.primary' : 'text.secondary'}>
                        {label}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Box>
            </Stack>
          </MainCard>
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <MainCard title="All Permissions" sx={{ height: '100%' }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Permissions are derived dynamically from your current role: <b>{role || 'UNKNOWN'}</b>. Check the interaction below for
                capability simulation.
              </Typography>
            </Box>
          </MainCard>
        </Grid>
      </Grid>

      {/* Row 2: Permission Tests | Helper Method Tests */}
      <Grid container spacing={3} alignItems="flex-start">
        <Grid size={{ xs: 12, md: 6 }}>
          <MainCard
            title="Permission Tests"
            secondary={
              <Typography variant="caption" color="text.secondary">
                hasPermission() hook
              </Typography>
            }
          >
            <Stack spacing={1}>
              {testPermissions.map(({ resource, action }) => {
                const permission = `${resource}.${action}` as Permission;
                const hasIt = hasPermission(permission);
                return (
                  <Box
                    key={permission}
                    sx={(theme) => ({
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      px: 1.5,
                      py: 1,
                      bgcolor: hasIt ? alpha(theme.palette.primary.main, 0.06) : alpha(theme.palette.text.secondary, 0.1),
                      borderLeft: '3px solid',
                      borderColor: hasIt ? 'primary.main' : 'text.secondary',
                      borderRadius: 1.5
                    })}
                  >
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      {hasIt ? (
                        <CheckCircleOutlined fontSize="small" color="primary" />
                      ) : (
                        <CancelOutlined fontSize="small" color="action" />
                      )}
                      <Typography variant="body2" fontWeight={500} color={hasIt ? 'text.primary' : 'text.secondary'}>
                        {permission}
                      </Typography>
                    </Stack>
                    <Chip
                      label={hasIt ? 'ALLOWED' : 'DENIED'}
                      size="small"
                      color={hasIt ? 'primary' : 'default'}
                      variant={hasIt ? 'filled' : 'outlined'}
                    />
                  </Box>
                );
              })}
            </Stack>
          </MainCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Stack spacing={3}>
            {/* Helper Methods */}
            <MainCard
              title="Helper Methods"
              secondary={
                <Typography variant="caption" color="text.secondary">
                  canCreate, canRead, canUpdate…
                </Typography>
              }
            >
              <Stack spacing={2}>
                {[
                  {
                    label: 'Users Resource',
                    resource: 'users' as const,
                    methods: [
                      { fn: canCreate, name: 'canCreate' },
                      { fn: canRead, name: 'canRead' },
                      { fn: canUpdate, name: 'canUpdate' },
                      { fn: canDelete, name: 'canDelete' },
                      { fn: canManage, name: 'canManage' }
                    ]
                  },
                  {
                    label: 'Posts Resource',
                    resource: 'posts' as const,
                    methods: [
                      { fn: canCreate, name: 'canCreate' },
                      { fn: canRead, name: 'canRead' },
                      { fn: canUpdate, name: 'canUpdate' },
                      { fn: canDelete, name: 'canDelete' }
                    ]
                  }
                ].map(({ label, resource, methods }, i) => (
                  <Box key={resource}>
                    {i > 0 && <Divider sx={{ mb: 2 }} />}
                    <Typography variant="subtitle2" gutterBottom>
                      {label}
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {methods.map(({ fn, name }) => (
                        <Chip
                          key={name}
                          label={`${name}('${resource}'): ${fn(resource)}`}
                          size="small"
                          color={fn(resource) ? 'primary' : 'default'}
                          variant={fn(resource) ? 'filled' : 'outlined'}
                        />
                      ))}
                    </Stack>
                  </Box>
                ))}
                <Divider />
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Custom Action
                  </Typography>
                  <Chip
                    label={`can('moderate', 'comments'): ${can('moderate', 'comments')}`}
                    size="small"
                    color={can('moderate', 'comments') ? 'primary' : 'default'}
                    variant={can('moderate', 'comments') ? 'filled' : 'outlined'}
                  />
                </Box>
              </Stack>
            </MainCard>

            {/* Component Protection */}
            <MainCard
              title="Component Protection"
              secondary={
                <Typography variant="caption" color="text.secondary">
                  WithPermission HOC
                </Typography>
              }
            >
              <Alert severity="warning">
                WithPermission HOC and usePermissions hooks simulate logic for demo based on role. In a real scenario, this connects to a
                permissions array from JWT/DB!
              </Alert>

              <Stack spacing={1.5} sx={{ mt: 2 }}>
                <WithPermission permission="users.create">
                  <Alert severity="success" icon={<LockOpen fontSize="small" />} sx={{ py: 0.5 }}>
                    Visible with <strong>users.create</strong>
                  </Alert>
                </WithPermission>
                <WithPermission permission="users.delete">
                  <Alert severity="warning" icon={<WarningAmberOutlined fontSize="small" />} sx={{ py: 0.5 }}>
                    Visible with <strong>users.delete</strong> — Danger zone
                  </Alert>
                </WithPermission>
                <WithPermission permission="settings.manage">
                  <Alert severity="info" icon={<Tune fontSize="small" />} sx={{ py: 0.5 }}>
                    Visible with <strong>settings.manage</strong>
                  </Alert>
                </WithPermission>
                <WithPermission permission="posts.create">
                  <Button variant="contained" color="primary" startIcon={<Add />} fullWidth size="small">
                    Create New Post (posts.create)
                  </Button>
                </WithPermission>
                <WithPermission permission="users.delete">
                  <Button variant="outlined" color="error" startIcon={<Delete />} fullWidth size="small">
                    Delete User (users.delete)
                  </Button>
                </WithPermission>
                <WithPermission permission={'system.nuclear' as Permission}>
                  <Alert severity="error" icon={<BlockOutlined fontSize="small" />} sx={{ py: 0.5 }}>
                    Nuclear — nobody has this permission
                  </Alert>
                </WithPermission>
                <WithPermission
                  permission={'nonexistent.permission' as Permission}
                  fallback={
                    <Alert severity="error" icon={<Lock fontSize="small" />} sx={{ py: 0.5 }}>
                      You do not have this permission
                    </Alert>
                  }
                >
                  <Alert severity="success" icon={<LockOpen fontSize="small" />} sx={{ py: 0.5 }}>
                    You have this permission
                  </Alert>
                </WithPermission>
              </Stack>
            </MainCard>
          </Stack>
        </Grid>
      </Grid>

      {/* Row 3: Interactive Actions (full width, 2-col internal) */}
      <MainCard
        title="Interactive Actions"
        secondary={
          <Typography variant="caption" color="text.secondary">
            Buttons only shown if user has the corresponding permission
          </Typography>
        }
      >
        <Grid container spacing={3}>
          {/* Users */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack spacing={1.5}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Person fontSize="small" color="primary" />
                <Typography variant="subtitle1" fontWeight={600}>
                  User Management
                </Typography>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                manager-limited has no users.create/delete; manager-full has full access
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Tooltip title={canRead('users') ? 'Has permission' : 'No permission'}>
                  <span>
                    <Button
                      variant="outlined"
                      color="primary"
                      size="small"
                      startIcon={<Visibility />}
                      disabled={!canRead('users')}
                      onClick={() => logAction('View users list (users.read)')}
                    >
                      View
                    </Button>
                  </span>
                </Tooltip>
                <WithPermission permission="users.create">
                  <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    startIcon={<Add />}
                    onClick={() => logAction('Create new user (users.create)')}
                  >
                    Create
                  </Button>
                </WithPermission>
                <WithPermission permission="users.update">
                  <Button
                    variant="outlined"
                    color="secondary"
                    size="small"
                    startIcon={<Edit />}
                    onClick={() => logAction('Edit user (users.update)')}
                  >
                    Edit
                  </Button>
                </WithPermission>
                <WithPermission permission="users.delete">
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    startIcon={<Delete />}
                    onClick={() => logAction('Delete user (users.delete)')}
                  >
                    Delete
                  </Button>
                </WithPermission>
                <WithPermission permission="users.manage">
                  <Button
                    variant="contained"
                    color="secondary"
                    size="small"
                    startIcon={<Settings />}
                    onClick={() => logAction('Manage users (users.manage)')}
                  >
                    Manage
                  </Button>
                </WithPermission>
              </Stack>
            </Stack>
          </Grid>

          {/* Posts */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack spacing={1.5}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Article fontSize="small" color="primary" />
                <Typography variant="subtitle1" fontWeight={600}>
                  Post Management
                </Typography>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                manager-full has posts.delete; manager-limited does not
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Tooltip title={canRead('posts') ? 'Has permission' : 'No permission'}>
                  <span>
                    <Button
                      variant="outlined"
                      color="primary"
                      size="small"
                      startIcon={<Visibility />}
                      disabled={!canRead('posts')}
                      onClick={() => logAction('View posts (posts.read)')}
                    >
                      View
                    </Button>
                  </span>
                </Tooltip>
                <WithPermission permission="posts.create">
                  <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    startIcon={<Add />}
                    onClick={() => logAction('Create post (posts.create)')}
                  >
                    Create
                  </Button>
                </WithPermission>
                <WithPermission permission="posts.update">
                  <Button
                    variant="outlined"
                    color="secondary"
                    size="small"
                    startIcon={<Edit />}
                    onClick={() => logAction('Edit post (posts.update)')}
                  >
                    Edit
                  </Button>
                </WithPermission>
                <WithPermission permission="posts.delete">
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    startIcon={<Delete />}
                    onClick={() => logAction('Delete post (posts.delete)')}
                  >
                    Delete
                  </Button>
                </WithPermission>
              </Stack>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Divider />
          </Grid>

          {/* Comments */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack spacing={1.5}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Comment fontSize="small" color="primary" />
                <Typography variant="subtitle1" fontWeight={600}>
                  Comment Moderation
                </Typography>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                mod-basic (moderate only) vs mod-senior (can also delete)
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Tooltip title={canRead('comments') ? 'Has permission' : 'No permission'}>
                  <span>
                    <Button
                      variant="outlined"
                      color="primary"
                      size="small"
                      startIcon={<Visibility />}
                      disabled={!canRead('comments')}
                      onClick={() => logAction('View comments (comments.read)')}
                    >
                      View
                    </Button>
                  </span>
                </Tooltip>
                <WithPermission permission="comments.moderate">
                  <Button
                    variant="contained"
                    color="secondary"
                    size="small"
                    startIcon={<Tune />}
                    onClick={() => logAction('Moderate comment (comments.moderate)')}
                  >
                    Moderate
                  </Button>
                </WithPermission>
                <WithPermission permission="comments.delete">
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    startIcon={<Delete />}
                    onClick={() => logAction('Delete comment (comments.delete)')}
                  >
                    Delete
                  </Button>
                </WithPermission>
              </Stack>
            </Stack>
          </Grid>

          {/* Settings */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack spacing={1.5}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Settings fontSize="small" color="primary" />
                <Typography variant="subtitle1" fontWeight={600}>
                  Settings Management
                </Typography>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Only admin and manager-full have settings.manage
              </Typography>
              <WithPermission
                permission="settings.manage"
                fallback={
                  <Alert severity="warning" icon={<Lock fontSize="small" />} sx={{ py: 0.5 }}>
                    No <strong>settings.manage</strong> — admin or manager-full only
                  </Alert>
                }
              >
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<Settings />}
                  fullWidth
                  onClick={() => logAction('Manage settings (settings.manage)')}
                >
                  Manage Settings (High Privilege)
                </Button>
              </WithPermission>
            </Stack>
          </Grid>
        </Grid>
      </MainCard>

      {/* Action Log */}
      {actionLog.length > 0 && (
        <MainCard
          title="Action Log"
          secondary={
            <Button size="small" variant="outlined" color="error" startIcon={<Delete fontSize="small" />} onClick={() => setActionLog([])}>
              Clear
            </Button>
          }
        >
          <Box
            sx={(theme) => ({
              bgcolor: theme.palette.mode === 'dark' ? 'grey.900' : 'grey.50',
              border: '1px solid',
              borderColor: 'divider',
              p: 2,
              borderRadius: 2,
              fontFamily: 'monospace',
              fontSize: '0.8125rem'
            })}
          >
            <Stack spacing={0.5}>
              {actionLog.map((log, index) => (
                <Stack key={index} direction="row" spacing={1} alignItems="flex-start">
                  <AssignmentOutlined sx={{ fontSize: 14, mt: '2px', color: 'text.secondary', flexShrink: 0 }} />
                  <Typography variant="caption" sx={{ fontFamily: 'inherit', color: 'text.primary' }}>
                    {log}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
        </MainCard>
      )}
    </Stack>
  );
}
