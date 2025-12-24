import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  message: string;
  subMessage?: string;
}

export function LoadingState({ message, subMessage }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="relative mb-6">
        <div className="w-16 h-16 rounded-full bg-primary/10 animate-pulse" />
        <Loader2 className="w-8 h-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin" />
      </div>
      <p className="text-lg font-medium text-foreground mb-2">{message}</p>
      {subMessage && (
        <p className="text-sm text-muted-foreground">{subMessage}</p>
      )}
    </div>
  );
}
