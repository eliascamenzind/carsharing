import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import {
  createAppRepositories,
  seedDemoData,
  type AppRepositories,
} from '../data/indexeddb'
import { dataContext } from './dataContext'

export type DataContextValue = {
  repos: AppRepositories
  refreshToken: number
  notifyChanged: () => void
}
const repos = createAppRepositories()

export function DataProvider({ children }: { children: ReactNode }) {
  const [refreshToken, setRefreshToken] = useState(0)

  useEffect(() => {
    void seedDemoData(repos).then(() => {
      setRefreshToken((value) => value + 1)
    })
  }, [])

  function notifyChanged() {
    setRefreshToken((value) => value + 1)
  }

  return (
    <dataContext.Provider value={{ repos, refreshToken, notifyChanged }}>
      {children}
    </dataContext.Provider>
  )
}