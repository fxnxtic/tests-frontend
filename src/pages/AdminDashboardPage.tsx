import { useQuery } from "@tanstack/react-query"
import { adminApi } from "@/api/admin"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Users, FileText, ClipboardList, BookOpen } from "lucide-react"

const iconMap = {
  Users,
  FileText,
  ClipboardList,
  BookOpen,
}

const cardDefs = [
  { title: "Total users", key: "total_users" as const, icon: "Users" as const },
  { title: "Students", key: "total_students" as const, icon: "Users" as const },
  { title: "Teachers", key: "total_teachers" as const, icon: "Users" as const },
  { title: "Tests", key: "total_tests" as const, icon: "FileText" as const },
  { title: "Published", key: "total_published_tests" as const, icon: "FileText" as const },
  { title: "Attempts", key: "total_attempts" as const, icon: "ClipboardList" as const },
  { title: "Submitted", key: "total_submitted_attempts" as const, icon: "ClipboardList" as const },
  { title: "Subjects", key: "total_subjects" as const, icon: "BookOpen" as const },
]

export function AdminDashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => adminApi.getStats(),
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Platform overview</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cardDefs.map((def) => {
          const Icon = iconMap[def.icon]
          const value = stats?.[def.key]
          return (
            <Card key={def.key}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {def.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-9 w-16" />
                ) : (
                  <div className="text-3xl font-bold tabular-nums">{value ?? 0}</div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
