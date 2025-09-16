import { Prompt } from '@/lib/types';
import { PromptCard } from './prompt-card';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { SearchX } from 'lucide-react';

interface PromptListProps {
  prompts: Prompt[];
}

export function PromptList({ prompts }: PromptListProps) {
  if (prompts.length === 0) {
    return (
      <div className="mt-16 flex justify-center">
        <Alert className="max-w-md">
          <SearchX className="h-4 w-4" />
          <AlertTitle>No Prompts Found</AlertTitle>
          <AlertDescription>
            Try adjusting your search or filters to find what you're looking for.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {prompts.map((prompt) => (
        <PromptCard key={prompt.id} prompt={prompt} />
      ))}
    </div>
  );
}
