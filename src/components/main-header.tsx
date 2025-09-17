"use client";

import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";
import { navigationMenuTriggerStyle } from "@/components/ui/navigation-menu";
import { TransitionLink } from "./transition-link";


export function MainHeader() {
  const pathname = usePathname();
  
  const navLinkClass = (href: string) => cn(
    navigationMenuTriggerStyle(),
    "bg-transparent",
    pathname === href && "bg-accent text-accent-foreground"
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-7xl items-center">
        <div className="mr-4 flex">
          <TransitionLink href="/" className="mr-6 flex items-center space-x-2">
            <Logo />
          </TransitionLink>
          <NavigationMenu className="hidden sm:flex">
            <NavigationMenuList>
              <NavigationMenuItem>
                <TransitionLink href="/" passHref>
                  <NavigationMenuLink asChild>
                    <span className={navLinkClass('/')}>Home</span>
                  </NavigationMenuLink>
                </TransitionLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
