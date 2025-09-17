'use client';

import { Copy, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Prompt } from '@/lib/types';

interface PromptActionsProps {
  prompt: Prompt;
}

export function PromptActions({ prompt }: PromptActionsProps) {
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt.prompt).then(() => {
      toast({
        title: "Copied to clipboard!",
        description: "You can now paste the prompt into your favorite AI tool.",
      });
    }).catch(err => {
      console.error('Failed to copy text: ', err);
      toast({
        title: "Failed to copy",
        description: "Could not copy prompt to clipboard.",
        variant: "destructive"
      });
    });
  };

  const handleShare = async () => {
    const shareData = {
      title: prompt.title,
      text: `Check out this prompt: ${prompt.title}`,
      url: window.location.href,
    };
    try {
      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        // Fallback for browsers that don't support the Share API
        await navigator.clipboard.writeText(window.location.href);
        toast({
          title: "Link Copied!",
          description: "The page URL has been copied to your clipboard.",
        });
      }
    } catch (err) {
       if (err instanceof Error && err.name === 'AbortError') {
        // User cancelled the share operation, do nothing.
        return;
      }
      console.error('Failed to share: ', err);
      toast({
        title: "Failed to share",
        description: "Could not share the prompt at this time.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button onClick={handleCopy} variant="default" size="sm">
        <Copy className="mr-2 h-4 w-4" />
        Copy Prompt
      </Button>
      <Button onClick={handleShare} variant="outline" size="sm">
        <Share2 className="mr-2 h-4 w-4" />
        Share
      </Button>
    </div>
  );
}
