'use server';

import { collection, writeBatch, getDocs, query, doc } from 'firebase/firestore';
import { db } from './firebase';
import { slugify } from './utils';

const categories = [
  { id: 'dev', name: 'Development' },
  { id: 'mkt', name: 'Marketing' },
  { id: 'cnt', name: 'Content Creation' },
  { id: 'dsn', name: 'Design' },
];

const tags = [
  { id: 't1', name: 'javascript' },
  { id: 't2', name: 'python' },
  { id: 't3', name: 'sql' },
  { id: 't4', name: 'seo' },
  { id: 't5', name: 'copywriting' },
  { id: 't6', name: 'social media' },
  { id: 't7', name: 'blogging' },
  { id: 't8', name: 'scripting' },
  { id: 't9', name: 'email' },
  { id: 't10', name: 'ui-ux' },
  { id: 't11', name: 'branding' },
  { id: 't12', name: 'logo-design' },
];

const prompts = [
    {
    id: 'dev-1',
    title: 'Generate Boilerplate Code',
    prompt:
      'Create a boilerplate for a new React component called "UserProfile" using TypeScript. It should include props for name (string), age (number), and avatarUrl (string). Use functional component syntax with React.FC type.',
    categoryId: 'dev',
    tags: ['javascript', 'react', 'typescript'],
    isNew: true,
  },
  {
    id: 'dev-2',
    title: 'Explain Complex Code',
    prompt:
      'Explain the following Python code snippet that uses recursion to calculate the factorial of a number. Break down how the call stack works in this example: `def factorial(n): if n == 0: return 1 else: return n * factorial(n-1)`',
    categoryId: 'dev',
    tags: ['python', 'recursion', 'algorithm'],
  },
  {
    id: 'dev-3',
    title: 'Write a SQL Query',
    prompt:
      'Write a SQL query to find all users who have signed up in the last 30 days and have made at least one purchase. The tables are `users` (id, name, signup_date) and `purchases` (id, user_id, amount, purchase_date).',
    categoryId: 'dev',
    tags: ['sql', 'database', 'query'],
  },
  {
    id: 'mkt-1',
    title: 'Brainstorm Ad Headlines',
    prompt:
      'Generate 10 catchy and click-worthy headlines for a Facebook ad campaign promoting a new vegan protein powder. The target audience is fitness enthusiasts aged 25-40. Highlight the organic ingredients and great taste.',
    categoryId: 'mkt',
    tags: ['copywriting', 'facebook ads', 'headlines'],
    isNew: true,
  },
  {
    id: 'mkt-2',
    title: 'Create a Social Media Strategy',
    prompt:
      'Outline a 3-month social media strategy for a new e-commerce store selling handmade jewelry. Include content pillars, platform recommendations (Instagram, Pinterest, TikTok), posting frequency, and ideas for engagement.',
    categoryId: 'mkt',
    tags: ['social media', 'strategy', 'ecommerce'],
  },
  {
    id: 'mkt-3',
    title: 'Write SEO-Optimized Meta Description',
    prompt:
      'Write an SEO-optimized meta description (under 160 characters) for a blog post titled "10 Easy Ways to Improve Your Home\'s Air Quality". The target keyword is "improve air quality".',
    categoryId: 'mkt',
    tags: ['seo', 'meta description', 'copywriting'],
  },
  {
    id: 'cnt-1',
    title: 'Generate Blog Post Ideas',
    prompt:
      'Generate 5 blog post ideas for a travel blog focused on budget-friendly backpacking in Southeast Asia. For each idea, provide a potential title and a short paragraph outlining the main points.',
    categoryId: 'cnt',
    tags: ['blogging', 'travel', 'ideation'],
  },
  {
    id: 'cnt-2',
    title: 'Write a Professional Email',
    prompt:
      'Compose a professional email to a potential client who has shown interest in your web design services. Introduce yourself, mention where you saw their interest, and propose a brief 15-minute call to discuss their needs.',
    categoryId: 'cnt',
    tags: ['email', 'communication', 'sales'],
  },
  {
    id: 'cnt-3',
    title: 'Create a Video Script Intro',
    prompt:
      'Write a compelling 30-second intro script for a YouTube video titled "The Ultimate Guide to Personal Finance for Beginners". The hook should grab the viewer\'s attention immediately and state the video\'s value proposition.',
    categoryId: 'cnt',
    tags: ['scripting', 'youtube', 'finance'],
    isNew: true,
  },
  {
    id: 'dsn-1',
    title: 'Brainstorm App UI Concepts',
    prompt:
      'Describe three different UI concepts for the home screen of a mobile app for booking yoga classes. Concept 1: Minimalist and calm. Concept 2: Vibrant and energetic. Concept 3: Community-focused.',
    categoryId: 'dsn',
    tags: ['ui-ux', 'mobile app', 'ideation'],
  },
  {
    id: 'dsn-2',
    title: 'Create a Design Brief',
    prompt:
      'Create a design brief for a new logo for a coffee shop called "The Daily Grind". Include details about the target audience, brand values (e.g., rustic, modern, friendly), competitors, and desired deliverables.',
    categoryId: 'dsn',
    tags: ['branding', 'logo-design', 'brief'],
  },
  {
    id: 'dsn-3',
    title: 'Suggest a Color Palette',
    prompt:
      'Suggest a color palette (with hex codes) for a website for a luxury spa. The brand identity should feel serene, natural, and premium. Provide a primary color, a secondary color, and two accent colors.',
    categoryId: 'dsn',
    tags: ['color theory', 'branding', 'ui-ux'],
  },
];


export async function seedDatabase() {
  try {
    const promptsQuery = query(collection(db, 'prompts'));
    const existingPrompts = await getDocs(promptsQuery);
    if (!existingPrompts.empty) {
      return { success: true, message: 'Database has already been seeded.' };
    }

    const batch = writeBatch(db);

    const promptsCol = collection(db, 'prompts');
    prompts.forEach((prompt) => {
      const { id, ...promptData } = prompt;
      const docRef = doc(promptsCol, id);
      const slug = slugify(prompt.title);
      batch.set(docRef, { ...promptData, slug, createdAt: new Date() });
    });

    const categoriesCol = collection(db, 'categories');
    categories.forEach((category) => {
      const { id, ...categoryData } = category;
      const docRef = doc(categoriesCol, id);
      batch.set(docRef, categoryData);
    });

    const tagsCol = collection(db, 'tags');
    tags.forEach((tag) => {
      const { id, ...tagData } = tag;
      const docRef = doc(tagsCol, id);
      batch.set(docRef, tagData);
    });

    await batch.commit();
    return { success: true, message: 'Database seeded successfully!' };
  } catch (error) {
    console.error('Error seeding database:', error);
    if (error instanceof Error) {
        return { success: false, message: `Error seeding database: ${error.message}` };
    }
    return { success: false, message: 'An unknown error occurred while seeding the database.' };
  }
}
