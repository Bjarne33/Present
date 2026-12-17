import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createFridgeNote,
  editFridgeNote,
  listFridgeNotes,
  listHomes,
  listProfiles,
  listStatuses,
  saveStatus,
  takeDownFridgeNote,
  type NoteColor,
  type StatusPatch,
} from './api.ts'

export const homesKeys = {
  all: ['homes'] as const,
}

export const profilesKeys = {
  all: ['profiles'] as const,
}

export const statusKeys = {
  all: ['statuses'] as const,
}

export const fridgeNotesKeys = {
  all: ['fridge_notes'] as const,
}

export function useHomes() {
  return useQuery({ queryKey: homesKeys.all, queryFn: listHomes })
}

export function useProfiles() {
  return useQuery({ queryKey: profilesKeys.all, queryFn: listProfiles })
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

export function useFridgeNotes() {
  return useQuery({ queryKey: fridgeNotesKeys.all, queryFn: listFridgeNotes })
}

export function useCreateFridgeNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createFridgeNote,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: fridgeNotesKeys.all }),
  })
}

export function useEditFridgeNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: string
      patch: { body: string; color: NoteColor }
    }) => editFridgeNote(id, patch),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: fridgeNotesKeys.all }),
  })
}

export function useTakeDownFridgeNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: takeDownFridgeNote,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: fridgeNotesKeys.all }),
  })
}
