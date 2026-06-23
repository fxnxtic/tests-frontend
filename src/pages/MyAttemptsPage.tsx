import { useQuery } from "@tanstack/react-query"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Loader2, ExternalLink } from "lucide-react"
import { useNavigate } from "react-router-dom"
import type { AttemptListItem } from "@/types/api"

export function MyAttemptsPage() {
  const navigate = useNavigate()

  const { data: attempts, isLoading } = useQuery<AttemptListItem[]>({
    queryKey: ["my-all-attempts"],
    queryFn: () => Promise.resolve([]),
  })

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Attempts</h1>
        <p className="text-muted-foreground">View your test history</p>
      </div>

      {!attempts || attempts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>No attempts yet</p>
            <Button
              variant="link"
              className="mt-2"
              onClick={() => navigate("/tests")}
            >
              Browse tests
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {attempts.map((a) => (
            <Card key={a.id_} className="cursor-pointer hover:border-accent/50">
              <CardContent className="flex items-center justify-between py-4">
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
                  <span className="text-sm text-muted-foreground">
                    {new Date(a.started_at).toLocaleDateString()}
                  </span>
                  {a.score_pct != null && (
                    <span className="font-bold">{a.score_pct}%</span>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/attempts/${a.id_}/review`)}
                >
                  <ExternalLink className="mr-1 h-3 w-3" />
                  Review
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
