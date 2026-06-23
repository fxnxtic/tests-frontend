import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { testsApi } from "@/api/tests"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2, Plus, Copy, Trash2, Eye, FileQuestion } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import type { CatalogTestItem } from "@/types/api"

export function TeacherTestsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ["teacher-tests"],
    queryFn: () => testsApi.list(),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => testsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-tests"] })
      toast.success("Test deleted")
    },
    onError: () => toast.error("Failed to delete test"),
  })

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const tests = data?.data ?? []

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tests</h1>
          <p className="text-muted-foreground">Browse and manage tests</p>
        </div>
        <Button onClick={() => navigate("/teacher/tests/new")}>
          <Plus className="mr-2 h-4 w-4" />
          New test
        </Button>
      </div>

      {tests.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-muted-foreground">
            <FileQuestion className="mb-2 h-8 w-8" />
            <p>No tests found</p>
            <Button
              variant="link"
              className="mt-2"
              onClick={() => navigate("/teacher/tests/new")}
            >
              Create your first test
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tests.map((test: CatalogTestItem) => (
            <Card key={test.id_}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{test.title}</CardTitle>
                    <CardDescription className="mt-1 line-clamp-1">
                      {test.description}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {test.time_limit_seconds && (
                      <Badge variant="outline">
                        {Math.floor(test.time_limit_seconds / 60)} min
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span>{test.subject_path.map((s) => s.title).join(" / ")}</span>
                  <span>{test.question_count} questions</span>
                  <span>{test.total_points} points</span>
                  <span>Pass: {test.passing_score_pct}%</span>
                  <span>{test.max_attempts} max attempts</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/teacher/tests/${test.id_}`)}
                  >
                    <Eye className="mr-1 h-3 w-3" />
                    Questions
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/teacher/tests/${test.id_}/edit`)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      testsApi.duplicate(test.id_).then(() => {
                        queryClient.invalidateQueries({ queryKey: ["teacher-tests"] })
                        toast.success("Test duplicated")
                      })
                    }
                  >
                    <Copy className="mr-1 h-3 w-3" />
                    Duplicate
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/teacher/tests/${test.id_}/attempts`)}
                  >
                    Attempts
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="mr-1 h-3 w-3" />
                        Delete
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Delete test</DialogTitle>
                        <DialogDescription>
                          Are you sure? This action cannot be undone.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <DialogClose asChild>
                          <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button
                          variant="destructive"
                          onClick={() => deleteMutation.mutate(test.id_)}
                        >
                          Delete
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
