import { useQuery } from '@tanstack/react-query'
import { listHomes } from './api.ts'

export const homesKeys = {
  all: ['homes'] as const,
}

export function useHomes() {
  return useQuery({ queryKey: homesKeys.all, queryFn: listHomes })
}
