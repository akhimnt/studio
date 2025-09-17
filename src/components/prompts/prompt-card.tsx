import Link from 'next/link';
import Image from 'next/image';
import { Prompt } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PromptCopyButton } from './prompt-copy-button';

interface PromptCardProps {
  prompt: Prompt;
}

export function PromptCard({ prompt }: PromptCardProps) {
  const placeholderImage = PlaceHolderImages.find(img => img.id === prompt.id);
  const displayImage = prompt.outputImage || placeholderImage?.imageUrl;

  return (
    <Card className="flex h-full flex-col overflow-hidden transition-shadow duration-300 hover:shadow-lg">
      <CardHeader className="p-0">
        <Link href={`/prompt/${prompt.id}`} className="block">
          <div className="relative aspect-[3/2] w-full">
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
            {prompt.isNew && (
              <Badge className="absolute right-2 top-2" variant="destructive">NEW</Badge>
            )}
          </div>
        </Link>
      </CardHeader>
      <CardContent className="flex-grow p-4">
        <Link href={`/prompt/${prompt.id}`} className="block">
          <CardTitle className="mb-2 text-lg font-semibold leading-tight hover:text-primary">
            {prompt.title}
          </CardTitle>
        </Link>
        <div className="flex flex-wrap gap-1">
          {prompt.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="font-normal">
              {tag}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <PromptCopyButton textToCopy={prompt.prompt} />
      </CardFooter>
    </Card>
  );
}
