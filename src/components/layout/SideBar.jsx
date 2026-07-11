import * as React from "react";

import { AppSidebar } from "@/components/layout/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useLocation } from "react-router-dom";
import HandleRoutes from "@/app/router";
import { Context } from "@/hooks/Context";
import { canAccessModule } from "@/lib/permissions";

export default function SideBar({ children }) {
  const location = useLocation();
  const routes = HandleRoutes();
  const { userToken } = React.useContext(Context);
  const pathParts = location.pathname.split("/").filter(Boolean);
  let breadcrumbs = [];
  let currentPath = "";
  pathParts.forEach((part) => {
    currentPath += `/${part}`;
    const route = routes.find(
      (item) =>
        item.path === currentPath &&
        item.module &&
        canAccessModule(userToken, item.module),
    );
    if (route) {
      breadcrumbs.push({ name: route.name, path: route.path });
    }
  });

  return (
    <SidebarProvider>
      {/* <AppSidebar side="left" /> */}
      <SidebarInset>
        <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-card px-4 shadow-sm">
          <SidebarTrigger className="-ml-0" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                {location.pathname === "/" ? (
                  <BreadcrumbPage>الرئيسية</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink href="/">الرئيسية</BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.path}>
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem>
                    {idx === breadcrumbs.length - 1 ? (
                      <BreadcrumbPage>{crumb.name}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink href={crumb.path}>
                        {crumb.name}
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </React.Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="flex-1 overflow-auto">{children}</div>
      </SidebarInset>
      <AppSidebar side="right" />
    </SidebarProvider>
  );
}
