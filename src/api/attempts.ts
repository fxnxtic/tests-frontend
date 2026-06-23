import api from "./client"
import type {
  StartAttemptResponse,
  AttemptQuestionsResponse,
  SaveAnswerRequest,
  SaveAnswerResponse,
  SubmitResponse,
  ReviewResponse,
  AttemptListItem,
} from "@/types/api"

export interface AttemptsListParams {
  page?: number
  page_size?: number
}

export const attemptsApi = {
  start: (testId: string) =>
    api.post<StartAttemptResponse>(`/tests/${testId}/attempts`).then((r) => r.data),

  getQuestions: (attemptId: string) =>
    api.get<AttemptQuestionsResponse>(`/attempts/${attemptId}/questions`).then((r) => r.data),

  saveAnswer: (attemptId: string, questionId: string, data: SaveAnswerRequest) =>
    api.put<SaveAnswerResponse>(`/attempts/${attemptId}/answers/${questionId}`, data).then((r) => r.data),

  submit: (attemptId: string) =>
    api.post<SubmitResponse>(`/attempts/${attemptId}/submit`).then((r) => r.data),

  review: (attemptId: string) =>
    api.get<ReviewResponse>(`/attempts/${attemptId}/review`).then((r) => r.data),

  myAttempts: (testId: string) =>
    api.get<AttemptListItem[]>(`/tests/${testId}/my-attempts`).then((r) => r.data),

  testAttempts: (testId: string, params?: AttemptsListParams) =>
    api.get<AttemptListItem[]>(`/tests/${testId}/attempts`, { params }).then((r) => r.data),

  exportCsv: (testId: string) =>
    api.get<Blob>(`/tests/${testId}/attempts/export`, { responseType: "blob" }).then((r) => r.data),
}
