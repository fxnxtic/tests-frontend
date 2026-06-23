import { useParams, useLocation, useNavigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { attemptsApi } from "@/api/attempts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, XCircle, Loader2, ArrowLeft } from "lucide-react"
import type { SubmitResponse } from "@/types/api"

export function ReviewPage() {
  const { id: attemptId } = useParams<{ id: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const submitResult = location.state as SubmitResponse | null

  const { data, isLoading } = useQuery({
    queryKey: ["attempt-review", attemptId],
    queryFn: () => attemptsApi.review(attemptId!),
    enabled: !!attemptId && !submitResult,
  })

  const review = data
  const attemptInfo = review?.attempt ?? (submitResult ? {
    id_: submitResult.attempt_id,
    score_pct: submitResult.score_pct,
    passed: submitResult.passed,
  } : null)
  const questions = review?.questions ?? []

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" onClick={() => navigate("/my-attempts")}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to attempts
      </Button>

      {/* Score summary */}
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            {attemptInfo?.passed ? (
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            ) : (
              <XCircle className="h-10 w-10 text-destructive" />
            )}
          </div>
          <CardTitle className="text-3xl">
            {attemptInfo?.score_pct != null ? `${Math.round(attemptInfo.score_pct)}%` : "—"}
          </CardTitle>
          <Badge
            variant={attemptInfo?.passed ? "success" : "destructive"}
            className="mt-2"
          >
            {attemptInfo?.passed ? "Passed" : "Failed"}
          </Badge>
        </CardHeader>
      </Card>

      {/* Question review */}
      {questions.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Question review</h2>
          {questions.map((q, idx) => (
            <Card key={q.id_} className={q.is_correct ? "border-emerald-200" : "border-red-200"}>
              <CardContent className="pt-6">
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant="outline" className="h-6 w-6 rounded-full p-0 flex items-center justify-center">
                    {idx + 1}
                  </Badge>
                  {q.is_correct ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-destructive" />
                  )}
                  <span className="text-sm text-muted-foreground">
                    {q.points_earned}/{q.points_max} pts
                  </span>
                </div>
                <p className="mb-3 font-medium">{q.body}</p>

                {q.correct_options && q.correct_options.length > 0 && (
                  <div className="rounded-md bg-accent/5 p-3 text-sm">
                    <p className="mb-1 font-medium text-accent">Correct answer</p>
                    <p>{q.correct_options.join(", ")}</p>
                  </div>
                )}

                {q.explanation && (
                  <div className="mt-2 rounded-md bg-muted p-3 text-sm text-muted-foreground">
                    {q.explanation}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
