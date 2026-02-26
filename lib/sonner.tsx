'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ToastProps {
  message: string
  type: 'success' | 'error' | 'info'
  duration?: number
  onClose: () => void
}

function Toast({ message, type, duration = 5000, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [duration, onClose])

  return (
    <div
      className={cn(
        'fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm',
        'transform transition-all duration-300 ease-in-out',
        type === 'success' && 'bg-green-500 text-white',
        type === 'error' && 'bg-red-500 text-white',
        type === 'info' && 'bg-blue-500 text-white'
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{message}</span>
        <button
          onClick={onClose}
          className="ml-2 text-white hover:text-gray-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

let toastId = 0
const toasts: Map<number, ToastProps> = new Map()

export function toast(message: string, type: 'success' | 'error' | 'info' = 'info') {
  const id = ++toastId
  const toastProps: ToastProps = {
    message,
    type,
    onClose: () => {
      toasts.delete(id)
      // Trigger re-render by updating a global state
      window.dispatchEvent(new CustomEvent('toast-update'))
    }
  }
  
  toasts.set(id, toastProps)
  window.dispatchEvent(new CustomEvent('toast-update'))
}

export function ToastContainer() {
  const [, setUpdate] = useState(0)

  useEffect(() => {
    const handleUpdate = () => setUpdate(prev => prev + 1)
    window.addEventListener('toast-update', handleUpdate)
    return () => window.removeEventListener('toast-update', handleUpdate)
  }, [])

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {Array.from(toasts.entries()).map(([id, props]) => (
        <Toast key={id} {...props} />
      ))}
    </div>
  )
}
