import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Metadata } from 'next';
import { getPromptBySlug, getCategories } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PromptCopyButton } from '@/components/prompts/prompt-copy-button';
import { RelatedPrompts } from '@/components/prompts/related-prompts';
import { Layers, Tag } from 'lucide-react';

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
  console.log('[Page] Received slug:', params.slug);
  const prompt = await getPromptBySlug(params.slug);
  console.log('[Page] Fetched prompt data:', prompt);
  
  if (!prompt) {
    console.log('[Page] Prompt not found, calling notFound()');
    notFound();
  }
  
  const categories = await getCategories();
  const category = categories.find((c) => c.id === prompt.categoryId);
  const hasImages = (prompt.sourceImages && prompt.sourceImages.length > 0) || prompt.outputImage;

  return (
    <div className="container mx-auto max-w-7xl py-8 sm:py-12">
      <div className={`grid grid-cols-1 ${hasImages ? 'lg:grid-cols-2' : ''} gap-8 lg:gap-12`}>
        {/* Image Column */}
        {hasImages && (
          <div className="flex flex-col gap-8">
            {prompt.outputImage && (
              <div>
                <h2 className="mb-4 text-2xl font-bold tracking-tight text-foreground">Output Image</h2>
                <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
                  <Image src={prompt.outputImage} alt="Output image" fill className="object-contain" />
                </div>
              </div>
            )}
            {prompt.sourceImages && prompt.sourceImages.length > 0 && (
              <div>
                <h2 className="mb-4 text-2xl font-bold tracking-tight text-foreground">Source Images</h2>
                <div className="grid grid-cols-2 gap-4">
                  {prompt.sourceImages.map((src, index) => (
                    <div key={index} className="relative aspect-square w-full overflow-hidden rounded-lg border">
                      <Image src={src} alt={`Source image ${index + 1}`} fill className="object-contain" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Details Column */}
        <div className="flex flex-col">
           <Card>
            <CardHeader>
              <CardTitle className="text-3xl font-extrabold tracking-tight lg:text-4xl">
                {prompt.title}
              </CardTitle>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-muted-foreground">
                {category && (
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4" />
                    <span>{category.name}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  <div className="flex flex-wrap gap-1">
                    {prompt.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="prose prose-lg dark:prose-invert max-w-none rounded-lg border bg-secondary/50 p-6">
                <p className="text-base">{prompt.prompt}</p>
              </div>
              <div className="mt-6">
                <PromptCopyButton textToCopy={prompt.prompt} variant="default" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <RelatedPrompts
        currentPromptId={prompt.id}
        categoryId={prompt.categoryId}
        tags={prompt.tags}
      />
    </div>
  );
}
