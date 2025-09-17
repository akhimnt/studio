'use client';

import { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  promptCompatibilityCheck,
  PromptCompatibilityCheckOutput,
} from '@/ai/flows/prompt-compatibility-check';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle2, Copy, Loader2, RefreshCw, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  promptText: z.string().min(10, 'Prompt must be at least 10 characters.'),
  targetLlm: z.string().min(2, 'Target LLM must be at least 2 characters.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function CompatibilityCheckerPage() {
  const [result, setResult] = useState<PromptCompatibilityCheckOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      promptText: '',
      targetLlm: 'Gemini 2.5 Flash',
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await promptCompatibilityCheck(data);
      setResult(response);
    } catch (e) {
      setError('An unexpected error occurred. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied to clipboard!',
    });
  };

  return (
    <div className="container mx-auto max-w-4xl py-8 sm:py-12">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
          AI Prompt Compatibility Checker
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Check if your prompt is compatible with a target LLM and get suggestions.
        </p>
      </header>

      <Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Check Prompt</CardTitle>
              <CardDescription>
                Enter your prompt and the target LLM to check for compatibility.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="promptText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Prompt</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Explain quantum computing in simple terms."
                        className="min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="targetLlm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target LLM</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., GPT-4, Llama 3" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? 'Checking...' : 'Check Compatibility'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {error && (
        <Alert variant="destructive" className="mt-6">
          <XCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {result.isCompatible ? (
                <CheckCircle2 className="h-6 w-6 text-green-500" />
              ) : (
                <XCircle className="h-6 w-6 text-yellow-500" />
              )}
              Compatibility Result
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant={result.isCompatible ? 'default' : 'destructive'} className={result.isCompatible ? "bg-green-500/10 border-green-500/50" : "bg-yellow-500/10 border-yellow-500/50 text-foreground"}>
              <AlertTitle>{result.isCompatible ? 'Compatible' : 'Needs Adjustment'}</AlertTitle>
              <AlertDescription>{result.reason}</AlertDescription>
            </Alert>

            {result.adjustedPrompt && (
              <>
                <Separator />
                <div>
                  <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold">
                    <RefreshCw className="h-5 w-5" />
                    Suggested Adjustment
                  </h3>
                  <div className="relative rounded-md border bg-muted p-4 font-mono text-sm">
                    <p>{result.adjustedPrompt}</p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-2 h-7 w-7"
                      onClick={() => handleCopyToClipboard(result.adjustedPrompt!)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
