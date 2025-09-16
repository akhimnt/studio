
import { getPrompts, getCategories } from "@/lib/data";
import { PromptsDataTable } from "@/components/admin/prompts-data-table";
import { columns } from "@/components/admin/prompts-table-columns";
import { AddPromptForm } from "@/components/admin/add-prompt-form";

export default async function AdminPromptsPage() {
  const prompts = await getPrompts();
  const categories = await getCategories();

  const formattedPrompts = prompts.map(prompt => {
    const plainPrompt = JSON.parse(JSON.stringify(prompt));
    return {
      ...plainPrompt,
      categoryName: categories.find(c => c.id === prompt.categoryId)?.name || 'N/A',
      createdAt: plainPrompt.createdAt ? new Date(plainPrompt.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'
    };
  });
  
  const plainCategories = categories.filter(c => c.id !== 'all').map(({id, name}) => ({id, name}));

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prompts</h1>
          <p className="text-muted-foreground">
            Manage all the prompts in the system.
          </p>
        </div>
        <AddPromptForm categories={plainCategories} />
      </div>
      <PromptsDataTable columns={columns} data={formattedPrompts} />
    </div>
  );
}
