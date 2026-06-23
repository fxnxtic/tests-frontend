import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { testsApi } from "@/api/tests"
import { subjectsApi } from "@/api/subjects"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search, Clock, FileQuestion, Loader2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import type { CatalogTestItem, SubjectTreeItem } from "@/types/api"
function flattenSubjects(tree: SubjectTreeItem[]): { id: string; name: string; path: string }[] {
  const result: { id: string; name: string; path: string }[] = []
  function walk(items: SubjectTreeItem[], parentPath = "") {
    for (const item of items) {
      const path = parentPath ? `${parentPath} / ${item.name}` : item.name
      result.push({ id: item.id_, name: item.name, path })
      if (item.children) walk(item.children, path)
    }
  }
  walk(tree)
  return result
}

export function CatalogPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [subjectId, setSubjectId] = useState("")
  const [timed, setTimed] = useState<string>("")

  const { data: subjects } = useQuery({
    queryKey: ["subjects"],
    queryFn: () => subjectsApi.getTree().then((r) => r.subjects),
  })

  const flatSubjects = subjects ? flattenSubjects(subjects) : []

  const { data, isLoading } = useQuery({
    queryKey: ["tests-catalog", page, search, subjectId, timed],
    queryFn: () =>
      testsApi.listPublished({
        page,
        page_size: 20,
        q: search || undefined,
        subject_id: subjectId || undefined,
        timed: timed ? timed === "true" : undefined,
      }),
  })

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Test Catalog</h1>
        <p className="text-muted-foreground">Browse available tests</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search tests..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="pl-9"
          />
        </div>
        <Select value={subjectId} onValueChange={(v) => { setSubjectId(v); setPage(1) }}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="All subjects" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All subjects</SelectItem>
            {flatSubjects.map((s) => (
              <SelectItem key={s.id} value={s.id}>{s.path}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Tabs
          value={timed || "all"}
          onValueChange={(v) => { setTimed(v === "all" ? "" : v); setPage(1) }}
          className="min-w-0"
        >
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="true">Timed</TabsTrigger>
            <TabsTrigger value="false">Untimed</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : !data?.data ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-muted-foreground">
            <FileQuestion className="mb-2 h-8 w-8" />
            <p>No tests found</p>
          </CardContent>
        </Card>
      ) : data.data.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-muted-foreground">
            <FileQuestion className="mb-2 h-8 w-8" />
            <p>No tests match your filters</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {data.data.map((test: CatalogTestItem) => (
            <Card
              key={test.id_}
              className="cursor-pointer transition-colors hover:border-accent/50"
              onClick={() => navigate(`/tests/${test.id_}`)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{test.title}</CardTitle>
                    <CardDescription className="mt-1 line-clamp-2">
                      {test.description}
                    </CardDescription>
                  </div>
                  {test.time_limit_seconds && (
                    <Badge variant="outline" className="shrink-0 gap-1">
                      <Clock className="h-3 w-3" />
                      {Math.floor(test.time_limit_seconds / 60)} min
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span>{test.subject_path.map((s) => s.title).join(" / ")}</span>
                  <span>{test.question_count} questions</span>
                  <span>{test.total_points} points</span>
                  <span>Pass: {test.passing_score_pct}%</span>
                  <span>{test.max_attempts} attempt{test.max_attempts > 1 ? "s" : ""}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data?.pagination && data.pagination.total_pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {data.pagination.page} of {data.pagination.total_pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= data.pagination.total_pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
