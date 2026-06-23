import { useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { attemptsApi } from "@/api/attempts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { Download } from "lucide-react"
import { toast } from "sonner"

export function TestAttemptsPage() {
  const { id: testId } = useParams<{ id: string }>()

  const { data: attempts, isLoading } = useQuery({
    queryKey: ["test-attempts", testId],
    queryFn: () => attemptsApi.testAttempts(testId!),
    enabled: !!testId,
  })

  const handleExport = async () => {
    try {
      const blob = await attemptsApi.exportCsv(testId!)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `attempts-${testId}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error("Failed to export CSV")
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Attempts</h1>
          <p className="text-muted-foreground">Student attempt history</p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Attempts</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Score</TableHead>
                <TableHead className="text-right">Result</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : !attempts || attempts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    No attempts yet
                  </TableCell>
                </TableRow>
              ) : (
                attempts.map((a) => (
                  <TableRow key={a.id_}>
                    <TableCell>
                      <Badge
                        variant={
                          a.status === "submitted"
                            ? a.passed ? "success" : "destructive"
                            : "warning"
                        }
                      >
                        {a.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(a.started_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {a.submitted_at
                        ? new Date(a.submitted_at).toLocaleDateString()
                        : "—"}
                    </TableCell>
                    <TableCell className="font-medium tabular-nums">
                      {a.score_pct != null ? `${a.score_pct}%` : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {a.passed != null && (
                        <Badge variant={a.passed ? "success" : "destructive"}>
                          {a.passed ? "Passed" : "Failed"}
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
