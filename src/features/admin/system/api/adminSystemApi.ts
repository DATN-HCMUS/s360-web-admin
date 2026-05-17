import { mockSystemApi } from './__mocks__';
import type { ClubRequestFilters, SystemClubFilters } from '../model/types';

const IS_DEV = import.meta.env.DEV;

export const adminSystemApi = {
  listAllClubs: (filters?: SystemClubFilters) => {
    if (IS_DEV) return mockSystemApi.listAllClubs(filters);
    // TODO: return apiClient.get('/admin/system/clubs', { params: filters });
    return mockSystemApi.listAllClubs(filters);
  },
  suspendClub: (clubId: string) => {
    if (IS_DEV) return mockSystemApi.suspendClub(clubId);
    return mockSystemApi.suspendClub(clubId);
  },
  activateClub: (clubId: string) => {
    if (IS_DEV) return mockSystemApi.activateClub(clubId);
    return mockSystemApi.activateClub(clubId);
  },
  listClubRequests: (filters?: ClubRequestFilters) => {
    if (IS_DEV) return mockSystemApi.listClubRequests(filters);
    return mockSystemApi.listClubRequests(filters);
  },
  approveClubRequest: (requestId: string) => {
    if (IS_DEV) return mockSystemApi.approveClubRequest(requestId);
    return mockSystemApi.approveClubRequest(requestId);
  },
  rejectClubRequest: (requestId: string, reason: string) => {
    if (IS_DEV) return mockSystemApi.rejectClubRequest(requestId, reason);
    return mockSystemApi.rejectClubRequest(requestId, reason);
  },
  listOrganizations: () => {
    if (IS_DEV) return mockSystemApi.listOrganizations();
    return mockSystemApi.listOrganizations();
  },
  approveOrganization: (orgId: string) => {
    if (IS_DEV) return mockSystemApi.approveOrganization(orgId);
    return mockSystemApi.approveOrganization(orgId);
  },
  rejectOrganization: (orgId: string) => {
    if (IS_DEV) return mockSystemApi.rejectOrganization(orgId);
    return mockSystemApi.rejectOrganization(orgId);
  }
};
