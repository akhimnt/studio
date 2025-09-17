
'use client';

import { useState, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { addDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle } from 'lucide-react';
import type { Category } from '@/lib/types';
import { slugify } from '@/lib/utils';

// This represents the raw data from the form
const formSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters.'),
  prompt: z.string().min(20, 'Prompt text must be at least 20 characters.'),
  categoryId: z.string({ required_error: 'Please select a category.' }),
  tags: z.string().min(2, 'Please add at least one tag.'),
});

type FormValues = z.infer<typeof formSchema>;

// This represents the final data structure for Firestore
type NewPromptData = {
    title: string;
    prompt: string;
    categoryId: string;
    slug: string;
    tags: string[];
    isNew: boolean;
    createdAt: Date;
    sourceImages?: string[];
    outputImage?: string;
};


interface AddPromptFormProps {
  categories: Omit<Category, 'count'>[];
}

async function createPrompt(promptData: NewPromptData) {
    try {
        const promptsCol = collection(db, 'prompts');
        const docRef = await addDoc(promptsCol, promptData);
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error("Error creating prompt:", error);
        return { success: false, error: (error as Error).message };
    }
}

const compressAndConvertToWebP = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800;
                const scaleSize = MAX_WIDTH / img.width;
                canvas.width = MAX_WIDTH;
                canvas.height = img.height * scaleSize;

                const ctx = canvas.getContext('2d');
                if (!ctx) return reject('Could not get canvas context');
                
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                const webpDataUrl = canvas.toDataURL('image/webp', 0.8);
                resolve(webpDataUrl);
            };
            img.onerror = reject;
        };
        reader.onerror = reject;
    });
};


export function AddPromptForm({ categories }: AddPromptFormProps) {
  const [open, setOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  
  const [sourceImages, setSourceImages] = useState<string[]>([]);
  const [outputImage, setOutputImage] = useState<string | undefined>(undefined);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      prompt: '',
      tags: '',
    },
  });

  const handleSourceImagesChange = async (e: ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
          const files = Array.from(e.target.files);
          const compressedImages = await Promise.all(files.map(file => compressAndConvertToWebP(file)));
          setSourceImages(compressedImages);
      }
  };

  const handleOutputImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const compressedImage = await compressAndConvertToWebP(e.target.files[0]);
          setOutputImage(compressedImage);
      }
  };

  const onSubmit = async (data: FormValues) => {
    setIsSaving(true);
    const tagsArray = data.tags.split(',').map(tag => tag.trim()).filter(Boolean);
    let slug = slugify(data.title);

    // Check if slug exists
    const promptsRef = collection(db, 'prompts');
    const q = query(promptsRef, where("slug", "==", slug));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      // If slug exists, append a short unique ID
      const uniqueId = Math.random().toString(36).substring(2, 7);
      slug = `${slug}-${uniqueId}`;
    }

    const promptData: NewPromptData = {
        title: data.title,
        prompt: data.prompt,
        categoryId: data.categoryId,
        slug,
        tags: tagsArray,
        isNew: true,
        createdAt: new Date(),
    };

    if (sourceImages.length > 0) {
        promptData.sourceImages = sourceImages;
    }
    if (outputImage) {
        promptData.outputImage = outputImage;
    }

    const result = await createPrompt(promptData);

    if (result.success) {
        toast({
            title: "Prompt Created!",
            description: "The new prompt has been added to the database.",
        });
        setOpen(false);
        form.reset();
        setSourceImages([]);
        setOutputImage(undefined);
        router.refresh();
    } else {
        toast({
            title: "Error",
            description: result.error || "Something went wrong.",
            variant: "destructive",
        });
    }

    setIsSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Prompt
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[625px]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle>Add New Prompt</DialogTitle>
              <DialogDescription>
                Create a new prompt to share with the community.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Generate a marketing slogan" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="prompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prompt Text</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter the full prompt text here..."
                        className="min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {categories.map(category => (
                                <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="tags"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Tags</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g., copywriting, social media" {...field} />
                        </FormControl>
                        <FormDescription>
                            Comma-separated list of tags.
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              </div>

               <FormItem>
                  <FormLabel>Source Images (optional)</FormLabel>
                  <FormControl>
                      <Input type="file" multiple accept="image/*" onChange={handleSourceImagesChange} />
                  </FormControl>
                  <FormDescription>Upload one or more source images. They will be compressed and converted to WebP.</FormDescription>
              </FormItem>
              
               <FormItem>
                  <FormLabel>Output Image (optional)</FormLabel>
                  <FormControl>
                      <Input type="file" accept="image/*" onChange={handleOutputImageChange} />
                  </FormControl>
                  <FormDescription>Upload the final output image. It will be compressed and converted to WebP.</FormDescription>
              </FormItem>

            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isSaving}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSaving ? 'Saving...' : 'Save Prompt'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
