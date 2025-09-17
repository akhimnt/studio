import { getRelatedPrompts } from '@/lib/data';
import { PromptCard } from './prompt-card';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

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
    <Card>
      <CardHeader>
        <CardTitle>Related Prompts</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {relatedPrompts.map(prompt => (
            <PromptCard key={prompt.id} prompt={prompt} showTags={false} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
