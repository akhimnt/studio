
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getPromptBySlug, getCategories, getRelatedPrompts } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PromptActions } from '@/components/prompts/prompt-actions';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Layers, Tag } from 'lucide-react';
import { RelatedPrompts } from '@/components/prompts/related-prompts';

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
  
  const allCategories = await getCategories();
  const category = allCategories.find(c => c.id === prompt.categoryId);
  
  const plainPrompt = JSON.parse(JSON.stringify(prompt));

  return (
    <div className="container mx-auto max-w-7xl py-8 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 lg:gap-8">
        
        {/* Left/Main Column */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl font-extrabold tracking-tight lg:text-4xl">
                {prompt.title}
              </CardTitle>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground pt-2">
                {category && (
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4" />
                    <Link href={`/?category=${category.id}`} className="hover:underline">{category.name}</Link>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  <div className="flex flex-wrap gap-1">
                    {prompt.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="font-normal">{tag}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {prompt.outputImage && (
                <div className="mb-6 overflow-hidden rounded-lg border">
                  <Image
                    src={prompt.outputImage}
                    alt="Output image"
                    width={1200}
                    height={675}
                    className="object-contain w-full"
                  />
                </div>
              )}
              <div className="prose prose-lg dark:prose-invert max-w-none rounded-lg border bg-secondary/50 p-6">
                <p className="text-base">{prompt.prompt}</p>
                 <div className="mt-4 flex justify-end">
                   <PromptActions prompt={plainPrompt} />
                 </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6 mt-8 lg:mt-0">
          {prompt.sourceImages && prompt.sourceImages.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Source Images</CardTitle>
                <CardDescription>Images used as input for this prompt.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                {prompt.sourceImages.map((src, index) => (
                  <div key={index} className="overflow-hidden rounded-md border">
                    <Image
                      src={src}
                      alt={`Source image ${index + 1}`}
                      width={300}
                      height={300}
                      className="object-cover w-full aspect-square"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
          
          <Separator className="lg:hidden" />

          <RelatedPrompts 
            currentPromptId={prompt.id} 
            categoryId={prompt.categoryId} 
            tags={prompt.tags} 
          />
        </div>
      </div>
    </div>
  );
}

