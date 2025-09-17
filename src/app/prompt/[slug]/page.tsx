
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getPromptBySlug } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PromptCopyButton } from '@/components/prompts/prompt-copy-button';

type Props = {
  params: { slug: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const prompt = await getPromptBySlug(params.slug);

  if (!prompt) {
    return {
      title: 'Prompt Not Found',
    };
  }

  return {
    title: `${prompt.title} | CopyPastePrompts.net`,
    description: prompt.prompt.substring(0, 150) + '...',
  };
}

export default async function PromptPage({ params }: Props) {
  const prompt = await getPromptBySlug(params.slug);
  
  if (!prompt) {
    notFound();
  }

  return (
    <div className="container mx-auto max-w-4xl py-8 sm:py-12">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-extrabold tracking-tight lg:text-4xl">
            {prompt.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-lg dark:prose-invert max-w-none rounded-lg border bg-secondary/50 p-6">
            <p className="text-base">{prompt.prompt}</p>
          </div>
          <div className="mt-6">
            <PromptCopyButton textToCopy={prompt.prompt} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
