import { createContext } from 'react'
import type { DataContextValue } from './DataProvider'

export const dataContext = createContext<DataContextValue | undefined>(undefined)