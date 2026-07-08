"use client";

import { ChevronsUpDown, LogOut, Settings } from "lucide-react";
import { IoMdPerson } from "react-icons/io";
import { Link } from "react-router-dom";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Context } from "@/hooks/Context";
import React from "react";

export function NavUser() {
  const { isMobile } = useSidebar();
  const { setUserToken, removeToken } = React.useContext(Context);
  const handleLogout = () => {
    console.log("تسجيل الخروج");
    removeToken();
    setUserToken(null);
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="h-14 gap-3 rounded-lg border border-sidebar-border/70 bg-background/70 px-3 text-right shadow-sm data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="size-9 rounded-md">
                <AvatarFallback className="rounded-md bg-sidebar-accent text-sidebar-foreground">
                  <IoMdPerson />
                </AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 flex-1 text-sm leading-tight">
                <span className="truncate font-semibold">مدير النظام</span>
                <span className="truncate text-xs text-sidebar-foreground/60">
                  admin@lectures
                </span>
              </div>
              <ChevronsUpDown className="size-4 text-sidebar-foreground/50" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "left"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-right text-sm">
                <Avatar className="size-9 rounded-md">
                  <AvatarFallback className="rounded-md">
                    <IoMdPerson />
                  </AvatarFallback>
                </Avatar>
                <div className="grid min-w-0 flex-1 text-sm leading-tight">
                  <span className="truncate font-semibold">مدير النظام</span>
                  <span className="truncate text-xs text-muted-foreground">
                    صلاحيات كاملة
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />

            <DropdownMenuItem asChild>
              <Link to="/settings">
                <Settings />
                الإعدادات
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem onClick={handleLogout}>
              <LogOut />
              تسجيل الخروج
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
