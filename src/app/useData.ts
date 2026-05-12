import { useContext } from 'react'
import { dataContext } from './dataContext'

export function useData() {
  const context = useContext(dataContext)

  if (!context) {
    throw new Error('useData must be used within DataProvider')
  }

  return context
}