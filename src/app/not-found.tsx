
import { Button } from "@/components/ui/button";
import { SearchX } from "lucide-react";
import { TransitionLink } from "@/components/transition-link";

export default function NotFound() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
      <SearchX className="h-16 w-16 text-muted-foreground" />
      <h2 className="text-3xl font-bold tracking-tight">404 - Page Not Found</h2>
      <p className="text-muted-foreground">
        Sorry, we couldn't find the page you were looking for.
      </p>
      <TransitionLink href="/">
        <Button variant="outline">Return to Homepage</Button>
      </TransitionLink>
    </div>
  );
}
