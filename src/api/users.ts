import api from "./client"
import type { UserView, CreateUser } from "@/types/api"

export const usersApi = {
  list: () => api.get<UserView[]>("/users").then((r) => r.data),

  get: (id: string) =>
    api.get<UserView>(`/users/${id}`).then((r) => r.data),

  create: (data: CreateUser) =>
    api.post<UserView>("/users", data).then((r) => r.data),

  remove: (id: string) =>
    api.delete<void>(`/users/${id}`).then((r) => r.data),

  activate: (id: string) =>
    api.patch<UserView>(`/users/${id}/activate`).then((r) => r.data),

  deactivate: (id: string) =>
    api.patch<UserView>(`/users/${id}/deactivate`).then((r) => r.data),
}
