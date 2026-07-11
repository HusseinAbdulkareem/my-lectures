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
  Upload,
  CircleHelp,
  History,
} from "lucide-react";

import UsersIcon from "@/assets/icons/users.svg?react";
import BarChartIcon from "@/assets/icons/bar-chart.svg?react";
import { DASHBOARD_ROLES } from "@/lib/permissions";

const DashboardPage = lazy(() => import("@/pages/Dashboard/Dashboard"));
const UsersPage = lazy(() => import("@/pages/UsersPage/UsersPage"));
const StudentsPage = lazy(() => import("@/pages/StudentsPage/StudentsPage"));
const StagesPage = lazy(() => import("@/pages/StagesPage/StagesPage"));
const SubjectsPage = lazy(() => import("@/pages/SubjectsPage/SubjectsPage"));
const DoctorsPage = lazy(() => import("@/pages/DoctorsPage/DoctorsPage"));
const LecturesPage = lazy(() => import("@/pages/LecturesPage/LecturesPage"));
const QuizzesPage = lazy(() => import("@/pages/QuizzesPage/QuizzesPage"));
const SubscriptionsPage = lazy(
  () => import("@/pages/SubscriptionsPage/SubscriptionsPage"),
);
const NotificationsPage = lazy(
  () => import("@/pages/NotificationsPage/NotificationsPage"),
);
const SettingsPage = lazy(() => import("@/pages/SettingsPage/SettingsPage"));
const AccessDenied = lazy(() => import("@/pages/AccessDenied/AccessDenied"));
const Maintenance = lazy(() => import("@/pages/Maintenance/Maintenance"));
const SessionExpired = lazy(
  () => import("@/pages/SessionExpired/SessionExpired"),
);

const HandleRoutes = () => {
  return [
    //  الصفحة الرئيسية
    {
      path: "/",
      component: DashboardPage,
      icon: LayoutDashboard,
      name: "الرئيسية",
      group: "الرئيسية",
      module: "dashboard",
    },

    // الشؤون الأكاديمية
    {
      path: "/stages",
      component: StagesPage,
      icon: Layers,
      name: "المراحل الدراسية",
      group: "الأكاديمية",
      module: "stages",
    },
    {
      path: "/subjects",
      component: SubjectsPage,
      icon: BookOpen,
      name: "المواد الدراسية",
      group: "الأكاديمية",
      module: "subjects",
    },
    {
      path: "/lectures",
      component: LecturesPage,
      icon: Video,
      name: "المحاضرات",
      group: "الأكاديمية",
      module: "lectures",
    },
    {
      path: "/uploads",
      component: LecturesPage,
      icon: Upload,
      name: "الملفات المرفوعة",
      group: "الأكاديمية",
      module: "uploads",
    },
    {
      path: "/quizzes",
      component: QuizzesPage,
      icon: ClipboardList,
      name: "الاختبارات",
      group: "الأكاديمية",
      module: "quizzes",
    },
    {
      path: "/questions",
      component: QuizzesPage,
      icon: CircleHelp,
      name: "الأسئلة",
      group: "الأكاديمية",
      module: "questions",
      sidebarRoles: [DASHBOARD_ROLES.DOCTOR],
      initialView: "quizzes",
    },
    {
      path: "/attempts",
      component: QuizzesPage,
      icon: History,
      name: "المحاولات",
      group: "الأكاديمية",
      module: "attempts",
      sidebarRoles: [DASHBOARD_ROLES.DOCTOR],
      initialView: "attempts",
    },

    // الأشخاص
    {
      path: "/students",
      component: StudentsPage,
      icon: GraduationCap,
      name: "الطلاب",
      group: "الأشخاص",
      module: "students",
    },
    {
      path: "/doctors",
      component: DoctorsPage,
      icon: Stethoscope,
      name: "المدرسون",
      group: "الأشخاص",
      module: "doctors",
    },
    {
      path: "/users",
      component: UsersPage,
      icon: UsersIcon,
      name: "المستخدمون",
      group: "الأشخاص",
      module: "users",
      sidebarRoles: [],
    },

    // الإدارة
    {
      path: "/subscriptions",
      component: SubscriptionsPage,
      icon: CreditCard,
      name: "الاشتراكات",
      group: "الإدارة",
      module: "subscriptions",
    },
    {
      path: "/notifications",
      component: NotificationsPage,
      icon: Bell,
      name: "الإشعارات",
      group: "الإدارة",
      module: "notifications",
    },

    // النظام
    {
      path: "/settings",
      component: SettingsPage,
      icon: Settings,
      name: "الإعدادات",
      group: "النظام",
      module: "settings",
    },

    // مخفي من السايد بار
    {
      path: "/login",
      component: Login,
      icon: UsersIcon,
      name: "تسجيل الدخول",
      hidden: true,
    },
    {
      path: "/403",
      component: AccessDenied,
      icon: UsersIcon,
      name: "غير مصرح",
      hidden: true,
    },
    {
      path: "/maintenance",
      component: Maintenance,
      icon: UsersIcon,
      name: "الصيانة",
      hidden: true,
    },
    {
      path: "/session-expired",
      component: SessionExpired,
      icon: UsersIcon,
      name: "انتهاء الجلسة",
      hidden: true,
    },
  ];
};

export default HandleRoutes;
