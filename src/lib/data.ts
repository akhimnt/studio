import { collection, getDocs, query, where, getDoc, doc, limit, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import { Prompt, Category, Tag } from '@/lib/types';

// The functions below now fetch data from Firestore.
// The original hardcoded data is in seed-db.ts and can be seeded to your Firestore database.

export async function getPrompts(filters?: { query?: string, category?: string }): Promise<Prompt[]> {
  const promptsCol = collection(db, 'prompts');
  
  // Fetch all prompts and then filter/sort in code to avoid composite index requirement.
  const snapshot = await getDocs(promptsCol);
  let prompts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Prompt));

  // Sort by 'isNew' flag, new prompts first
  prompts.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));

  if (filters?.category && filters.category !== 'all') {
    prompts = prompts.filter(p => p.categoryId === filters.category);
  }
  
  if (filters?.query) {
    const aQuery = filters.query.toLowerCase();
    prompts = prompts.filter(p => 
      p.title.toLowerCase().includes(aQuery) || 
      p.prompt.toLowerCase().includes(aQuery) ||
      p.tags.some(t => t.toLowerCase().includes(aQuery))
    );
  }

  return prompts;
}

export async function getPromptById(id: string): Promise<Prompt | undefined> {
  const docRef = doc(db, 'prompts', id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Prompt;
  } else {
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
  const promptsCol = collection(db, 'prompts');
  
  // First, try to find prompts with common tags.
  let q = query(promptsCol, where('tags', 'array-contains-any', tags), limit(5));
  let snapshot = await getDocs(q);
  
  let relatedPrompts = snapshot.docs
    .map(doc => ({ id: doc.id, ...doc.data() } as Prompt))
    .filter(p => p.id !== currentPromptId);

  // If not enough prompts with common tags, find prompts in the same category.
  if (relatedPrompts.length < 4) {
    q = query(promptsCol, where('categoryId', '==', categoryId), limit(5));
    snapshot = await getDocs(q);
    
    const categoryPrompts = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as Prompt))
      .filter(p => p.id !== currentPromptId);

    // Combine and remove duplicates
    relatedPrompts = [...relatedPrompts, ...categoryPrompts];
    const seen = new Set();
    relatedPrompts = relatedPrompts.filter(p => {
      const duplicate = seen.has(p.id);
      seen.add(p.id);
      return !duplicate;
    });
  }
  
  return relatedPrompts.slice(0, 4);
}
