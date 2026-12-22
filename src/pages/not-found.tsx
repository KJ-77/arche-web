import { Link } from 'react-router';

export const NotFoundPage = () => (
  <div className="space-y-2 py-16 text-center">
    <h1 className="text-xl font-semibold">Page not found</h1>
    <Link to="/" className="text-muted-foreground underline underline-offset-4">
      Back to your notes
    </Link>
  </div>
);
