import api from "./client"
import type { AdminStats } from "@/types/api"

export const adminApi = {
  getStats: () =>
    api.get<AdminStats>("/admin/stats").then((r) => r.data),
}
