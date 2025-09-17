
'use client';

import { useState, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { addDoc, collection, getDocs, query, where, doc, writeBatch, setDoc } from 'firebase/firestore';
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
import { useToast } from '@/hooks/use-toast';
import { Check, ChevronsUpDown, Loader2, PlusCircle } from 'lucide-react';
import type { Category } from '@/lib/types';
import { slugify, cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from '@/components/ui/command';

// This represents the raw data from the form
const formSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters.'),
  prompt: z.string().min(20, 'Prompt text must be at least 20 characters.'),
  categoryId: z.string({ required_error: 'Please select or create a category.' }),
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

async function createNewCategory(categoryName: string): Promise<{id: string, name: string}> {
    const slug = slugify(categoryName);
    const categoryRef = doc(db, 'categories', slug);
    await setDoc(categoryRef, { name: categoryName });
    return { id: slug, name: categoryName };
}

async function ensureTagsExist(tagNames: string[]) {
    const tagsCol = collection(db, 'tags');
    const batch = writeBatch(db);
    
    for (const name of tagNames) {
        const slug = slugify(name);
        const q = query(tagsCol, where('name', '==', name.toLowerCase()));
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
            const tagRef = doc(db, 'tags', slug);
            batch.set(tagRef, { name: name.toLowerCase() });
        }
    }
    await batch.commit();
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
                const MAX_SIDE = 512;
                let { width, height } = img;

                if (width > height) {
                    if (width > MAX_SIDE) {
                        height *= MAX_SIDE / width;
                        width = MAX_SIDE;
                    }
                } else {
                    if (height > MAX_SIDE) {
                        width *= MAX_SIDE / height;
                        height = MAX_SIDE;
                    }
                }
                canvas.width = width;
                canvas.height = height;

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

const addWatermark = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_SIDE = 512;
                 let { width, height } = img;

                if (width > height) {
                    if (width > MAX_SIDE) {
                        height *= MAX_SIDE / width;
                        width = MAX_SIDE;
                    }
                } else {
                    if (height > MAX_SIDE) {
                        width *= MAX_SIDE / height;
                        height = MAX_SIDE;
                    }
                }
                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                if (!ctx) return reject('Could not get canvas context');
                
                // Draw image
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                
                // Add watermark
                const watermarkText = "copypasteprompts.net";
                const padding = 15;
                ctx.font = "bold 16px Inter, sans-serif";
                ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
                ctx.textAlign = "right";
                ctx.textBaseline = "bottom";
                ctx.fillText(watermarkText, canvas.width - padding, canvas.height - padding);

                const dataUrl = canvas.toDataURL('image/webp', 0.8);
                resolve(dataUrl);
            };
            img.onerror = reject;
        };
        reader.onerror = reject;
    });
};


export function AddPromptForm({ categories: initialCategories }: AddPromptFormProps) {
  const [open, setOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  
  const [sourceImages, setSourceImages] = useState<string[]>([]);
  const [outputImage, setOutputImage] = useState<string | undefined>(undefined);
  const [categories, setCategories] = useState(initialCategories);
  const [openCombobox, setOpenCombobox] = useState(false);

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
          const watermarkedImage = await addWatermark(e.target.files[0]);
          setOutputImage(watermarkedImage);
      }
  };

  const handleCreateCategory = async (categoryName: string) => {
    const newCategory = await createNewCategory(categoryName);
    setCategories(current => [...current, newCategory]);
    form.setValue('categoryId', newCategory.id);
    setOpenCombobox(false);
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
      const uniqueId = Math.random().toString(36).substring(2, 7);
      slug = `${slug}-${uniqueId}`;
    }

    await ensureTagsExist(tagsArray);

    const promptData: NewPromptData = {
        title: data.title,
        prompt: data.prompt,
        categoryId: data.categoryId,
        slug,
        tags: tagsArray.map(t => t.toLowerCase()),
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
                    <FormItem className="flex flex-col">
                        <FormLabel>Category</FormLabel>
                        <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                            <PopoverTrigger asChild>
                                <FormControl>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    className={cn(
                                    "w-full justify-between",
                                    !field.value && "text-muted-foreground"
                                    )}
                                >
                                    {field.value
                                    ? categories.find(c => c.id === field.value)?.name
                                    : "Select or create category"}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                                </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                <Command shouldFilter={false}>
                                    <CommandInput 
                                      placeholder="Search or create category..."
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' && e.currentTarget.value) {
                                          e.preventDefault();
                                          const existing = categories.find(c => c.name.toLowerCase() === e.currentTarget.value.toLowerCase());
                                          if (!existing) {
                                            handleCreateCategory(e.currentTarget.value);
                                          }
                                        }
                                      }}
                                    />
                                    <CommandList>
                                        <CommandEmpty>
                                            <Button variant="ghost" className="w-full" onMouseDown={() => {
                                                const input = document.querySelector('[cmdk-input]');
                                                if(input instanceof HTMLInputElement && input.value){
                                                    handleCreateCategory(input.value);
                                                }
                                            }}>
                                                Create new category
                                            </Button>
                                        </CommandEmpty>
                                        <CommandGroup>
                                            {categories.map((category) => (
                                            <CommandItem
                                                value={category.name}
                                                key={category.id}
                                                onSelect={() => {
                                                    form.setValue("categoryId", category.id)
                                                    setOpenCombobox(false)
                                                }}
                                            >
                                                <Check
                                                className={cn(
                                                    "mr-2 h-4 w-4",
                                                    category.id === field.value
                                                    ? "opacity-100"
                                                    : "opacity-0"
                                                )}
                                                />
                                                {category.name}
                                            </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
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
                  <FormDescription>Upload the final output image. It will be watermarked, compressed, and converted to WebP.</FormDescription>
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

    