import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { normalizeScanId } from '../../services/laptopCheckApi';

interface ScanIdLookupFormProps {
  initialValue?: string;
  placeholder?: string;
  buttonLabel?: string;
  onSubmit: (scanId: string) => void;
  fullWidth?: boolean;
}

export function ScanIdLookupForm({
  initialValue = '',
  placeholder = 'Enter Scan ID',
  buttonLabel = 'View Report',
  onSubmit,
  fullWidth = false,
}: ScanIdLookupFormProps) {
  const [scanId, setScanId] = useState(initialValue);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = normalizeScanId(scanId);
    if (!cleaned) {
      return;
    }
    onSubmit(cleaned);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col gap-2.5 sm:flex-row sm:items-stretch ${fullWidth ? 'w-full' : 'max-w-lg'}`}
    >
      <input
        type="text"
        value={scanId}
        onChange={(event) => setScanId(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        spellCheck={false}
        className="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-white/15 dark:bg-[#12151E] dark:text-white dark:placeholder:text-slate-500"
      />
      <button
        type="submit"
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-[#171A24] dark:text-slate-100 dark:hover:bg-white/10 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
      >
        <span>{buttonLabel}</span>
        <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
      </button>
    </form>
  );
}
