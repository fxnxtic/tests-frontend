import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { subjectsApi } from "@/api/subjects"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Plus, Trash2, ChevronRight, ChevronDown } from "lucide-react"
import { toast } from "sonner"
import { useState } from "react"
import type { SubjectTreeItem } from "@/types/api"

export function AdminSubjectsPage() {
  const queryClient = useQueryClient()
  const [newName, setNewName] = useState("")
  const [parentId, setParentId] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ["subjects"],
    queryFn: () => subjectsApi.getTree().then((r) => r.subjects),
  })

  const createMutation = useMutation({
    mutationFn: (name: string) => subjectsApi.create({ name, parent_id: parentId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] })
      toast.success("Subject created")
      setNewName("")
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => subjectsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] })
      toast.success("Subject deleted")
    },
  })

  const collectIds = (items: SubjectTreeItem[]): { id: string; name: string; path: string }[] => {
    const result: { id: string; name: string; path: string }[] = []
    const walk = (items: SubjectTreeItem[], parentPath = "") => {
      for (const item of items) {
        const path = parentPath ? `${parentPath} / ${item.name}` : item.name
        result.push({ id: item.id_, name: item.name, path })
        if (item.children) walk(item.children, path)
      }
    }
    walk(items)
    return result
  }
  const allSubjects = data ? collectIds(data) : []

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
        <h1 className="text-2xl font-bold">Subjects</h1>
        <p className="text-muted-foreground">Manage subject tree</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add subject</CardTitle>
        </CardHeader>
        <CardContent className="flex items-end gap-3">
          <div className="flex-1 space-y-2">
            <Label>Name</Label>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Subject name"
            />
          </div>
          <div className="flex-1 space-y-2">
            <Label>Parent (optional)</Label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
              value={parentId ?? ""}
              onChange={(e) => setParentId(e.target.value || null)}
            >
              <option value="">None (root)</option>
              {allSubjects.map((s) => (
                <option key={s.id} value={s.id}>{s.path}</option>
              ))}
            </select>
          </div>
          <Button
            onClick={() => createMutation.mutate(newName)}
            disabled={!newName || createMutation.isPending}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Subject tree</CardTitle>
        </CardHeader>
        <CardContent>
          {data && data.length > 0 ? (
            <TreeView
              items={data}
              onDelete={(id) => deleteMutation.mutate(id)}
            />
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No subjects yet
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function TreeView({
  items,
  onDelete,
  depth = 0,
}: {
  items: SubjectTreeItem[]
  onDelete: (id: string) => void
  depth?: number
}) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())

  const toggle = (id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="space-y-1">
      {items.map((item) => {
        const hasChildren = item.children && item.children.length > 0
        const isCollapsed = collapsed.has(item.id_)
        return (
          <div key={item.id_}>
            <div
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
              style={{ paddingLeft: `${depth * 20 + 8}px` }}
            >
              {hasChildren ? (
                <button
                  onClick={() => toggle(item.id_)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {isCollapsed ? (
                    <ChevronRight className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              ) : (
                <span className="w-4" />
              )}
              <span className="flex-1 text-sm">{item.name}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-muted-foreground hover:text-destructive"
                onClick={() => onDelete(item.id_)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
            {hasChildren && !isCollapsed && (
              <TreeView
                items={item.children!}
                onDelete={onDelete}
                depth={depth + 1}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
