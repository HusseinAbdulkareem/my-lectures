import { lazy } from "react";
import Login from "@/pages/Login/Login";
import {
  LayoutDashboard,
  GraduationCap,
  Layers,
  BookOpen,
  Stethoscope,
  Video,
  ClipboardList,
  CreditCard,
  Bell,
  Settings,
} from "lucide-react";

import UsersIcon from "@/assets/icons/users.svg?react";
import BarChartIcon from "@/assets/icons/bar-chart.svg?react";

const DashboardPage = lazy(() => import("@/pages/Dashboard/Dashboard"));
const UsersPage = lazy(() => import("@/pages/UsersPage/UsersPage"));
const StudentsPage = lazy(() => import("@/pages/StudentsPage/StudentsPage"));
const StagesPage = lazy(() => import("@/pages/StagesPage/StagesPage"));
const SubjectsPage = lazy(() => import("@/pages/SubjectsPage/SubjectsPage"));
const DoctorsPage = lazy(() => import("@/pages/DoctorsPage/DoctorsPage"));
const LecturesPage = lazy(() => import("@/pages/LecturesPage/LecturesPage"));
const QuizzesPage = lazy(() => import("@/pages/QuizzesPage/QuizzesPage"));
const SubscriptionsPage = lazy(() => import("@/pages/SubscriptionsPage/SubscriptionsPage"));
const NotificationsPage = lazy(() => import("@/pages/NotificationsPage/NotificationsPage"));
const SettingsPage = lazy(() => import("@/pages/SettingsPage/SettingsPage"));
const AccessDenied = lazy(() => import("@/pages/AccessDenied/AccessDenied"));
const Maintenance = lazy(() => import("@/pages/Maintenance/Maintenance"));
const SessionExpired = lazy(() => import("@/pages/SessionExpired/SessionExpired"));

const HandleRoutes = () => {
  return [
    //  الصفحة الرئيسية
    {
      path: "/",
      component: DashboardPage,
      icon: LayoutDashboard,
      name: "الرئيسية",
    },

    {
      path: "/users",
      component: UsersPage,
      icon: UsersIcon,
      name: "المستخدمون",
    },

    { path: "/students", component: StudentsPage, icon: GraduationCap, name: "الطلاب" },
    { path: "/stages", component: StagesPage, icon: Layers, name: "المراحل الدراسية" },
    { path: "/subjects", component: SubjectsPage, icon: BookOpen, name: "المواد الدراسية" },
    { path: "/doctors", component: DoctorsPage, icon: Stethoscope, name: "المدرسون" },
    { path: "/lectures", component: LecturesPage, icon: Video, name: "المحاضرات" },
    { path: "/quizzes", component: QuizzesPage, icon: ClipboardList, name: "الاختبارات" },
    { path: "/subscriptions", component: SubscriptionsPage, icon: CreditCard, name: "الاشتراكات" },
    { path: "/notifications", component: NotificationsPage, icon: Bell, name: "الإشعارات" },

    //   Dropdown
    {
      path: "/reports",
      component: UsersPage,
      icon: BarChartIcon,
      name: "التقارير",
      items: [
        { title: "تقرير يومي", url: "/reports/daily" },
        { title: "تقرير شهري", url: "/reports/monthly" },
        { title: "تقرير سنوي", url: "/reports/yearly" },
      ],
    },

    { path: "/settings", component: SettingsPage, icon: Settings, name: "الإعدادات" },

    // مخفي من السايد بار
    { path: "/login", component: Login, icon: UsersIcon, name: "تسجيل الدخول", hidden: true },
    { path: "/403", component: AccessDenied, icon: UsersIcon, name: "غير مصرح", hidden: true },
    { path: "/maintenance", component: Maintenance, icon: UsersIcon, name: "الصيانة", hidden: true },
    { path: "/session-expired", component: SessionExpired, icon: UsersIcon, name: "انتهاء الجلسة", hidden: true },
  ];
};

export default HandleRoutes;
