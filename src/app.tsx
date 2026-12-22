import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { auth } from './auth/auth';
import { AppShell } from './components/app-shell';
import { CrashScreen } from './components/crash-screen';
import { Toaster } from './components/ui/sonner';
import { ApiError } from './lib/api/client';
import { NotFoundPage } from './pages/not-found';
import { NotesPage } from './pages/notes';
import { SignInPage } from './pages/sign-in';

const queryClient = new QueryClient({
  defaultOptions: {
    // By default a request made offline waits silently. Trying at once lets the screen say what's wrong.
    mutations: { networkMode: 'always' },
    queries: {
      networkMode: 'always',
      staleTime: 30_000,
      // Trying again helps with a dropped connection or a bad moment, never with a refusal.
      retry: (failures, error) => failures < 2 && !(error instanceof ApiError && error.status < 500),
    },
  },
});

// The next person on this device must not see the last one's data.
let lastEmail = auth.email();
auth.subscribe(() => {
  const email = auth.email();
  if (email !== lastEmail) queryClient.clear();
  lastEmail = email;
});

const router = createBrowserRouter([
  {
    errorElement: <CrashScreen />,
    children: [
      { path: '/sign-in', element: <SignInPage /> },
      {
        element: <AppShell />, // sends signed-out visitors to sign-in
        children: [
          { path: '/', element: <NotesPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster position="bottom-center" />
    </QueryClientProvider>
  );
}
