import { Alert, Button, Divider, Menu, MenuItem, Stack, Tab, Tabs } from '@mui/material';
import PageShell from 'shared/ui/components/PageShell';
import SectionCard from 'shared/ui/components/SectionCard';
import { DataErrorState } from 'shared/ui/components/DataStates';
import { useHrTeamPage } from '../hooks/useHrTeamPage';
import { mapMemberRoleToInviteRole, roleOptions } from '../model/teamHelpers';
import TeamOverviewTab from '../components/TeamOverviewTab';
import TeamMembersTab from '../components/TeamMembersTab';
import TeamInvitesTab from '../components/TeamInvitesTab';
import TeamDomainsTab from '../components/TeamDomainsTab';
import DeactivateMemberDialog from '../components/DeactivateMemberDialog';
import { useTranslation } from 'react-i18next';

export default function HrTeamPage() {
  const { t } = useTranslation();
  const {
    activeTab,
    setActiveTab,
    tabItems,
    inviteEmail,
    setInviteEmail,
    inviteRole,
    setInviteRole,
    lastInvite,
    newDomain,
    setNewDomain,
    roleMenuAnchorEl,
    roleMenuMember,
    deactivateTarget,
    deactivateReason,
    setDeactivateReason,
    reassignToMemberId,
    setReassignToMemberId,
    domainPolicy,
    activeMembers,
    sentInvites,
    isOwner,
    isAnyLoading,
    summaryCards,
    isMemberContextError,
    memberContextError,
    refetchMemberContext,
    isActiveMembersLoading,
    isActiveMembersError,
    activeMembersError,
    refetchActiveMembers,
    isInvitesLoading,
    isInvitesError,
    invitesError,
    refetchInvites,
    isPolicyLoading,
    isPolicyError,
    policyError,
    refetchPolicy,
    isCreatingInvite,
    isRevokingInvite,
    isAddingDomain,
    isRemovingDomain,
    isUpdatingRole,
    isDeactivating,
    isReactivating,
    handleCreateInvite,
    handleCopyToken,
    handleCopyAcceptLink,
    handleAddDomain,
    handleRemoveDomain,
    handleRevokeInvite,
    handleOpenRoleMenu,
    handleCloseRoleMenu,
    handleUpdateRole,
    openDeactivateDialog,
    closeDeactivateDialog,
    handleConfirmDeactivate,
    handleReactivateMember
  } = useHrTeamPage();

  return (
    <PageShell eyebrow={t('team.eyebrow')} title={t('team.title')} subtitle={t('team.subtitle')}>
      <SectionCard contentSx={{ p: 0 }} showDivider={false}>
        <Stack sx={{ p: 2 }} spacing={2}>
          <Tabs
            value={activeTab}
            onChange={(_, value) => setActiveTab(value)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              px: 1,
              '& .MuiTabs-indicator': { height: 3, borderRadius: 3 },
              '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, minHeight: 44, borderRadius: 2 }
            }}
          >
            {tabItems.map((tab) => (
              <Tab key={tab.value} value={tab.value} label={tab.label} />
            ))}
          </Tabs>

          <Divider />

          {isMemberContextError && (
            <DataErrorState
              message={
                (memberContextError as import('axios').AxiosError<{ message?: string }>)?.response?.data?.message ??
                'Không thể xác minh vai trò của bạn.'
              }
              action={
                <Button size="small" color="inherit" onClick={() => refetchMemberContext()}>
                  Thử lại
                </Button>
              }
              sx={{ p: 0, mx: 1 }}
            />
          )}

          {activeTab === 'overview' && (
            <TeamOverviewTab
              isOwner={isOwner}
              isAnyLoading={isAnyLoading}
              summaryCards={summaryCards}
              inviteEmail={inviteEmail}
              inviteRole={inviteRole}
              onInviteEmailChange={setInviteEmail}
              onInviteRoleChange={setInviteRole}
              onCreateInvite={handleCreateInvite}
              isCreatingInvite={isCreatingInvite}
              lastInvite={lastInvite}
              domainPolicy={domainPolicy}
              onGoToDomains={() => setActiveTab('domains')}
              onCopyToken={handleCopyToken}
              onCopyAcceptLink={handleCopyAcceptLink}
            />
          )}

          {activeTab === 'members' && (
            <TeamMembersTab
              members={activeMembers}
              isLoading={isActiveMembersLoading}
              isError={isActiveMembersError}
              error={activeMembersError}
              isOwner={isOwner}
              isUpdatingRole={isUpdatingRole}
              isDeactivating={isDeactivating}
              isReactivating={isReactivating}
              onRefetch={refetchActiveMembers}
              onOpenRoleMenu={handleOpenRoleMenu}
              onOpenDeactivate={openDeactivateDialog}
              onReactivate={handleReactivateMember}
            />
          )}

          {activeTab === 'invites' && (
            <TeamInvitesTab
              inviteEmail={inviteEmail}
              inviteRole={inviteRole}
              onInviteEmailChange={setInviteEmail}
              onInviteRoleChange={setInviteRole}
              onCreateInvite={handleCreateInvite}
              isCreatingInvite={isCreatingInvite}
              sentInvites={sentInvites}
              isInvitesLoading={isInvitesLoading}
              isInvitesError={isInvitesError}
              invitesError={invitesError}
              onRefetchInvites={refetchInvites}
              onRevokeInvite={handleRevokeInvite}
              isRevokingInvite={isRevokingInvite}
            />
          )}

          {activeTab === 'domains' && (
            <TeamDomainsTab
              domainPolicy={domainPolicy}
              isPolicyLoading={isPolicyLoading}
              isPolicyError={isPolicyError}
              policyError={policyError}
              onRefetchPolicy={refetchPolicy}
              newDomain={newDomain}
              onNewDomainChange={setNewDomain}
              onAddDomain={handleAddDomain}
              isAddingDomain={isAddingDomain}
              onRemoveDomain={handleRemoveDomain}
              isRemovingDomain={isRemovingDomain}
            />
          )}
        </Stack>
      </SectionCard>

      <Alert severity="info" sx={{ borderRadius: 2 }}>
        {t('team.inviteDetailsHint', 'Chấp nhận lời mời thực hiện tại /hr/auth/accept-invite bằng invite token. Token được ẩn trên màn hình này để tăng bảo mật và giữ giao diện admin gọn hơn.')}
      </Alert>

      <DeactivateMemberDialog
        target={deactivateTarget}
        activeMembers={activeMembers}
        reason={deactivateReason}
        reassignToMemberId={reassignToMemberId}
        isPending={isDeactivating}
        onReasonChange={setDeactivateReason}
        onReassignChange={setReassignToMemberId}
        onClose={closeDeactivateDialog}
        onConfirm={handleConfirmDeactivate}
      />

      <Menu anchorEl={roleMenuAnchorEl} open={Boolean(roleMenuAnchorEl && roleMenuMember)} onClose={handleCloseRoleMenu}>
        {roleOptions.map((option) => (
          <MenuItem
            key={option.value}
            selected={option.value === (roleMenuMember ? mapMemberRoleToInviteRole(roleMenuMember.role) : 'member_hr')}
            onClick={() => handleUpdateRole(option.value)}
            disabled={isUpdatingRole}
          >
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </PageShell>
  );
}
