import { BotMessageSquare } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center justify-center gap-2" aria-label="CopyPastePrompts.net logo">
      <BotMessageSquare className="h-6 w-6 text-primary" />
      <span className="hidden font-bold sm:inline-block">
        CopyPastePrompts.net
      </span>
    </div>
  );
}
