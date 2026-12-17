import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { KeyboardTesterPanel } from '../components/tests/KeyboardTesterPanel';

export function KeyboardTestPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Dashboard</span>
      </Link>

      <KeyboardTesterPanel headingLevel="h1" />
    </div>
  );
}
