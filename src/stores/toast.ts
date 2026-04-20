import { create } from 'zustand'

type Severity = 'success' | 'error' | 'info' | 'warning'

interface ToastStore {
  open: boolean
  message: string
  severity: Severity
  show: (message: string, severity?: Severity) => void
  hide: () => void
}

export const useToastStore = create<ToastStore>((set) => ({
  open: false,
  message: '',
  severity: 'info',
  show: (message, severity = 'info') => set({ open: true, message, severity }),
  hide: () => set({ open: false }),
}))
