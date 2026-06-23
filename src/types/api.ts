// ── Auth ──
export type UserRole = "student" | "teacher" | "admin"

export interface RegisterRequest {
  email: string
  password: string
  full_name: string
  role: UserRole
}

export interface UserProfile {
  id_: string
  email: string
  full_name: string
  role: UserRole
}

export interface RegisterResponse {
  user: UserProfile
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  access_token: string
  refresh_token: string
  expires_in: number
}

export interface RefreshRequest {
  refresh_token: string
}

export interface LogoutRequest {
  refresh_token: string
}

export interface PasswordResetRequest {
  email: string
}

export interface PasswordResetConfirm {
  email: string
  otp: string
  new_password: string
}

// ── Users (Admin) ──
export interface UserView {
  id_: string
  email: string
  full_name: string
  role: UserRole
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateUser {
  email: string
  password: string
  full_name: string
  role: UserRole
}

export interface UserFilters {
  id_?: string
  email?: string
  role?: UserRole
  is_active?: boolean
  deleted?: boolean
}

// ── Subjects ──
export interface SubjectTreeItem {
  id_: string
  name: string
  children: SubjectTreeItem[]
}

export interface SubjectTreeResponse {
  subjects: SubjectTreeItem[]
}

export interface SubjectView {
  id_: string
  name: string
  parent_id: string | null
  created_at: string
  updated_at: string
}

export interface CreateSubjectRequest {
  name: string
  parent_id?: string | null
}

export interface UpdateSubjectRequest {
  name?: string
  parent_id?: string | null
}

// ── Tests ──
export type TestStatus = "draft" | "published" | "archived"

export interface SubjectBrief {
  id_: string
  name: string
}

export interface SubjectPathNode {
  id_: string
  title: string
}

export interface CatalogTestItem {
  id_: string
  title: string
  description: string | null
  subject: { id_: string }
  subject_path: SubjectPathNode[]
  time_limit_seconds: number | null
  question_count: number
  total_points: number
  passing_score_pct: number
  max_attempts: number
  cover_image_url: string | null
  created_at: string
}

export interface PaginationInfo {
  page: number
  page_size: number
  total: number
  total_pages: number
}

export interface CatalogResponse {
  data: CatalogTestItem[]
  pagination: PaginationInfo
}

export interface TestView {
  id_: string
  teacher_id: string
  subject_id: string
  title: string
  description: string
  cover_image_url: string | null
  status: TestStatus
  time_limit_seconds: number | null
  passing_score_pct: number
  shuffle_questions: boolean
  shuffle_answers: boolean
  max_attempts: number
  allow_review: boolean
  question_count: number
  total_points: number
  created_at: string
  updated_at: string
}

export interface TestDetailView extends TestView {
  attempts_used: number
  attempts_remaining: number
  subject_path: SubjectPathNode[]
}

export interface CreateTestRequest {
  title: string
  description: string
  subject_id: string
  cover_image_url?: string | null
  time_limit_seconds?: number | null
  passing_score_pct?: number
  shuffle_questions?: boolean
  shuffle_answers?: boolean
  max_attempts?: number
  allow_review?: boolean
}

export interface UpdateTestRequest {
  title?: string
  description?: string
  subject_id?: string
  cover_image_url?: string | null
  time_limit_seconds?: number | null
  passing_score_pct?: number
  shuffle_questions?: boolean
  shuffle_answers?: boolean
  max_attempts?: number
  allow_review?: boolean
}

// ── Questions ──
export type QuestionType = "single_choice" | "multiple_choice" | "true_false" | "text_input"

export interface AnswerOptionRequest {
  body: string
  is_correct: boolean
  position: number
}

export interface AnswerOptionView {
  id_: string
  body: string
  is_correct: boolean
  position: number
}

export interface AnswerOptionBrief {
  id_: string
  body: string
  position: number
}

export interface CreateQuestionRequest {
  type: QuestionType
  body: string
  explanation?: string
  points?: number
  position: number
  answer_options: AnswerOptionRequest[]
}

export interface UpdateQuestionRequest {
  type?: QuestionType
  body?: string
  explanation?: string
  points?: number
  position?: number
  answer_options?: AnswerOptionRequest[]
}

export interface QuestionView {
  id_: string
  test_id: string
  type: QuestionType
  body: string
  explanation: string | null
  points: number
  position: number
  answer_options: AnswerOptionView[]
}

export interface ReorderRequest {
  order: string[]
}

// ── Attempts ──
export type AttemptStatus = "in_progress" | "submitted" | "expired"

export interface StartAttemptResponse {
  attempt_id: string
  started_at: string
  expires_at: string | null
  question_count: number
}

export interface AttemptQuestionItem {
  id_: string
  type: QuestionType
  body: string
  points: number
  position: number
  answer_options: AnswerOptionBrief[]
}

export interface AttemptQuestionsResponse {
  questions: AttemptQuestionItem[]
}

export interface SaveAnswerRequest {
  selected_option_ids?: string[]
  text_answer?: string
}

export interface SaveAnswerResponse {
  question_id: string
  saved_at: string
}

export interface SubmitResponse {
  attempt_id: string
  status: AttemptStatus
  submitted_at: string
  score_raw: number
  score_max: number
  score_pct: number
  passed: boolean
}

export interface YourAnswer {
  selected_option_ids?: string[]
  text_answer?: string
}

export interface ReviewQuestionItem {
  id_: string
  body: string
  points_earned: number
  points_max: number
  is_correct: boolean
  your_answer: YourAnswer
  correct_options: string[]
  explanation: string | null
}

export interface ReviewAttemptInfo {
  id_: string
  score_pct: number
  passed: boolean
}

export interface ReviewResponse {
  attempt: ReviewAttemptInfo
  questions: ReviewQuestionItem[]
}

export interface AttemptListItem {
  id_: string
  status: AttemptStatus
  started_at: string
  submitted_at: string | null
  score_pct: number | null
  passed: boolean | null
}

// ── Admin ──
export interface AdminStats {
  total_users: number
  total_teachers: number
  total_students: number
  total_tests: number
  total_published_tests: number
  total_attempts: number
  total_submitted_attempts: number
  total_subjects: number
}
