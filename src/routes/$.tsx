import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { notFoundHead } from "@/lib/seo";

export const Route = createFileRoute("/$")({
  staticData: { sitemap: false },
  loader: () => {
    throw notFound();
  },
  head: () => notFoundHead(),
  notFoundComponent: NotFoundPage,
  component: NotFoundPage,
});

function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4" data-seo-status="404">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-display font-bold text-gold-gradient">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link to="/" className="btn-gold">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
