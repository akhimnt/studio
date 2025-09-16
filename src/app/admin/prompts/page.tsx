
import { getPrompts, getCategories } from "@/lib/data";
import { PromptsDataTable } from "@/components/admin/prompts-data-table";
import { columns } from "@/components/admin/prompts-table-columns";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

export default async function AdminPromptsPage() {
  console.log('HMR reload');
  const prompts = await getPrompts();
  const categories = await getCategories();

  const formattedPrompts = prompts.map(prompt => ({
    ...prompt,
    categoryName: categories.find(c => c.id === prompt.categoryId)?.name || 'N/A'
  }));

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prompts</h1>
          <p className="text-muted-foreground">
            Manage all the prompts in the system.
          </p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Prompt
        </Button>
      </div>
      <PromptsDataTable columns={columns} data={formattedPrompts} />
    </div>
  );
}
