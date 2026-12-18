import { createContext, useContext, useRef, useState, type PropsWithChildren } from 'react'
import { MockApiError } from '../api/mock-api'

type SaveAction<T> = (uniqueIds: string[]) => Promise<T>

interface SaveGuard {
  isSaving: (id: string) => boolean
  runSave<T>(ids: readonly string[], save: SaveAction<T>): Promise<T>
}

const SaveContext = createContext<SaveGuard | null>(null)

export function SaveProvider({ children }: PropsWithChildren) {
  // The ref blocks a second click immediately. State updates the visible controls.
  const savingIdsRef = useRef(new Set<string>())
  const [pending, setPending] = useState<ReadonlySet<string>>(new Set())

  async function runSave<T>(ids: readonly string[], save: SaveAction<T>) {
    const uniqueIds = Array.from(new Set(ids))
    const savingIds = savingIdsRef.current
    // Check the entire batch before acquiring any locks, without awaiting a render.
    if (uniqueIds.some((id) => savingIds.has(id))) {
      throw new MockApiError('DUPLICATE', 'Save already in progress', false)
    }
    uniqueIds.forEach((id) => savingIds.add(id))
    setPending(new Set(savingIds))
    try {
      return await save([...uniqueIds])
    } finally {
      uniqueIds.forEach((id) => savingIds.delete(id))
      setPending(new Set(savingIds))
    }
  }

  return (
    <SaveContext.Provider value={{ isSaving: (id) => pending.has(id), runSave }}>
      {children}
    </SaveContext.Provider>
  )
}

export function useSaveGuard() {
  const guard = useContext(SaveContext)
  if (!guard) throw new Error('useSaveGuard requires SaveProvider')
  return guard
}
