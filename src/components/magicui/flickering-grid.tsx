"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface FlickeringGridProps {
  squareSize?: number
  gridGap?: number
  flickerChance?: number
  color?: string
  width?: number
  height?: number
  className?: string
  maxOpacity?: number
}

export function FlickeringGrid({
  squareSize = 4,
  gridGap = 6,
  flickerChance = 0.3,
  color = "rgb(0, 0, 0)",
  width,
  height,
  className,
  maxOpacity = 0.3,
}: FlickeringGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const [isInView, setIsInView] = useState(false)

  const memoizedColor = useMemo(() => {
    const toRGBA = (color: string) => {
      if (typeof window === "undefined") return "rgba(0, 0, 0,"
      const canvas = document.createElement("canvas")
      canvas.width = canvas.height = 1
      const ctx = canvas.getContext("2d")
      if (!ctx) return "rgba(0, 0, 0,"
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 1, 1)
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
      return `rgba(${r}, ${g}, ${b},`
    }
    return toRGBA(color)
  }, [color])

  const setupCanvas = useCallback(
    (canvas: HTMLCanvasElement, width: number, height: number) => {
      const dpr = window.devicePixelRatio || 1
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      const cols = Math.floor(width / (squareSize + gridGap))
      const rows = Math.floor(height / (squareSize + gridGap))
      return { cols, rows, dpr }
    },
    [squareSize, gridGap],
  )

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0 },
    )
    if (containerRef.current) observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isInView) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animationId: number
    let { cols, rows, dpr } = setupCanvas(canvas, dimensions.width, dimensions.height)

    const updateCanvasSize = () => {
      const newWidth = dimensions.width
      const newHeight = dimensions.height
      const newSetup = setupCanvas(canvas, newWidth, newHeight)
      cols = newSetup.cols
      rows = newSetup.rows
      dpr = newSetup.dpr
    }
    updateCanvasSize()

    const states = new Float32Array(cols * rows)
    for (let i = 0; i < states.length; i++) {
      states[i] = Math.random()
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (let x = 0; x < cols; x++) {
        for (let y = 0; y < rows; y++) {
          const idx = x * rows + y
          if (states[idx] < 0) {
            states[idx] = 0
          }
          states[idx] += (Math.random() - 0.5) * 0.12
          if (states[idx] > 1) states[idx] = 1
          if (states[idx] < 0) states[idx] = 0
          const opacity = states[idx] * maxOpacity

          const px = x * (squareSize + gridGap) * dpr
          const py = y * (squareSize + gridGap) * dpr
          ctx.fillStyle = `${memoizedColor}${opacity})`
          ctx.fillRect(px, py, squareSize * dpr, squareSize * dpr)
        }
      }
      animationId = requestAnimationFrame(draw)
    }

    const interval = setInterval(() => {
      for (let i = 0; i < states.length; i++) {
        if (Math.random() < flickerChance) {
          states[i] = Math.random()
        }
      }
    }, 1000)

    draw()

    return () => {
      cancelAnimationFrame(animationId)
      clearInterval(interval)
    }
  }, [dimensions, isInView, memoizedColor, maxOpacity, squareSize, gridGap, flickerChance, setupCanvas])

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: width || containerRef.current.offsetWidth,
          height: height || containerRef.current.offsetHeight,
        })
      }
    }
    updateDimensions()
    window.addEventListener("resize", updateDimensions)
    return () => window.removeEventListener("resize", updateDimensions)
  }, [width, height])

  return (
    <div ref={containerRef} className={cn("w-full h-full", className)}>
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  )
}
