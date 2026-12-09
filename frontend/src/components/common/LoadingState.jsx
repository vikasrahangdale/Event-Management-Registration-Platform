import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Loading workspace...' }) {
  return (
    <div className="surface-card rounded-2xl p-10 flex flex-col items-center justify-center text-center">
      <Loader2 className="w-8 h-8 text-[#34A99D] animate-spin mb-3" />
      <p className="text-sm font-medium text-main">{message}</p>
      <p className="text-xs text-muted mt-1">Preparing your data</p>
    </div>
  );
}
