import { Outlet } from "react-router-dom"
import { FlickeringGrid } from "@/components/magicui/flickering-grid"
import { GraduationCap } from "lucide-react"

export function AuthLayout() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-950 to-sky-950">
      <FlickeringGrid
        className="absolute inset-0 z-0"
        squareSize={4}
        gridGap={6}
        color="#6ee7b7"
        maxOpacity={0.08}
        flickerChance={0.03}
        height={1200}
        width={1920}
      />
      <div className="absolute top-6 left-6 z-20 flex items-center gap-2">
        <GraduationCap className="h-6 w-6 text-emerald-400" />
        <span className="text-lg font-semibold tracking-tight text-white/80">
          Tests
        </span>
      </div>
      <div className="relative z-10 flex min-h-screen items-center justify-center p-4">
        <Outlet />
      </div>
    </div>
  )
}
