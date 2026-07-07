export { default as LoginPage } from './login/pages/LoginPage';
export { default as RegisterPage } from './register/pages/RegisterPage';
export { default as AcceptInvitePage } from './accept-invite';
export { useAdminAuthController, useAdminAuth, getDashboardRoute } from './hooks';
export { authApi, authTokenStorage } from './api/authApi';
export type { AcceptInviteRequest, AuthLoginRequest, AuthRegisterRequest, AuthRegisterResponse, AuthTokenResponse } from './model/types';

export { loginSchema } from './login/validation/loginSchema';
export type { LoginInput } from './login/validation/loginSchema';
export { registerSchema } from './register/validation/registerSchema';
export type { RegisterInput } from './register/validation/registerSchema';
