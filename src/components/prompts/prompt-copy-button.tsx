"use client";

import { Copy } from 'lucide-react';
import { Button, ButtonProps } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface PromptCopyButtonProps extends ButtonProps {
  textToCopy: string;
}

export function PromptCopyButton({ textToCopy, variant = "outline", ...props }: PromptCopyButtonProps) {
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(textToCopy).then(() => {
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

  return (
    <Button onClick={handleCopy} variant={variant} className="w-full" {...props}>
      <Copy className="mr-2 h-4 w-4" />
      Copy Prompt
    </Button>
  );
}
