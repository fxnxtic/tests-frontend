import { useState, useEffect, useCallback, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useQuery, useMutation } from "@tanstack/react-query"
import { attemptsApi } from "@/api/attempts"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Loader2, Send, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import type { AttemptQuestionItem, SaveAnswerRequest } from "@/types/api"

export function AttemptPage() {
  const { id: attemptId } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data, isLoading, error } = useQuery({
    queryKey: ["attempt-questions", attemptId],
    queryFn: () => attemptsApi.getQuestions(attemptId!),
    enabled: !!attemptId,
  })

  const questions = data?.questions ?? []

  // Track answers: questionId -> SaveAnswerRequest
  const [answers, setAnswers] = useState<Record<string, SaveAnswerRequest>>({})
  const [submitting, setSubmitting] = useState(false)

  // Timer
  const expiresAt = useRef<string | null>(null)
  const [timeLeft, setTimeLeft] = useState<number | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem(`attempt_${attemptId}_expires`)
      if (stored) expiresAt.current = stored
    }
  }, [attemptId])

  const submitAttempt = async () => {
    if (!attemptId) {
      toast.error("Attempt ID is missing")
      return
    }
    setSubmitting(true)
    try {
      const result = await attemptsApi.submit(attemptId)
      navigate(`/attempts/${attemptId}/review`, { state: result })
    } catch (err) {
      const msg = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message
      toast.error(msg || "Failed to submit attempt")
    } finally {
      setSubmitting(false)
    }
  }
  const submitAttemptRef = useRef(submitAttempt)
  submitAttemptRef.current = submitAttempt

  useEffect(() => {
    if (!expiresAt.current) return
    const tick = () => {
      const diff = new Date(expiresAt.current!).getTime() - Date.now()
      if (diff <= 0) {
        setTimeLeft(0)
        submitAttemptRef.current()
        return
      }
      setTimeLeft(diff)
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [navigate, attemptId])

  const saveAnswer = useMutation({
    mutationFn: ({ questionId, data }: { questionId: string; data: SaveAnswerRequest }) => {
      if (!attemptId) return Promise.reject(new Error("Attempt ID is missing"))
      return attemptsApi.saveAnswer(attemptId, questionId, data)
    },
    onSuccess: () => {
      toast.success("Answer saved")
    },
    onError: (err) => {
      const msg = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message
      toast.error(msg || "Failed to save answer")
    },
  })

  const updateAnswer = useCallback(
    (questionId: string, data: SaveAnswerRequest) => {
      setAnswers((prev) => ({ ...prev, [questionId]: data }))
      saveAnswer.mutate({ questionId, data })
    },
    [saveAnswer],
  )

  const handleSubmit = () => {
    submitAttemptRef.current()
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-destructive">
        <AlertCircle className="h-8 w-8" />
        <p>Failed to load questions</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      {/* Timer bar */}
      {timeLeft !== null && (
        <div className="mb-6">
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="font-medium">Time remaining</span>
            <span className={cn(timeLeft < 120_000 && "text-destructive font-bold tabular-nums")}>
              {formatTime(timeLeft)}
            </span>
          </div>
          <Progress
            value={(timeLeft / (60 * 60 * 1000)) * 100}
            className={cn(timeLeft < 120_000 && "[&>div]:bg-destructive")}
          />
        </div>
      )}

      {/* Questions list */}
      <div className="space-y-6">
        {questions.map((q, idx) => (
          <QuestionCard
            key={q.id_}
            question={q}
            index={idx}
            selectedAnswer={answers[q.id_]}
            onAnswer={(data) => updateAnswer(q.id_, data)}
          />
        ))}
      </div>

      {/* Submit */}
      <div className="sticky bottom-0 mt-8 border-t bg-background p-4">
        <Button
          size="lg"
          className="w-full"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Send className="mr-2 h-4 w-4" />
          )}
          Submit attempt
        </Button>
        <p className="mt-1 text-center text-xs text-muted-foreground">
          You can still review your answers before submitting
        </p>
      </div>
    </div>
  )
}

function QuestionCard({
  question,
  index,
  selectedAnswer,
  onAnswer,
}: {
  question: AttemptQuestionItem
  index: number
  selectedAnswer?: SaveAnswerRequest
  onAnswer: (data: SaveAnswerRequest) => void
}) {
  return (
    <Card id={`q-${question.id_}`}>
      <CardContent className="pt-6">
        <div className="mb-4 flex items-center gap-2">
          <Badge variant="outline" className="h-6 w-6 rounded-full p-0 flex items-center justify-center">
            {index + 1}
          </Badge>
          <Badge variant="secondary" className="text-xs">
            {question.type.replace("_", " ")} &middot; {question.points} pt
          </Badge>
        </div>
        <p className="mb-4 text-base font-medium">{question.body}</p>
        <AnswerInput
          type={question.type}
          options={question.answer_options}
          selectedAnswer={selectedAnswer}
          onAnswer={onAnswer}
        />
      </CardContent>
    </Card>
  )
}

function AnswerInput({
  type,
  options,
  selectedAnswer,
  onAnswer,
}: {
  type: string
  options: AttemptQuestionItem["answer_options"]
  selectedAnswer?: SaveAnswerRequest
  onAnswer: (data: SaveAnswerRequest) => void
}) {
  switch (type) {
    case "single_choice":
    case "true_false":
      return (
        <RadioGroup
          value={selectedAnswer?.selected_option_ids?.[0] ?? ""}
          onValueChange={(value) =>
            onAnswer({ selected_option_ids: [value] })
          }
        >
          {options.map((opt) => (
            <div key={opt.id_} className="flex items-center gap-3 rounded-lg border p-3 has-[[data-state=checked]]:border-accent">
              <RadioGroupItem value={opt.id_} id={opt.id_} />
              <Label htmlFor={opt.id_} className="flex-1 cursor-pointer">
                {opt.body}
              </Label>
            </div>
          ))}
        </RadioGroup>
      )

    case "multiple_choice":
      return (
        <div className="space-y-2">
          {options.map((opt) => {
            const checked = selectedAnswer?.selected_option_ids?.includes(opt.id_) ?? false
            return (
              <div
                key={opt.id_}
                className="flex items-center gap-3 rounded-lg border p-3 has-[[data-state=checked]]:border-accent"
              >
                <Checkbox
                  id={opt.id_}
                  checked={checked}
                  onCheckedChange={(chk) => {
                    const current = selectedAnswer?.selected_option_ids ?? []
                    const next = chk
                      ? [...current, opt.id_]
                      : current.filter((id) => id !== opt.id_)
                    onAnswer({ selected_option_ids: next })
                  }}
                />
                <Label htmlFor={opt.id_} className="flex-1 cursor-pointer">
                  {opt.body}
                </Label>
              </div>
            )
          })}
        </div>
      )

    case "text_input":
      return (
        <Textarea
          placeholder="Type your answer..."
          value={selectedAnswer?.text_answer ?? ""}
          onChange={(e) => onAnswer({ text_answer: e.target.value })}
          rows={3}
        />
      )

    default:
      return <p className="text-sm text-muted-foreground">Unknown question type</p>
  }
}

function formatTime(ms: number) {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    return `${hours}h ${minutes % 60}m ${seconds}s`
  }
  return `${minutes}m ${seconds}s`
}
