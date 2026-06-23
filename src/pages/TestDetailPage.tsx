import { useParams, useNavigate } from "react-router-dom"
import { useQuery, useMutation } from "@tanstack/react-query"
import { testsApi } from "@/api/tests"
import { attemptsApi } from "@/api/attempts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock, FileQuestion, Loader2, Play } from "lucide-react"

export function TestDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: test, isLoading } = useQuery({
    queryKey: ["test-detail", id],
    queryFn: () => testsApi.getDetail(id!),
    enabled: !!id,
  })

  const startMutation = useMutation({
    mutationFn: () => attemptsApi.start(id!),
    onSuccess: (data) => {
      navigate(`/attempts/${data.attempt_id}`)
    },
  })

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!test) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        Test not found
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">{test.title}</CardTitle>
              <CardDescription className="mt-2">
                {test.subject_path.map((s) => s.title).join(" / ")}
              </CardDescription>
            </div>
            <Badge variant={test.status === "published" ? "success" : "secondary"}>
              {test.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-muted-foreground">{test.description}</p>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-lg bg-muted p-3 text-center">
              <FileQuestion className="mx-auto mb-1 h-5 w-5 text-muted-foreground" />
              <div className="text-2xl font-bold">{test.question_count}</div>
              <div className="text-xs text-muted-foreground">Questions</div>
            </div>
            <div className="rounded-lg bg-muted p-3 text-center">
              <div className="text-2xl font-bold">{test.total_points}</div>
              <div className="text-xs text-muted-foreground">Total points</div>
            </div>
            <div className="rounded-lg bg-muted p-3 text-center">
              <div className="text-2xl font-bold">{test.passing_score_pct}%</div>
              <div className="text-xs text-muted-foreground">Pass threshold</div>
            </div>
            <div className="rounded-lg bg-muted p-3 text-center">
              {test.time_limit_seconds ? (
                <>
                  <Clock className="mx-auto mb-1 h-5 w-5 text-muted-foreground" />
                  <div className="text-2xl font-bold">
                    {Math.floor(test.time_limit_seconds / 60)}
                  </div>
                  <div className="text-xs text-muted-foreground">Minutes</div>
                </>
              ) : (
                <>
                  <Clock className="mx-auto mb-1 h-5 w-5 text-muted-foreground" />
                  <div className="text-sm font-medium">Untimed</div>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <p className="text-sm font-medium">Attempts</p>
              <p className="text-sm text-muted-foreground">
                {test.attempts_used} of {test.max_attempts} used
                {test.max_attempts > 1 && ` (${test.attempts_remaining} remaining)`}
              </p>
            </div>
            <Button
              size="lg"
              disabled={test.attempts_remaining <= 0 || startMutation.isPending}
              onClick={() => startMutation.mutate()}
            >
              {startMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Play className="mr-2 h-4 w-4" />
              )}
              {test.attempts_remaining > 0 ? "Start attempt" : "No attempts left"}
            </Button>
          </div>

          {/* Previous attempts */}
          <AttemptsHistory testId={test.id_} />
        </CardContent>
      </Card>
    </div>
  )
}

function AttemptsHistory({ testId }: { testId: string }) {
  const { data: attempts } = useQuery({
    queryKey: ["my-attempts", testId],
    queryFn: () => attemptsApi.myAttempts(testId),
  })

  if (!attempts?.length) return null

  return (
    <div className="space-y-2">
      <h3 className="font-medium">Your attempts</h3>
      {attempts.map((a) => (
        <div
          key={a.id_}
          className="flex items-center justify-between rounded-lg border p-3 text-sm"
        >
          <div className="flex items-center gap-3">
            <Badge
              variant={
                a.status === "submitted"
                  ? a.passed ? "success" : "destructive"
                  : "warning"
              }
            >
              {a.status}
            </Badge>
            <span className="text-muted-foreground">
              {new Date(a.started_at).toLocaleDateString()}
            </span>
          </div>
          {a.score_pct != null && (
            <span className="font-medium">{a.score_pct}%</span>
          )}
        </div>
      ))}
    </div>
  )
}
