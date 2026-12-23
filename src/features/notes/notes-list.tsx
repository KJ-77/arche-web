import { useInfiniteQuery } from '@tanstack/react-query';
import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { messageFor } from '@/lib/api/client';
import { DeleteNoteDialog } from './delete-note-dialog';
import { NoteDialog } from './note-dialog';
import { type Note, notesQuery } from './notes.queries';

export function NotesList() {
  const notes = useInfiniteQuery(notesQuery);

  if (notes.isPending) return <LoadingNotes />;
  // Only when there is nothing to show. A failed refresh keeps the notes already on screen.
  if (!notes.data) {
    return (
      <div role="alert" className="space-y-4 rounded-lg border p-6 text-center">
        <p>{messageFor(notes.error)}</p>
        <Button variant="outline" onClick={() => notes.refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const items = notes.data.pages.flatMap((page) => page.items);
  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
        No notes yet. Your first one will show up here.
      </p>
    );
  }

  return (
    <>
      <ul className="divide-y rounded-lg border bg-card">
        {items.map((note) => (
          <NoteRow key={note.id} note={note} />
        ))}
      </ul>
      {notes.isFetchNextPageError && (
        <p role="alert" className="mt-4 text-center text-sm text-destructive">
          {messageFor(notes.error)}
        </p>
      )}
      {notes.hasNextPage && (
        <div className="mt-4 text-center">
          <Button variant="outline" disabled={notes.isFetchingNextPage} onClick={() => notes.fetchNextPage()}>
            {notes.isFetchingNextPage ? 'Loading…' : 'Show older notes'}
          </Button>
        </div>
      )}
    </>
  );
}

const day = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

const NoteRow = ({ note }: { note: Note }) => (
  <li className="flex items-start gap-3 p-4">
    <div className="min-w-0 flex-1 space-y-1">
      <h2 className="font-medium break-words">{note.title}</h2>
      {note.body && (
        <p className="line-clamp-3 text-sm break-words whitespace-pre-line text-muted-foreground">{note.body}</p>
      )}
      <time dateTime={note.createdAt} className="block text-xs text-muted-foreground">
        {day.format(new Date(note.createdAt))}
      </time>
    </div>
    <div className="flex shrink-0">
      <NoteDialog note={note}>
        <Button variant="ghost" size="icon" aria-label={`Edit ${note.title}`}>
          <Pencil />
        </Button>
      </NoteDialog>
      <DeleteNoteDialog note={note}>
        <Button variant="ghost" size="icon" aria-label={`Delete ${note.title}`}>
          <Trash2 />
        </Button>
      </DeleteNoteDialog>
    </div>
  </li>
);

const LoadingNotes = () => (
  <div className="divide-y rounded-lg border bg-card" role="status" aria-label="Loading your notes">
    {['w-2/5', 'w-3/5', 'w-1/3'].map((width) => (
      <div key={width} className="space-y-3 p-4">
        <Skeleton className={`h-4 ${width}`} />
        <Skeleton className="h-3 w-4/5" />
      </div>
    ))}
  </div>
);
