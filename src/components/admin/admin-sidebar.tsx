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
import { Button } from "../ui/button";

const menuItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/prompts", label: "Prompts", icon: BotMessageSquare },
  { href: "/admin/categories", label: "Categories", icon: Layers, disabled: true },
  { href: "/admin/tags", label: "Tags", icon: Tag, disabled: true },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b">
        <div className="flex w-full items-center justify-between p-2">
            <Link href="/admin"><Logo /></Link>
            <div className="block md:hidden">
              <SidebarTrigger asChild><Button size="icon" variant="ghost"><Home /></Button></SidebarTrigger>
            </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.label}>
              <Link href={item.href} legacyBehavior passHref>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={{ children: item.label }}
                    aria-disabled={item.disabled}
                    className={item.disabled ? "cursor-not-allowed opacity-50" : ""}
                  >
                    <a>
                      <item.icon />
                      <span>{item.label}</span>
                    </a>
                  </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
