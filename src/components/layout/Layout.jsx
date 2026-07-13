import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import SideBar from "@/components/layout/SideBar";
import HandleRoutes from "@/app/router";
import PageSkeleton from "@/components/ui-states/PageSkeleton";

const NotFound = lazy(() => import("@/pages/NotFound/NotFound"));

function Layout() {
  const routes = HandleRoutes();

  return (
    <SideBar>
      <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8" dir="rtl">
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            {routes.map((route) => (
              <Route
                key={route.path}
                path={route.path}
                element={<route.component initialView={route.initialView} />}
              />
            ))}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
    </SideBar>
  );
}

export default Layout;
