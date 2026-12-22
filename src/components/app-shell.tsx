import { LogOut } from 'lucide-react';
import { Link, Navigate, Outlet, useLocation } from 'react-router';
import { auth, useEmail } from '@/auth/auth';
import { Button } from './ui/button';

/** The frame around every signed-in page. */
export function AppShell() {
  const email = useEmail();
  const { pathname } = useLocation();
  if (!email) return <Navigate to="/sign-in" replace state={{ from: pathname }} />;

  return (
    <div className="min-h-svh">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-4 px-4">
          <Link to="/" className="font-semibold tracking-tight">
            Arche
          </Link>
          <div className="flex min-w-0 items-center gap-1">
            <span className="truncate text-sm text-muted-foreground">{email}</span>
            <Button variant="ghost" size="icon" aria-label="Sign out" onClick={() => auth.signOut()}>
              <LogOut />
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        <Outlet />
      </main>
    </div>
  );
}
