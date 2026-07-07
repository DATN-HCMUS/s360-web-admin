export interface AuthLoginRequest {
  email: string;
  password: string;
}

export interface AuthRegisterRequest {
  email: string;
  password: string;
  full_name: string;
}

export interface AcceptInviteRequest {
  token: string;
  password: string;
}

export interface AuthTokenResponse {
  access_token: string;
  refresh_token: string;
}

export interface AuthRegisterResponse {
  account_id: string;
  email: string;
  full_name: string;
  role: string;
}

export const AUTH_ACCESS_TOKEN_KEY = 'admin_access_token';
export const AUTH_REFRESH_TOKEN_KEY = 'admin_refresh_token';
export const AUTH_ROLE_KEY = 'admin_role';
