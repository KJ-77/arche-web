import { infiniteQueryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, type Schemas, unwrap } from '@/lib/api/client';

export type Note = Schemas['Note'];
type Draft = { title: string; body: string };

const notesKey = ['notes'];

export const notesQuery = infiniteQueryOptions({
  queryKey: notesKey,
  queryFn: async ({ pageParam, signal }) =>
    unwrap(await api.GET('/v1/notes', { params: { query: pageParam ? { cursor: pageParam } : {} }, signal })),
  initialPageParam: null as string | null,
  getNextPageParam: (page) => page.nextCursor,
});

/** Runs a change, then waits for the list to be fresh, so a dialog closes onto the new state. */
function useNoteChange<Input>(change: (input: Input) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: change, onSuccess: () => queryClient.invalidateQueries({ queryKey: notesKey }) });
}

/** Creates a note, or changes the one with this id. */
export const useSaveNote = (id?: string) =>
  useNoteChange(async (draft: Draft) =>
    id
      ? unwrap(await api.PATCH('/v1/notes/{id}', { params: { path: { id } }, body: draft }))
      : unwrap(await api.POST('/v1/notes', { body: draft })),
  );

export const useDeleteNote = (id: string) =>
  useNoteChange(async () => unwrap(await api.DELETE('/v1/notes/{id}', { params: { path: { id } } })));
