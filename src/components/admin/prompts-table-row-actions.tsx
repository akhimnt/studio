'use client';

import { Row } from '@tanstack/react-table';
import { MoreHorizontal, Pen, Trash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';

interface PromptsTableRowActionsProps<TData> {
  row: Row<TData>;
}

export function PromptsTableRowActions<TData>({
  row,
}: PromptsTableRowActionsProps<TData>) {
    const { toast } = useToast();

    const handleDelete = () => {
        toast({
            title: "Action Not Implemented",
            description: "Delete functionality will be added in a future update.",
        });
    }

    const handleEdit = () => {
        toast({
            title: "Action Not Implemented",
            description: "Edit functionality will be added in a future update.",
        });
    }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleEdit}>
          <Pen className="mr-2 h-4 w-4" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleDelete} className="text-destructive focus:text-destructive">
          <Trash className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
