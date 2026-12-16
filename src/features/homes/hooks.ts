import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listHomes, listStatuses, saveStatus, type StatusPatch } from './api.ts'

export const homesKeys = {
  all: ['homes'] as const,
}

export const statusKeys = {
  all: ['statuses'] as const,
}

export function useHomes() {
  return useQuery({ queryKey: homesKeys.all, queryFn: listHomes })
}

export function useStatuses() {
  return useQuery({ queryKey: statusKeys.all, queryFn: listStatuses })
}

export function useSaveStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, patch }: { userId: string; patch: StatusPatch }) =>
      saveStatus(userId, patch),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: statusKeys.all }),
  })
}
