'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BotMessageSquare, Home, Layers, LayoutDashboard, Tag } from "lucide-react";

import { Logo } from "@/components/logo";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger
} from "@/components/ui/sidebar";

const menuItems = [
  { href: "/admin989872", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin989872/prompts", label: "Prompts", icon: BotMessageSquare },
  { href: "/admin989872/categories", label: "Categories", icon: Layers, disabled: true },
  { href: "/admin989872/tags", label: "Tags", icon: Tag, disabled: true },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b">
        <div className="flex w-full items-center justify-between p-2">
            <Link href="/admin989872"><Logo /></Link>
            <div className="block md:hidden">
              <SidebarTrigger><Home /></SidebarTrigger>
            </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.label}>
              <Link href={item.href} passHref>
                  <SidebarMenuButton
                    as="a"
                    isActive={pathname === item.href}
                    tooltip={{ children: item.label }}
                    aria-disabled={item.disabled}
                    className={item.disabled ? "cursor-not-allowed opacity-50" : ""}
                  >
                      <item.icon />
                      <span>{item.label}</span>
                  </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
