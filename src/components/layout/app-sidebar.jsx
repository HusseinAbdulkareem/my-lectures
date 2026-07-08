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
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { NavUser } from "@/components/layout/nav-user";
import HandleRoutes from "@/app/router";
import { TeamSwitcher } from "@/components/layout/team-switcher";

export function AppSidebar({ ...props }) {
  const allRoutes = HandleRoutes();
  const sidebarItems = allRoutes.filter(
    (route) => route.name && !route.hidden && (route.path || route.type === "header"),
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
    <Sidebar {...props} dir="ltr" className="border-r">
      <SidebarHeader>
        <TeamSwitcher />
      </SidebarHeader>

      {/* المحتوى */}
      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup key={group.name}>
            {group.name && <SidebarGroupLabel>{group.name}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  if (item.type === "header") {
                    return (
                      <div
                        key={item.name}
                        className="px-2 py-2 font-medium mr-  underline"
                      >
                        <h3 className="text-[12px]  text-muted-foreground">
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
                        >
                          <div className="flex items-center gap-3 w-full">
                            <Icon className="h-4 w-4" />
                            <span className="font-medium">{item.name}</span>
                            <ChevronDown
                              className={`ml-auto transition-transform duration-200 ${isOpen ? "rotate-180" : "rotate-0"}`}
                            />
                          </div>
                        </SidebarMenuButton>
                        {isOpen && (
                          <SidebarMenuSub>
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
                      <SidebarMenuButton asChild isActive={isActive}>
                        <Link to={item.path} className="flex items-center gap-3">
                          <Icon className="h-4 w-4" />
                          <span className="font-medium">{item.name}</span>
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

      {/* معلومات المستخدم وتسجيل الخروج */}
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
