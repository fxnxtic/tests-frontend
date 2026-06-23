import api from "./client"
import type {
  SubjectTreeResponse,
  SubjectView,
  CreateSubjectRequest,
  UpdateSubjectRequest,
} from "@/types/api"

export const subjectsApi = {
  getTree: () =>
    api.get<SubjectTreeResponse>("/subjects").then((r) => r.data),

  get: (id: string) =>
    api.get<SubjectView>(`/subjects/${id}`).then((r) => r.data),

  create: (data: CreateSubjectRequest) =>
    api.post<SubjectView>("/subjects", data).then((r) => r.data),

  update: (id: string, data: UpdateSubjectRequest) =>
    api.patch<SubjectView>(`/subjects/${id}`, data).then((r) => r.data),

  remove: (id: string) =>
    api.delete<void>(`/subjects/${id}`).then((r) => r.data),
}
