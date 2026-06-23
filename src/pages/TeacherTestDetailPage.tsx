import { useParams, useNavigate } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { testsApi } from "@/api/tests"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Loader2, Plus, GripVertical, Trash2, Send } from "lucide-react"
import { toast } from "sonner"
import { useState } from "react"
import type { QuestionView, QuestionType, CreateQuestionRequest } from "@/types/api"

export function TeacherTestDetailPage() {
  const { id: testId } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: test, isLoading: testLoading } = useQuery({
    queryKey: ["test", testId],
    queryFn: () => testsApi.get(testId!),
    enabled: !!testId,
  })

  const { data: questions, isLoading: qLoading } = useQuery({
    queryKey: ["test-questions", testId],
    queryFn: () => testsApi.listQuestions(testId!),
    enabled: !!testId,
  })

  const [showForm, setShowForm] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState<QuestionView | null>(null)

  if (testLoading || qLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const sortedQuestions = [...(questions ?? [])].sort((a, b) => a.position - b.position)

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{test?.title}</h1>
          <p className="text-muted-foreground">
            {test?.question_count} questions &middot; {test?.total_points} points &middot;{" "}
            <Badge variant={test?.status === "published" ? "success" : "warning"} className="inline">
              {test?.status}
            </Badge>
          </p>
        </div>
        <div className="flex gap-2">
          {test?.status === "draft" && (
            <PublishButton testId={testId!} />
          )}
          <Button variant="outline" onClick={() => navigate(`/teacher/tests/${testId}/edit`)}>
            Edit metadata
          </Button>
          <Button onClick={() => { setEditingQuestion(null); setShowForm(true) }}>
            <Plus className="mr-2 h-4 w-4" />
            Add question
          </Button>
        </div>
      </div>

      {/* Questions list */}
      <div className="space-y-3">
        {sortedQuestions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <p>No questions yet. Add your first question.</p>
            </CardContent>
          </Card>
        ) : (
          sortedQuestions.map((q, idx) => (
            <QuestionCard
              key={q.id_}
              question={q}
              index={idx}
              testId={testId!}
              onEdit={() => { setEditingQuestion(q); setShowForm(true) }}
            />
          ))
        )}
      </div>

      {/* Question form dialog */}
      {showForm && (
        <QuestionForm
          testId={testId!}
          question={editingQuestion}
          onClose={() => { setShowForm(false); setEditingQuestion(null) }}
        />
      )}
    </div>
  )
}

function PublishButton({ testId }: { testId: string }) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => testsApi.publish(testId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["test", testId] })
      queryClient.invalidateQueries({ queryKey: ["teacher-tests"] })
      toast.success("Test published")
    },
    onError: (err) => {
      const msg = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message
      toast.error(msg || "Failed to publish test")
    },
  })

  return (
    <Button
      variant="default"
      onClick={() => mutation.mutate()}
      disabled={mutation.isPending}
    >
      <Send className="mr-2 h-4 w-4" />
      Publish
    </Button>
  )
}

function QuestionCard({
  question,
  index,
  testId,
  onEdit,
}: {
  question: QuestionView
  index: number
  testId: string
  onEdit: () => void
}) {
  const queryClient = useQueryClient()
  const deleteMutation = useMutation({
    mutationFn: () => testsApi.deleteQuestion(testId, question.id_),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["test-questions", testId] })
      toast.success("Question deleted")
    },
  })

  return (
    <Card className="group">
      <CardContent className="flex items-start gap-4 pt-6">
        <div className="flex items-center gap-1 pt-1">
          <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
          <span className="text-sm font-medium text-muted-foreground w-6 text-center">
            {index + 1}
          </span>
        </div>
        <div className="flex-1">
          <div className="mb-1 flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {question.type.replace("_", " ")}
            </Badge>
            <span className="text-xs text-muted-foreground">{question.points} pt</span>
          </div>
          <p className="font-medium">{question.body}</p>
          <div className="mt-2 space-y-1">
            {question.answer_options.map((opt) => (
              <div key={opt.id_} className="flex items-center gap-2 text-sm">
                <span
                  className={`inline-block h-2 w-2 rounded-full ${
                    opt.is_correct ? "bg-emerald-500" : "bg-muted-foreground/30"
                  }`}
                />
                <span className={opt.is_correct ? "font-medium" : "text-muted-foreground"}>
                  {opt.body}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
            <span className="text-xs">Edit</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive"
            onClick={() => deleteMutation.mutate()}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function QuestionForm({
  testId,
  question,
  onClose,
}: {
  testId: string
  question: QuestionView | null
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const [type, setType] = useState<QuestionType>(question?.type ?? "single_choice")
  const [body, setBody] = useState(question?.body ?? "")
  const [points, setPoints] = useState(question?.points ?? 1)
  const [explanation, setExplanation] = useState(question?.explanation ?? "")
  const [options, setOptions] = useState(
    question?.answer_options.map((o) => ({
      body: o.body,
      is_correct: o.is_correct,
      position: o.position,
    })) ?? [
      { body: "", is_correct: false, position: 1 },
      { body: "", is_correct: false, position: 2 },
    ],
  )

  const createMutation = useMutation({
    mutationFn: (data: CreateQuestionRequest) => testsApi.addQuestion(testId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["test-questions", testId] })
      toast.success("Question added")
      onClose()
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: CreateQuestionRequest) =>
      testsApi.updateQuestion(testId, question!.id_, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["test-questions", testId] })
      toast.success("Question updated")
      onClose()
    },
  })

  const handleSubmit = () => {
    const data: CreateQuestionRequest = {
      type,
      body,
      points,
      explanation,
      position: question?.position ?? 1,
      answer_options: options,
    }
    if (question) {
      updateMutation.mutate(data)
    } else {
      createMutation.mutate(data)
    }
  }

  return (
    <Card className="border-accent">
      <CardHeader>
        <CardTitle>{question ? "Edit question" : "New question"}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Type</Label>
          <Select value={type} onValueChange={(v) => setType(v as QuestionType)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="single_choice">Single choice</SelectItem>
              <SelectItem value="multiple_choice">Multiple choice</SelectItem>
              <SelectItem value="true_false">True / False</SelectItem>
              <SelectItem value="text_input">Text input</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Question body</Label>
          <Input value={body} onChange={(e) => setBody(e.target.value)} placeholder="What is 2 + 2?" />
        </div>
        <div className="space-y-2">
          <Label>Points</Label>
          <Input type="number" value={points} onChange={(e) => setPoints(Number(e.target.value))} min={1} />
        </div>
        {type !== "text_input" && (
          <div className="space-y-2">
            <Label>Answer options</Label>
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={opt.is_correct}
                  onChange={(e) => {
                    const next = [...options]
                    if (type === "single_choice" || type === "true_false") {
                      next.forEach((o) => (o.is_correct = false))
                    }
                    next[idx].is_correct = e.target.checked
                    setOptions(next)
                  }}
                />
                <Input
                  value={opt.body}
                  onChange={(e) => {
                    const next = [...options]
                    next[idx].body = e.target.value
                    setOptions(next)
                  }}
                  placeholder={`Option ${idx + 1}`}
                />
                {options.length > 2 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    onClick={() => setOptions(options.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setOptions([...options, { body: "", is_correct: false, position: options.length + 1 }])}
            >
              <Plus className="mr-1 h-3 w-3" />
              Add option
            </Button>
          </div>
        )}
        <div className="space-y-2">
          <Label>Explanation (optional)</Label>
          <Input value={explanation} onChange={(e) => setExplanation(e.target.value)} />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit}>
            {question ? "Update" : "Create"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
