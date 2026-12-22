import { NewNoteButton } from '@/features/notes/note-dialog';
import { NotesList } from '@/features/notes/notes-list';

export const NotesPage = () => (
  <>
    <div className="mb-6 flex items-center justify-between gap-4">
      <h1 className="text-2xl font-semibold tracking-tight">Notes</h1>
      <NewNoteButton />
    </div>
    <NotesList />
  </>
);
