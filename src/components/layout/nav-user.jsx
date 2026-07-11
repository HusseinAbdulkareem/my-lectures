"use client";

import { ChevronsUpDown, LogOut, Settings, User } from "lucide-react";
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
import { canAccessModule } from "@/lib/permissions";

export function NavUser() {
  const { isMobile } = useSidebar();
  const { userToken, setUserToken, removeToken, removeRefreshToken } = React.useContext(Context);
  const canAccessSettings = canAccessModule(userToken, "settings");
  const handleLogout = () => {
    removeToken();
    removeRefreshToken();
    setUserToken(null);
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="h-14 gap-3 rounded-lg border border-sidebar-border bg-sidebar-accent px-3 text-right shadow-sm data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="size-9 rounded-md">
                <AvatarFallback className="rounded-md bg-primary text-primary-foreground">
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 flex-1 text-sm leading-tight">
                <span className="truncate font-semibold">{userToken?.name || "مستخدم"}</span>
                <span className="truncate text-xs text-sidebar-foreground/60">
                  {userToken?.email || ""}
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
                    <User className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
                <div className="grid min-w-0 flex-1 text-sm leading-tight">
                  <span className="truncate font-semibold">{userToken?.name || "مستخدم"}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {userToken?.role?.name || ""}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />

            {canAccessSettings && (
              <>
                <DropdownMenuItem asChild>
                  <Link to="/settings">
                    <Settings />
                    الإعدادات
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}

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
