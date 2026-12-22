import { type ReactNode, useState } from 'react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { messageFor } from '@/lib/api/client';
import { type Note, useDeleteNote } from './notes.queries';

export function DeleteNoteDialog({ note, children }: { note: Note; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const remove = useDeleteNote(note.id);

  function changeOpen(next: boolean) {
    if (next) remove.reset(); // don't greet them with last time's error
    setOpen(next);
  }

  return (
    <AlertDialog open={open} onOpenChange={changeOpen}>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this note?</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere">
            “{note.title}” will be gone for good.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {remove.isError && (
          <p role="alert" className="text-sm text-destructive">
            {messageFor(remove.error)}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          {/* A plain button, not AlertDialogAction: that one closes at once, before we know it worked. */}
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() => remove.mutate(undefined, { onSuccess: () => toast.success('Note deleted') })}
          >
            {remove.isPending ? 'Deleting…' : 'Delete note'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
