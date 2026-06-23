import { BrowserRouter, Routes, Route } from "react-router-dom"
import { AuthProvider } from "@/contexts/AuthContext"
import { QueryProvider } from "@/contexts/QueryProvider"
import { AppLayout } from "@/components/layout/AppLayout"
import { AuthLayout } from "@/components/layout/AuthLayout"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"

import { LoginPage } from "@/pages/LoginPage"
import { RegisterPage } from "@/pages/RegisterPage"
import { RedirectPage } from "@/pages/RedirectPage"
import { CatalogPage } from "@/pages/CatalogPage"
import { TestDetailPage } from "@/pages/TestDetailPage"
import { AttemptPage } from "@/pages/AttemptPage"
import { ReviewPage } from "@/pages/ReviewPage"
import { MyAttemptsPage } from "@/pages/MyAttemptsPage"
import { TeacherTestsPage } from "@/pages/TeacherTestsPage"
import { TeacherTestFormPage } from "@/pages/TeacherTestFormPage"
import { TeacherTestDetailPage } from "@/pages/TeacherTestDetailPage"
import { TestAttemptsPage } from "@/pages/TestAttemptsPage"
import { AdminDashboardPage } from "@/pages/AdminDashboardPage"
import { AdminUsersPage } from "@/pages/AdminUsersPage"
import { AdminSubjectsPage } from "@/pages/AdminSubjectsPage"

export default function App() {
  return (
    <QueryProvider>
      <AuthProvider>
        <BrowserRouter>
          <TooltipProvider>
          <Routes>
            {/* Public auth routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Authenticated routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                {/* Redirect root by role */}
                <Route index element={<RedirectPage />} />

                {/* Student routes */}
                <Route element={<ProtectedRoute allowedRoles={["student", "teacher", "admin"]} />}>
                  <Route path="/tests" element={<CatalogPage />} />
                  <Route path="/tests/:id" element={<TestDetailPage />} />
                  <Route path="/my-attempts" element={<MyAttemptsPage />} />
                </Route>

                {/* Attempt routes (any authenticated user) */}
                <Route path="/attempts/:id" element={<AttemptPage />} />
                <Route path="/attempts/:id/review" element={<ReviewPage />} />

                {/* Teacher routes */}
                <Route element={<ProtectedRoute allowedRoles={["teacher", "admin"]} />}>
                  <Route path="/teacher/tests" element={<TeacherTestsPage />} />
                  <Route path="/teacher/tests/new" element={<TeacherTestFormPage />} />
                  <Route path="/teacher/tests/:id" element={<TeacherTestDetailPage />} />
                  <Route path="/teacher/tests/:id/edit" element={<TeacherTestFormPage />} />
                  <Route path="/teacher/tests/:id/attempts" element={<TestAttemptsPage />} />
                </Route>

                {/* Admin routes */}
                <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                  <Route path="/admin" element={<AdminDashboardPage />} />
                  <Route path="/admin/users" element={<AdminUsersPage />} />
                  <Route path="/admin/subjects" element={<AdminSubjectsPage />} />
                </Route>
              </Route>
            </Route>
          </Routes>
          </TooltipProvider>
          <Toaster />
        </BrowserRouter>
      </AuthProvider>
    </QueryProvider>
  )
}
