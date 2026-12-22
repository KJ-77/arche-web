import { Plus } from 'lucide-react';
import { type ReactNode, type SubmitEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { messageFor } from '@/lib/api/client';
import { type Note, useSaveNote } from './notes.queries';

export const NewNoteButton = () => (
  <NoteDialog>
    <Button>
      <Plus /> New note
    </Button>
  </NoteDialog>
);

/** One dialog for writing a note and for changing one. `children` is the button that opens it. */
export function NoteDialog({ note, children }: { note?: Note; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{note ? 'Edit note' : 'New note'}</DialogTitle>
          <DialogDescription className="sr-only">Give the note a title and, if you like, some text.</DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so it always starts from the note as it is now. */}
        <NoteForm note={note} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function NoteForm({ note, onSaved }: { note: Note | undefined; onSaved: () => void }) {
  const [title, setTitle] = useState(note?.title ?? '');
  const [body, setBody] = useState(note?.body ?? '');
  const save = useSaveNote(note?.id);

  function submit(event: SubmitEvent) {
    event.preventDefault();
    save.mutate(
      { title, body },
      {
        onSuccess: () => {
          toast.success('Note saved');
          onSaved();
        },
      },
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="note-title">Title</Label>
        {/* The pattern refuses a title that is only spaces, as the API does. */}
        <Input
          id="note-title"
          required
          maxLength={200}
          pattern=".*\S.*"
          title="Write a title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="note-body">Text</Label>
        <Textarea
          id="note-body"
          maxLength={10_000}
          className="max-h-[50svh] min-h-32"
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
      </div>
      {save.isError && (
        <p role="alert" className="text-sm text-destructive">
          {messageFor(save.error)}
        </p>
      )}
      <DialogFooter>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Saving…' : 'Save note'}
        </Button>
      </DialogFooter>
    </form>
  );
}
