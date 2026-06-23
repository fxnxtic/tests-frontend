import api from "./client"
import type {
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  RefreshRequest,
  LogoutRequest,
  PasswordResetRequest,
  PasswordResetConfirm,
} from "@/types/api"

export const authApi = {
  register: (data: RegisterRequest) =>
    api.post<RegisterResponse>("/auth/register", data).then((r) => r.data),

  login: (data: LoginRequest) =>
    api.post<LoginResponse>("/auth/login", data).then((r) => r.data),

  refresh: (data: RefreshRequest) =>
    api.post<LoginResponse>("/auth/refresh", data).then((r) => r.data),

  logout: (data: LogoutRequest) =>
    api.post<void>("/auth/logout", data).then((r) => r.data),

  requestPasswordReset: (data: PasswordResetRequest) =>
    api.post<void>("/auth/password-reset/request", data).then((r) => r.data),

  confirmPasswordReset: (data: PasswordResetConfirm) =>
    api.post<void>("/auth/password-reset/confirm", data).then((r) => r.data),

  revokeTokens: (userId: string) =>
    api.post<void>(`/auth/admin/users/${userId}/revoke-tokens`).then((r) => r.data),
}
