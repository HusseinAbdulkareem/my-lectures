import * as React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { NavUser } from "@/components/layout/nav-user";
import HandleRoutes from "@/app/router";
import { TeamSwitcher } from "@/components/layout/team-switcher";
import { Context } from "@/hooks/Context";
import { shouldShowRoute } from "@/lib/permissions";

export function AppSidebar({ ...props }) {
  const allRoutes = HandleRoutes();
  const { userToken } = React.useContext(Context);
  const location = useLocation();
  const sidebarItems = allRoutes.filter(
    (route) =>
      route.name &&
      !route.hidden &&
      (route.path || route.type === "header") &&
      shouldShowRoute(userToken, route),
  );
  const [openDropdown, setOpenDropdown] = React.useState(null);

  const groups = [];
  sidebarItems.forEach((item) => {
    const groupName = item.group ?? "";
    let group = groups.find((g) => g.name === groupName);
    if (!group) {
      group = { name: groupName, items: [] };
      groups.push(group);
    }
    group.items.push(item);
  });

  return (
    <Sidebar
      {...props}
      dir="rtl"
      className="border-l border-sidebar-border bg-sidebar"
    >
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <TeamSwitcher />
      </SidebarHeader>

      <SidebarContent className="gap-2 px-2 py-4">
        {groups.map((group) => (
          <SidebarGroup key={group.name} className="p-0">
            {group.name && (
              <SidebarGroupLabel className="h-8 px-3 text-xs font-semibold tracking-normal text-sidebar-foreground/60">
                {group.name}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => {
                  if (item.type === "header") {
                    return (
                      <div key={item.name} className="px-3 py-2 font-medium">
                        <h3 className="text-xs text-sidebar-foreground/60">
                          {item.name}
                        </h3>
                      </div>
                    );
                  }

                  const isActive = location.pathname === item.path;
                  const Icon = item.icon;
                  // إذا كان هناك عناصر فرعية (items) اعرضها كدروب داون
                  if (item.items && item.items.length > 0) {
                    const isOpen = openDropdown === item.path;
                    return (
                      <SidebarMenuItem key={item.path}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          onClick={() =>
                            setOpenDropdown(isOpen ? null : item.path)
                          }
                          aria-expanded={isOpen}
                          tooltip={item.name}
                          className="h-10 justify-start rounded-md px-3 text-right text-sidebar-foreground data-[active=true]:bg-primary data-[active=true]:text-primary-foreground [&_svg]:text-divider data-[active=true]:[&_svg]:text-primary-foreground"
                        >
                          <div className="flex w-full items-center gap-3">
                            <Icon className="size-4 shrink-0" />
                            <span className="min-w-0 flex-1 truncate font-medium">
                              {item.name}
                            </span>
                            <ChevronDown
                              className={`size-4 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : "rotate-0"}`}
                            />
                          </div>
                        </SidebarMenuButton>
                        {isOpen && (
                          <SidebarMenuSub className="mr-5 border-r border-l-0 pr-3">
                            {item.items.map((subItem) => (
                              <SidebarMenuSubItem key={subItem.url}>
                                <SidebarMenuSubButton asChild>
                                  <Link
                                    to={subItem.url}
                                    className="flex items-center gap-3"
                                  >
                                    <span className="font-medium">
                                      {subItem.title}
                                    </span>
                                  </Link>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        )}
                      </SidebarMenuItem>
                    );
                  }

                  return (
                    <SidebarMenuItem key={item.path}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.name}
                        className="h-9 justify-start rounded-md px-3 text-right text-sidebar-foreground data-[active=true]:bg-primary data-[active=true]:text-primary-foreground data-[active=true]:shadow-sm [&_svg]:text-divider data-[active=true]:[&_svg]:text-primary-foreground"
                      >
                        <Link
                          to={item.path}
                          className="flex items-center gap-3"
                        >
                          <Icon className="size-4 shrink-0" />
                          <span className="min-w-0 truncate font-medium">
                            {item.name}
                          </span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
