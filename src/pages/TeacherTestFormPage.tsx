import { useParams, useNavigate } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { testsApi } from "@/api/tests"
import { subjectsApi } from "@/api/subjects"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { useState } from "react"
import type { CreateTestRequest, SubjectTreeItem } from "@/types/api"

function flattenSubjects(tree: SubjectTreeItem[]): { id: string; name: string; path: string; isLeaf: boolean }[] {
  const result: { id: string; name: string; path: string; isLeaf: boolean }[] = []
  function walk(items: SubjectTreeItem[], parentPath = "") {
    for (const item of items) {
      const isLeaf = !item.children || item.children.length === 0
      const path = parentPath ? `${parentPath} / ${item.name}` : item.name
      result.push({ id: item.id_, name: item.name, path, isLeaf })
      if (!isLeaf) walk(item.children!, path)
    }
  }
  walk(tree)
  return result
}

export function TeacherTestFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = !!id

  const { data: subjects } = useQuery({
    queryKey: ["subjects"],
    queryFn: () => subjectsApi.getTree().then((r) => r.subjects),
  })
  const flatSubjects = subjects ? flattenSubjects(subjects).filter((s) => s.isLeaf) : []

  const { data: existing } = useQuery({
    queryKey: ["test", id],
    queryFn: () => testsApi.get(id!),
    enabled: isEdit,
  })

  const [title, setTitle] = useState(existing?.title ?? "")
  const [description, setDescription] = useState(existing?.description ?? "")
  const [subjectId, setSubjectId] = useState(existing?.subject_id ?? "")
  const [timeLimit, setTimeLimit] = useState(existing?.time_limit_seconds?.toString() ?? "")
  const [passingScore, setPassingScore] = useState(existing?.passing_score_pct?.toString() ?? "50")
  const [maxAttempts, setMaxAttempts] = useState(existing?.max_attempts?.toString() ?? "1")
  const [shuffleQuestions, setShuffleQuestions] = useState(existing?.shuffle_questions ?? false)
  const [shuffleAnswers, setShuffleAnswers] = useState(existing?.shuffle_answers ?? false)
  const [allowReview, setAllowReview] = useState(existing?.allow_review ?? true)

  const onError = (err: unknown) => {
    const msg = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message
    toast.error(msg || "Something went wrong")
  }

  const createMutation = useMutation({
    mutationFn: (data: CreateTestRequest) => testsApi.create(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["teacher-tests"] })
      toast.success("Test created")
      navigate(`/teacher/tests/${res.id_}`)
    },
    onError,
  })

  const updateMutation = useMutation({
    mutationFn: (data: CreateTestRequest) => testsApi.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-tests"] })
      queryClient.invalidateQueries({ queryKey: ["test", id] })
      toast.success("Test updated")
      navigate(`/teacher/tests/${id}`)
    },
    onError,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!subjectId) {
      toast.error("Please select a subject")
      return
    }
    if (!title.trim()) {
      toast.error("Title is required")
      return
    }
    const data: CreateTestRequest = {
      title,
      description,
      subject_id: subjectId,
      time_limit_seconds: timeLimit ? Number(timeLimit) : null,
      passing_score_pct: Number(passingScore),
      max_attempts: Number(maxAttempts),
      shuffle_questions: shuffleQuestions,
      shuffle_answers: shuffleAnswers,
      allow_review: allowReview,
    }
    if (isEdit) {
      updateMutation.mutate(data)
    } else {
      createMutation.mutate(data)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? "Edit test" : "Create test"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
            </div>
            <div className="space-y-2">
              <Label>Subject</Label>
              <Select value={subjectId} onValueChange={setSubjectId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {flatSubjects.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.path}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Time limit (seconds, leave empty for untimed)</Label>
                <Input type="number" value={timeLimit} onChange={(e) => setTimeLimit(e.target.value)} min={0} />
              </div>
              <div className="space-y-2">
                <Label>Passing score (%)</Label>
                <Input type="number" value={passingScore} onChange={(e) => setPassingScore(e.target.value)} min={0} max={100} />
              </div>
              <div className="space-y-2">
                <Label>Max attempts</Label>
                <Input type="number" value={maxAttempts} onChange={(e) => setMaxAttempts(e.target.value)} min={1} />
              </div>
            </div>
            <div className="space-y-3">
              <Label className="block">Settings</Label>
              <div className="flex items-center gap-2">
                <Checkbox id="shuffleQ" checked={shuffleQuestions} onCheckedChange={(v) => setShuffleQuestions(!!v)} />
                <Label htmlFor="shuffleQ" className="cursor-pointer">Shuffle questions</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="shuffleA" checked={shuffleAnswers} onCheckedChange={(v) => setShuffleAnswers(!!v)} />
                <Label htmlFor="shuffleA" className="cursor-pointer">Shuffle answers</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="review" checked={allowReview} onCheckedChange={(v) => setAllowReview(!!v)} />
                <Label htmlFor="review" className="cursor-pointer">Allow review after submission</Label>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {createMutation.isPending || updateMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                {isEdit ? "Save changes" : "Create test"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
