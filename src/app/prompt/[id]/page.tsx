import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Metadata } from 'next';
import { getPromptById, getCategories } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PromptCopyButton } from '@/components/prompts/prompt-copy-button';
import { RelatedPrompts } from '@/components/prompts/related-prompts';
import { Separator } from '@/components/ui/separator';
import { Layers, Tag } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

type Props = {
  params: { id: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const prompt = await getPromptById(params.id);

  if (!prompt) {
    return {
      title: 'Prompt Not Found',
    };
  }

  return {
    title: `${prompt.title} | PromptVerse`,
    description: prompt.prompt.substring(0, 150) + '...',
  };
}

export default async function PromptPage({ params }: Props) {
  const prompt = await getPromptById(params.id);
  const categories = await getCategories();

  if (!prompt) {
    notFound();
  }

  const category = categories.find((c) => c.id === prompt.categoryId);

  return (
    <div className="container mx-auto max-w-4xl py-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl font-extrabold tracking-tight lg:text-4xl">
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
          {prompt.outputImage && (
            <>
              <Separator className="my-4" />
              <p className="mb-4 text-lg font-semibold text-foreground">Output Image:</p>
              <div className="relative mb-6 aspect-video w-full overflow-hidden rounded-lg border">
                <Image src={prompt.outputImage} alt="Output image" fill className="object-contain" />
              </div>
            </>
          )}

           {prompt.sourceImages && prompt.sourceImages.length > 0 && (
            <>
              <Separator className="my-4" />
              <p className="mb-4 text-lg font-semibold text-foreground">Source Images:</p>
              <Carousel className="mb-6 w-full max-w-xl mx-auto">
                <CarouselContent>
                  {prompt.sourceImages.map((src, index) => (
                    <CarouselItem key={index}>
                      <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
                        <Image src={src} alt={`Source image ${index + 1}`} fill className="object-contain" />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
              </Carousel>
            </>
          )}

          <Separator className="my-4" />
          <p className="mb-6 text-lg font-semibold text-foreground">The Prompt:</p>
          <div className="prose prose-lg dark:prose-invert max-w-none rounded-md border bg-muted p-6">
            <p>{prompt.prompt}</p>
          </div>
          <div className="mt-6">
            <PromptCopyButton textToCopy={prompt.prompt} />
          </div>
        </CardContent>
      </Card>

      <RelatedPrompts
        currentPromptId={prompt.id}
        categoryId={prompt.categoryId}
        tags={prompt.tags}
      />
    </div>
  );
}
