import { getPrompts, getCategories, getTags } from "@/lib/data";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BotMessageSquare, Database, Layers, Tag } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SeedDatabaseButton } from "@/components/admin/seed-database-button";

export default async function AdminDashboard() {
  const prompts = await getPrompts();
  const categories = (await getCategories()).filter(c => c.id !== 'all');
  const tags = await getTags();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Admin Dashboard</h2>
          <p className="text-muted-foreground">
            An overview of your CopyPastePrompts.net content.
          </p>
        </div>
        <Link href="/">
            <Button variant="outline">View Site</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Prompts</CardTitle>
            <BotMessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{prompts.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Categories
            </CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categories.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tags</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tags.length}</div>
          </CardContent>
        </Card>
      </div>
       <div>
        <h3 className="text-2xl font-bold tracking-tight mb-4">Quick Actions</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="p-6 flex flex-col justify-center items-center">
                <h3 className="text-lg font-semibold mb-2">Manage Prompts</h3>
                <p className="text-sm text-muted-foreground mb-4 text-center">Add, edit, or delete prompts.</p>
                <Link href="/admin/prompts"><Button>Go to Prompts</Button></Link>
            </Card>
             <Card className="p-6 flex flex-col justify-center items-center">
                <div className="flex flex-col items-center text-center">
                    <Database className="w-8 h-8 mb-2" />
                    <h3 className="text-lg font-semibold mb-2">Seed Database</h3>
                    <p className="text-sm text-muted-foreground mb-4">One-time action to populate Firestore with sample data.</p>
                    <SeedDatabaseButton />
                </div>
            </Card>
             <Card className="p-6 flex flex-col justify-center items-center bg-secondary/50">
                <h3 className="text-lg font-semibold mb-2">Manage Categories</h3>
                <p className="text-sm text-muted-foreground mb-4 text-center">Coming soon.</p>
                <Button disabled>Go to Categories</Button>
            </Card>
             <Card className="p-6 flex flex-col justify-center items-center bg-secondary/50">
                <h3 className="text-lg font-semibold mb-2">Manage Tags</h3>
                <p className="text-sm text-muted-foreground mb-4 text-center">Coming soon.</p>
                <Button disabled>Go to Tags</Button>
            </Card>
        </div>
      </div>
    </div>
  );
}
