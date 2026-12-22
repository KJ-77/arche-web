import { Button } from './ui/button';

/** Shown when a page throws while rendering, instead of a blank screen. */
export function CrashScreen() {
  return (
    <div className="grid min-h-svh place-content-center gap-4 p-6 text-center">
      <h1 className="text-xl font-semibold">This page stopped working</h1>
      <p className="text-muted-foreground">Reloading usually fixes it. Your saved notes are safe.</p>
      <Button className="justify-self-center" onClick={() => window.location.reload()}>
        Reload
      </Button>
    </div>
  );
}
