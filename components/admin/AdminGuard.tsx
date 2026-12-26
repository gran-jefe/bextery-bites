'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { onAuthStateChanged, signOut, type User } from 'firebase/auth'
import { Loader2, AlertTriangle } from 'lucide-react'
import { auth, isFirebaseConfigured } from '@/lib/firebase'
import { checkAdminAccess } from '@/lib/storeService'
import { AdminNavigation } from '@/components/admin/AdminSidebar'

/**
 * Shared Firebase Admin Guard & unified sidebar wrapper for standalone admin routes
 * such as /admin/broadcast (WhatsApp Hub).
 */
export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [status, setStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>(
    isFirebaseConfigured ? 'loading' : 'authenticated'
  )
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setStatus('authenticated')
      return
    }
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser)
      if (nextUser) {
        const allowed = await checkAdminAccess(nextUser)
        if (allowed) {
          setStatus('authenticated')
        } else {
          setStatus('unauthenticated')
          router.replace('/admin')
        }
      } else {
        setStatus('unauthenticated')
        router.replace('/admin')
      }
    })
    return () => unsub()
  }, [router])

  async function handleLogout() {
    if (!auth) return
    await signOut(auth)
    router.replace('/admin')
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#FAF3F1] flex flex-col items-center justify-center p-4">
        <Loader2 className="w-7 h-7 animate-spin text-[#BD4935]" />
        <p className="mt-3 text-sm font-semibold text-[#4F4140]">Verifying administrator access...</p>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return null
  }

  return (
    <div className="min-h-screen bg-[#FAF3F1] text-[#4F4140] font-sans">
      <AdminNavigation
        active="broadcast"
        badges={{}}
        refreshing={false}
        account={isFirebaseConfigured ? user?.email ?? null : 'Demo mode'}
        onNavigate={() => {}}
        onSignOut={isFirebaseConfigured ? handleLogout : undefined}
      />
      <div className="lg:pl-64">
        {!isFirebaseConfigured && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 lg:px-8 py-2.5 text-xs text-amber-950">
            <div className="max-w-6xl mx-auto flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>
                <strong>Local demo mode:</strong> Add your Firebase keys to <code>.env.local</code> to enable Firebase Auth &amp; Firestore.
              </span>
            </div>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
