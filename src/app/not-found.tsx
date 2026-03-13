import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-light dark:bg-gradient-dark">
      <div className="glass-card p-8 max-w-sm w-full text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
          <FileQuestion className="w-8 h-8 text-primary" />
        </div>
        <h2 className="title-page">404</h2>
        <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/scanner"
          className="btn-primary w-full inline-flex items-center justify-center"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
