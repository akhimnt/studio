'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Prompt } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, MoreHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { PromptsTableRowActions } from './prompts-table-row-actions';

export type FormattedPrompt = Prompt & {
  categoryName: string;
};

export const columns: ColumnDef<FormattedPrompt>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'title',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Title
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => <div className="font-medium">{row.getValue('title')}</div>,
  },
  {
    accessorKey: 'categoryName',
    header: 'Category',
    cell: ({ row }) => <div>{row.getValue('categoryName')}</div>,
  },
  {
    accessorKey: 'tags',
    header: 'Tags',
    cell: ({ row }) => {
      const tags = row.getValue('tags') as string[];
      return (
        <div className="flex flex-wrap gap-1">
          {tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
          {tags.length > 3 && <Badge variant="outline">+{tags.length - 3}</Badge>}
        </div>
      );
    },
  },
  {
    accessorKey: 'isNew',
    header: 'Status',
    cell: ({ row }) => {
      return row.getValue('isNew') ? (
        <Badge variant="destructive">New</Badge>
      ) : (
        <Badge variant="outline">Published</Badge>
      );
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => <PromptsTableRowActions row={row} />,
    enableSorting: false,
    enableHiding: false,
  },
];
