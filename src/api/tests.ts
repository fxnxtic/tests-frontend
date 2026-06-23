import api from "./client"
import type {
  CatalogResponse,
  TestDetailView,
  TestView,
  CreateTestRequest,
  UpdateTestRequest,
  QuestionView,
  CreateQuestionRequest,
  UpdateQuestionRequest,
  ReorderRequest,
} from "@/types/api"

export interface CatalogParams {
  page?: number
  page_size?: number
  subject_id?: string
  timed?: boolean
  q?: string
}

export const testsApi = {
  // Catalog (student)
  listPublished: (params?: CatalogParams) =>
    api.get<CatalogResponse>("/tests", { params }).then((r) => r.data),

  getDetail: (id: string) =>
    api.get<TestDetailView>(`/tests/${id}`).then((r) => r.data),

  // Management (teacher/admin) — same endpoint, returns catalog format
  list: () => api.get<CatalogResponse>("/tests").then((r) => r.data),

  get: (id: string) =>
    api.get<TestView>(`/tests/${id}`).then((r) => r.data),

  create: (data: CreateTestRequest) =>
    api.post<TestView>("/tests", data).then((r) => r.data),

  update: (id: string, data: UpdateTestRequest) =>
    api.patch<TestView>(`/tests/${id}`, data).then((r) => r.data),

  remove: (id: string) =>
    api.delete<void>(`/tests/${id}`).then((r) => r.data),

  publish: (id: string) =>
    api.post<TestView>(`/tests/${id}/publish`).then((r) => r.data),

  duplicate: (id: string) =>
    api.post<TestView>(`/tests/${id}/duplicate`).then((r) => r.data),

  // Questions
  listQuestions: (testId: string) =>
    api.get<QuestionView[]>(`/tests/${testId}/questions`).then((r) => r.data),

  addQuestion: (testId: string, data: CreateQuestionRequest) =>
    api.post<QuestionView>(`/tests/${testId}/questions`, data).then((r) => r.data),

  updateQuestion: (testId: string, questionId: string, data: UpdateQuestionRequest) =>
    api.patch<QuestionView>(`/tests/${testId}/questions/${questionId}`, data).then((r) => r.data),

  deleteQuestion: (testId: string, questionId: string) =>
    api.delete<void>(`/tests/${testId}/questions/${questionId}`).then((r) => r.data),

  reorderQuestions: (testId: string, data: ReorderRequest) =>
    api.post<void>(`/tests/${testId}/questions/reorder`, data).then((r) => r.data),
}
