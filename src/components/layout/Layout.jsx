import { lazy, useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import SideBar from "@/components/layout/SideBar";
import HandleRoutes from "@/app/router";
import PageSkeleton from "@/components/ui-states/PageSkeleton";
import { Context } from "@/hooks/Context";
import { canAccessModule } from "@/lib/permissions";

const NotFound = lazy(() => import("@/pages/NotFound/NotFound"));

function Layout() {
  const routes = HandleRoutes();
  const { userToken } = useContext(Context);

  return (
    <SideBar>
      <div className="p-4 sm:p-6 lg:p-8" dir="rtl">
        {/* <Suspense fallback={<PageSkeleton />}> */}
        <Routes>
          {routes.map((route) => (
            <Route
              key={route.path}
              path={route.path}
              element={
                route.module && canAccessModule(userToken, route.module)
                  ? <route.component initialView={route.initialView} />
                  : <Navigate to="/403" replace />
              }
            />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
        {/* </Suspense> */}
      </div>
    </SideBar>
  );
}

export default Layout;
