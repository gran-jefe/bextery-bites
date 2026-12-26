'use client'

import { useEffect, useState } from 'react'
import { DEFAULT_STORE_SETTINGS } from '@/lib/defaults'
import { DEFAULT_BAKING_RULES, bakingRules } from '@/lib/schedule'
import { fetchStoreSettings } from '@/lib/storeService'
import type { BakingRules } from '@/types/store'

export interface StoreInfo {
  whatsappNumber: string
  rules: BakingRules
  /** When the settings were read; 0 until then. Dates are worked out from this, never at build time. */
  loadedAt: number
}

/** Contact number and baking notice for public pages. Falls back to defaults if settings can't be read. */
export function useStoreInfo(): StoreInfo {
  const [info, setInfo] = useState<StoreInfo>({
    whatsappNumber: DEFAULT_STORE_SETTINGS.whatsappNumber,
    rules: DEFAULT_BAKING_RULES,
    loadedAt: 0,
  })

  useEffect(() => {
    let active = true
    fetchStoreSettings()
      .catch(() => null)
      .then((cfg) => {
        if (!active) return
        setInfo({
          whatsappNumber: cfg?.whatsappNumber || DEFAULT_STORE_SETTINGS.whatsappNumber,
          rules: bakingRules(cfg?.baking),
          loadedAt: Date.now(),
        })
      })
    return () => {
      active = false
    }
  }, [])

  return info
}
