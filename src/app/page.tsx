import { Suspense } from 'react';
import { getCategories, getPrompts } from '@/lib/data';
import { PromptList } from '@/components/prompts/prompt-list';
import { PromptFilters } from '@/components/prompts/prompt-filters';
import { Skeleton } from '@/components/ui/skeleton';

export default async function Home({
  searchParams,
}: {
  searchParams: { q?: string; category?: string };
}) {
  const query = searchParams.q || '';
  const category = searchParams.category || 'all';

  const prompts = await getPrompts({ query, category });
  const categories = await getCategories();

  return (
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
          Discover Your Next Great Prompt
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Browse our curated collection of AI prompts for any use case.
        </p>
      </header>

      <div className="sticky top-[65px] z-10 -mx-4 mb-6 bg-background/80 px-4 py-4 backdrop-blur-md sm:top-[69px]">
        <Suspense fallback={<Skeleton className="h-10 w-full" />}>
          <PromptFilters categories={categories} />
        </Suspense>
      </div>

      <main>
        <Suspense fallback={<PromptListSkeleton />}>
          <PromptList prompts={prompts} />
        </Suspense>
      </main>
    </div>
  );
}

function PromptListSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="flex flex-col space-y-3">
          <Skeleton className="h-[170px] w-full rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
