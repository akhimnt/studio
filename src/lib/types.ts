export interface Tag {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  count: number;
}

export interface Prompt {
  id: string;
  slug: string;
  title: string;
  prompt: string;
  tags: string[]; // array of tag names
  categoryId: string; // category ID
  isNew?: boolean;
  sourceImages?: string[]; // Array of base64 data URIs
  outputImage?: string; // base64 data URI
}
