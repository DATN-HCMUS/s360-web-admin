import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import apiClient from 'shared/api/client';
import { notifyError, notifySuccess } from 'utils/notification';
import { COMPANY_MEMBER_ROLES } from 'shared/constants/roles';
import {
  useActiveMembers,
  useAddInviteDomain,
  useCreateInvite,
  useDeactivateMember,
  useInviteDomainPolicy,
  useInvites,
  useReactivateMember,
  useRemoveInviteDomain,
  useRevokeInvite,
  useUpdateMemberRole
} from '../index';
import type { ActiveMember, CompanyInviteRole } from '../index';
import type { CompanyInvite } from '../model/types';
import { getErrorMessage, type TeamTab } from '../model/teamHelpers';

export function useHrTeamPage() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TeamTab>('overview');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<CompanyInviteRole>('member_hr');
  const [newDomain, setNewDomain] = useState('');
  const [lastInvite, setLastInvite] = useState<CompanyInvite | null>(null);

  const [roleMenuAnchorEl, setRoleMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [roleMenuMember, setRoleMenuMember] = useState<ActiveMember | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<ActiveMember | null>(null);
  const [deactivateReason, setDeactivateReason] = useState('');
  const [reassignToMemberId, setReassignToMemberId] = useState('');

  const {
    data: memberContext,
    isLoading: isMemberContextLoading,
    isError: isMemberContextError,
    error: memberContextError,
    refetch: refetchMemberContext
  } = useQuery({
    queryKey: ['hr-member-context', 'team-page'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/hr/members/me-role');
      return response.data?.data as { role: string; status: string };
    },
    staleTime: 1000 * 60,
    retry: false
  });

  const isOwner = memberContext?.role === COMPANY_MEMBER_ROLES.OWNER;

  const {
    data: domainPolicy,
    isLoading: isPolicyLoading,
    isError: isPolicyError,
    error: policyError,
    refetch: refetchPolicy
  } = useInviteDomainPolicy(isOwner);

  const {
    data: activeMembers = [],
    isLoading: isActiveMembersLoading,
    isError: isActiveMembersError,
    error: activeMembersError,
    refetch: refetchActiveMembers
  } = useActiveMembers();

  const {
    data: sentInvites = [],
    isLoading: isInvitesLoading,
    isError: isInvitesError,
    error: invitesError,
    refetch: refetchInvites
  } = useInvites(isOwner);

  const addDomainMutation = useAddInviteDomain();
  const removeDomainMutation = useRemoveInviteDomain();
  const createInviteMutation = useCreateInvite();
  const revokeInviteMutation = useRevokeInvite();
  const updateRoleMutation = useUpdateMemberRole();
  const deactivateMemberMutation = useDeactivateMember();
  const reactivateMemberMutation = useReactivateMember();

  const isAnyLoading = isMemberContextLoading || isActiveMembersLoading || (isOwner && (isInvitesLoading || isPolicyLoading));

  const summaryCards = useMemo(
    () => [
      { label: t('team.summary.totalMembers', 'Tổng thành viên'), value: activeMembers.length },
      { label: t('team.summary.active', 'Đang hoạt động'), value: activeMembers.filter((m) => m.status === 'active').length },
      { label: t('team.summary.deactivated', 'Đã vô hiệu hóa'), value: activeMembers.filter((m) => m.status === 'inactive').length },
      ...(isOwner ? [{ label: t('team.summary.activeInvites', 'Lời mời đang hiệu lực'), value: sentInvites.length }] : [])
    ],
    [activeMembers, isOwner, sentInvites.length, t]
  );

  const tabItems: Array<{ value: TeamTab; label: string }> = [
    { value: 'overview', label: t('team.tab.overview', 'Tổng quan') },
    { value: 'members', label: t('team.tab.members', 'Thành viên') },
    ...(isOwner
      ? [
          { value: 'invites' as TeamTab, label: t('team.tab.invites', 'Lời mời') },
          { value: 'domains' as TeamTab, label: t('team.tab.domains', 'Chính sách tên miền') }
        ]
      : [])
  ];

  useEffect(() => {
    if (!isOwner && (activeTab === 'invites' || activeTab === 'domains')) {
      setActiveTab('members');
    }
  }, [activeTab, isOwner]);

  const handleCreateInvite = () => {
    if (!inviteEmail.trim()) {
      notifyError('Vui lòng nhập email mời.');
      return;
    }
    createInviteMutation.mutate(
      { email: inviteEmail.trim(), role: inviteRole },
      {
        onSuccess: (invite) => {
          setLastInvite(invite);
          setInviteEmail('');
          notifySuccess('Tạo lời mời thành công.');
        },
        onError: (err) => notifyError(getErrorMessage(err, 'Không thể tạo lời mời.'))
      }
    );
  };

  const handleCopyToken = async () => {
    if (!lastInvite?.token) return;
    try {
      await navigator.clipboard.writeText(lastInvite.token);
      notifySuccess('Đã sao chép token lời mời.');
    } catch {
      notifyError('Không thể sao chép token lời mời.');
    }
  };

  const handleCopyAcceptLink = async () => {
    if (!lastInvite?.token) return;
    const acceptLink = `${window.location.origin}/hr/auth/accept-invite?token=${encodeURIComponent(lastInvite.token)}`;
    try {
      await navigator.clipboard.writeText(acceptLink);
      notifySuccess('Đã sao chép liên kết chấp nhận lời mời.');
    } catch {
      notifyError('Không thể sao chép liên kết chấp nhận lời mời.');
    }
  };

  const handleAddDomain = () => {
    if (!newDomain.trim()) {
      notifyError('Vui lòng nhập tên miền.');
      return;
    }
    addDomainMutation.mutate(
      { domain: newDomain.trim() },
      {
        onSuccess: () => {
          setNewDomain('');
          notifySuccess('Đã thêm tên miền whitelist.');
        },
        onError: (err) => notifyError(getErrorMessage(err, 'Không thể thêm tên miền.'))
      }
    );
  };

  const handleRemoveDomain = (domainId: string) => {
    removeDomainMutation.mutate(domainId, {
      onSuccess: () => notifySuccess('Đã xóa tên miền whitelist.'),
      onError: (err) => notifyError(getErrorMessage(err, 'Không thể xóa tên miền.'))
    });
  };

  const handleRevokeInvite = (inviteId: string) => {
    revokeInviteMutation.mutate(inviteId, {
      onSuccess: () => notifySuccess('Đã thu hồi lời mời.'),
      onError: (err) => notifyError(getErrorMessage(err, 'Không thể thu hồi lời mời.'))
    });
  };

  const handleOpenRoleMenu = (event: React.MouseEvent<HTMLElement>, member: ActiveMember) => {
    setRoleMenuAnchorEl(event.currentTarget);
    setRoleMenuMember(member);
  };

  const handleCloseRoleMenu = () => {
    if (updateRoleMutation.isPending) return;
    setRoleMenuAnchorEl(null);
    setRoleMenuMember(null);
  };

  const handleUpdateRole = (role: CompanyInviteRole) => {
    if (!roleMenuMember) return;
    updateRoleMutation.mutate(
      { memberId: roleMenuMember.id, role },
      {
        onSuccess: () => {
          notifySuccess('Đã cập nhật vai trò thành viên.');
          handleCloseRoleMenu();
        },
        onError: (err) => notifyError(getErrorMessage(err, 'Không thể cập nhật vai trò thành viên.'))
      }
    );
  };

  const openDeactivateDialog = (member: ActiveMember) => {
    setDeactivateTarget(member);
    setDeactivateReason('');
    setReassignToMemberId('');
  };

  const closeDeactivateDialog = () => {
    if (deactivateMemberMutation.isPending) return;
    setDeactivateTarget(null);
    setDeactivateReason('');
    setReassignToMemberId('');
  };

  const handleConfirmDeactivate = () => {
    if (!deactivateTarget) return;
    deactivateMemberMutation.mutate(
      {
        memberId: deactivateTarget.id,
        reassignToMemberId: reassignToMemberId || undefined,
        reason: deactivateReason || undefined
      },
      {
        onSuccess: () => {
          notifySuccess('Đã vô hiệu hóa thành viên.');
          closeDeactivateDialog();
        },
        onError: (err) => notifyError(getErrorMessage(err, 'Không thể vô hiệu hóa thành viên.'))
      }
    );
  };

  const handleReactivateMember = (member: ActiveMember) => {
    reactivateMemberMutation.mutate(
      { memberId: member.id },
      {
        onSuccess: () => notifySuccess('Đã kích hoạt lại thành viên.'),
        onError: (err) => notifyError(getErrorMessage(err, 'Không thể kích hoạt lại thành viên.'))
      }
    );
  };

  return {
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
    isCreatingInvite: createInviteMutation.isPending,
    isRevokingInvite: revokeInviteMutation.isPending,
    isAddingDomain: addDomainMutation.isPending,
    isRemovingDomain: removeDomainMutation.isPending,
    isUpdatingRole: updateRoleMutation.isPending,
    isDeactivating: deactivateMemberMutation.isPending,
    isReactivating: reactivateMemberMutation.isPending,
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
  };
}
