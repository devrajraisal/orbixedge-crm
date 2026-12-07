import { useCallback, useEffect, useState } from 'react'
import type { AppData } from './types'
import { buildSeedData } from './data/seed'

const STORAGE_KEY = 'orbixedge-crm-data-v1'

function loadInitial(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppData
      if (parsed && Array.isArray(parsed.customers) && Array.isArray(parsed.orders)) {
        return { ...parsed, reminders: parsed.reminders ?? {} }
      }
    }
  } catch {
    /* corrupted storage — fall through to seed */
  }
  return buildSeedData()
}

/** Single source of truth, persisted to localStorage on every change. */
export function useCrmStore() {
  const [data, setData] = useState<AppData>(loadInitial)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      /* storage full/unavailable — app still works in-memory */
    }
  }, [data])

  const resetData = useCallback(() => {
    setData(buildSeedData())
  }, [])

  return { data, setData, resetData }
}

export const uid = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

export const pkr = (n: number) => `Rs ${Math.round(n).toLocaleString('en-PK')}`

export const owedOf = (o: { amount: number; paidAmount: number }) =>
  Math.max(0, o.amount - o.paidAmount)

export function daysSince(isoDate: string): number {
  const then = new Date(isoDate + 'T00:00:00')
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return Math.floor((now.getTime() - then.getTime()) / 86_400_000)
}

export const todayIso = () => new Date().toISOString().slice(0, 10)
