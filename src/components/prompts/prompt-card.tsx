import Image from 'next/image';
import { Prompt } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TransitionLink } from '../transition-link';

interface PromptCardProps {
  prompt: Prompt;
  showTags?: boolean;
}

export function PromptCard({ prompt, showTags = true }: PromptCardProps) {
  const placeholderImage = PlaceHolderImages.find(img => img.id === prompt.id);
  const displayImage = prompt.outputImage || placeholderImage?.imageUrl;

  return (
    <Card className="flex h-full flex-col overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <CardHeader className="p-0">
        <TransitionLink href={`/prompt/${prompt.slug}`} className="block">
          <div className="relative aspect-video w-full">
            {displayImage ? (
              <Image
                src={displayImage}
                alt={prompt.title}
                fill
                className="object-cover"
                data-ai-hint={placeholderImage?.imageHint}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-secondary">
                <span className="text-muted-foreground">No Image</span>
              </div>
            )}
          </div>
        </TransitionLink>
      </CardHeader>
      <CardContent className="flex-grow p-4 pb-2">
        <TransitionLink href={`/prompt/${prompt.slug}`} className="block">
          <h3 className="mb-2 text-lg font-semibold leading-tight hover:text-primary line-clamp-2">
            {prompt.title}
          </h3>
        </TransitionLink>
        {showTags && (
          <div className="flex flex-wrap gap-1">
            {prompt.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="font-normal">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
