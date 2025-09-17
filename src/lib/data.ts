

import { collection, getDocs, query, where, getDoc, doc, limit, orderBy, QueryConstraint } from 'firebase/firestore';
import { db } from './firebase';
import { Prompt, Category, Tag } from '@/lib/types';

// The functions below now fetch data from Firestore.
// The original hardcoded data is in seed-db.ts and can be seeded to your Firestore database.

export async function getPrompts(filters?: { query?: string, category?: string }): Promise<Prompt[]> {
  const promptsCol = collection(db, 'prompts');
  
  const constraints: QueryConstraint[] = [];

  if (filters?.category && filters.category !== 'all') {
    constraints.push(where('categoryId', '==', filters.category));
  }
  
  // This composite index requires that the orderBy is only used when categoryId is also used.
  if (filters?.category && filters.category !== 'all') {
      constraints.push(orderBy('isNew', 'desc'));
  }

  const q = query(promptsCol, ...constraints);
  
  const snapshot = await getDocs(q);
  let prompts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Prompt));

  if (filters?.query) {
    const aQuery = filters.query.toLowerCase();
    prompts = prompts.filter(p => 
      p.title.toLowerCase().includes(aQuery) || 
      p.prompt.toLowerCase().includes(aQuery) ||
      p.tags.some(t => t.toLowerCase().includes(aQuery))
    );
  }

  // If no category is selected, we sort here after fetching.
  if (!filters?.category || filters.category === 'all') {
    prompts.sort((a, b) => {
      if (a.isNew && !b.isNew) return -1;
      if (!a.isNew && b.isNew) return 1;
      // Fallback sort, perhaps by title or another field if createdAt is not available
      return (a.title || '').localeCompare(b.title || '');
    });
  }

  return prompts;
}

export async function getPromptBySlug(slug: string): Promise<Prompt | undefined> {
  console.log(`[getPromptBySlug] Received slug: "${slug}"`);

  if (!slug) {
    console.log('[getPromptBySlug] Slug is undefined or empty, returning undefined.');
    return undefined;
  }

  try {
    const promptsCol = collection(db, 'prompts');
    const allPromptsSnapshot = await getDocs(promptsCol);
    
    if (allPromptsSnapshot.empty) {
      console.log('[getPromptBySlug] No prompts found in the database at all.');
      return undefined;
    }
    
    const allPrompts = allPromptsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Prompt));
    
    const allSlugs = allPrompts.map(p => p.slug);
    console.log('[getPromptBySlug] All available slugs in DB:', allSlugs);

    const foundPrompt = allPrompts.find(p => p.slug === slug);

    if (foundPrompt) {
      console.log(`[getPromptBySlug] Match found for slug "${slug}":`, foundPrompt);
      return foundPrompt;
    } else {
      console.log(`[getPromptBySlug] No match found for slug "${slug}".`);
      return undefined;
    }
  } catch (error) {
    console.error('[getPromptBySlug] Error querying Firestore:', error);
    return undefined;
  }
}


export async function getCategories(): Promise<Category[]> {
  const categoriesCol = collection(db, 'categories');
  const catSnapshot = await getDocs(categoriesCol);
  const categories = catSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Omit<Category, 'count'>));

  const promptsCol = collection(db, 'prompts');
  const promptSnapshot = await getDocs(promptsCol);
  const allPromptsCount = promptSnapshot.size;

  const categoriesWithCounts = await Promise.all(categories.map(async (cat) => {
    const q = query(promptsCol, where('categoryId', '==', cat.id));
    const snapshot = await getDocs(q);
    return { ...cat, count: snapshot.size };
  }));

  return [
    { id: 'all', name: 'All', count: allPromptsCount },
    ...categoriesWithCounts,
  ];
}


export async function getTags(): Promise<Tag[]> {
  const tagsCol = collection(db, 'tags');
  const snapshot = await getDocs(tagsCol);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Tag));
}

export async function getRelatedPrompts(currentPromptId: string, categoryId: string, tags: string[]): Promise<Prompt[]> {
  if (!categoryId) {
    return [];
  }
  
  const promptsCol = collection(db, 'prompts');
  
  // Get all prompts in the same category
  const q = query(promptsCol, where('categoryId', '==', categoryId), limit(10));
  const snapshot = await getDocs(q);
  
  const categoryPrompts = snapshot.docs
    .map(doc => ({ id: doc.id, ...doc.data() } as Prompt))
    .filter(p => p.id !== currentPromptId);

  // Find prompts with common tags from within the same category
  const relatedByTag = categoryPrompts.filter(p => 
    p.tags.some(tag => tags.includes(tag))
  );

  // Combine and remove duplicates, prioritizing prompts with matching tags.
  const relatedPrompts = [...relatedByTag];
  const seen = new Set(relatedByTag.map(p => p.id));
  
  for (const p of categoryPrompts) {
    if (relatedPrompts.length >= 4) break;
    if (!seen.has(p.id)) {
      relatedPrompts.push(p);
      seen.add(p.id);
    }
  }
  
  return relatedPrompts.slice(0, 4);
}
