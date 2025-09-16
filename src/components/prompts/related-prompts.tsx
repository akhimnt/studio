import { getRelatedPrompts } from '@/lib/data';
import { PromptCard } from './prompt-card';

interface RelatedPromptsProps {
  currentPromptId: string;
  categoryId: string;
  tags: string[];
}

export async function RelatedPrompts({ currentPromptId, categoryId, tags }: RelatedPromptsProps) {
  const relatedPrompts = await getRelatedPrompts(currentPromptId, categoryId, tags);

  if (relatedPrompts.length === 0) {
    return null;
  }

  return (
    <div className="mt-12">
      <h2 className="mb-6 text-2xl font-bold tracking-tight">Related Prompts</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {relatedPrompts.map(prompt => (
          <PromptCard key={prompt.id} prompt={prompt} />
        ))}
      </div>
    </div>
  );
}
