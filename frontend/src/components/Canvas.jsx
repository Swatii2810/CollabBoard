// src/components/Canvas.tsx
"use client"
import React, { useCallback, useRef, useEffect } from "react"
import { drawCurrentShape, drawExistingShapes } from "../utils/drawUtils"
import TextInputOverlay from "./TextInputOverlay"

const Canvas = ({
  color,
  ref,
  shapes,
  currentShape,
  selectedShape,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  x,
  y,
  text,
  onChange,
  onCommit,
  isTextEditing
}) => {
  const canvasRef = useRef(null)
  const internalRef = useRef(null)
  useEffect(() => {
    if (ref) {
      if (typeof ref === "function") {
        ref(internalRef.current)
      } else {
        ref.current = internalRef.current
      }
    }
  }, [ref])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    drawExistingShapes(ctx, shapes, selectedShape)
    drawCurrentShape(ctx, currentShape)
  }, [currentShape, selectedShape, shapes])

  const updateCanvasSize = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = width
    canvas.height = height
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    draw() // Redraw after updating the canvas size.
  }, [draw])

  function handleCommit() {
    const ctx = canvasRef.current?.getContext("2d")
    onCommit(ctx)
  }
  // Update canvas size (and redraw) when any of these change.
  useEffect(() => {
    updateCanvasSize()
    window.addEventListener("resize", updateCanvasSize)
    return () => window.removeEventListener("resize", updateCanvasSize)
  }, [updateCanvasSize])

  // Whenever shapes, currentShape, or selectedShape change, redraw the canvas.
  useEffect(() => {
    draw()
  }, [draw])

  return (
    <div>
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 w-full h-full z-10"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      />
      {isTextEditing && (
        <TextInputOverlay
          x={x}
          y={y}
          text={text}
          onChange={onChange}
          onCommit={handleCommit}
          canvasElement={canvasRef.current}
          color={color}
        />
      )}
    </div>
  )
}

export default Canvas
