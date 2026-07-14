import { lazy, useContext } from "react";
import Login from "@/pages/Login/Login";
import {
  LayoutDashboard,
  GraduationCap,
  Layers,
  BookOpen,
  UserCog,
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
import { Context } from "@/hooks/Context";
import { DASHBOARD_ROLES } from "@/lib/permissions";

const DashboardPage = lazy(() => import("@/pages/Dashboard/Dashboard"));
const UsersPage = lazy(() => import("@/pages/UsersPage/UsersPage"));
const StudentsPage = lazy(() => import("@/pages/StudentsPage/StudentsPage"));
const MyStudentsPage = lazy(
  () => import("@/pages/MyStudentsPage/MyStudentsPage"),
);
const StagesPage = lazy(() => import("@/pages/StagesPage/StagesPage"));
const SubjectsPage = lazy(() => import("@/pages/SubjectsPage/SubjectsPage"));
const AdministrativeAccountsPage = lazy(
  () => import("@/pages/AdministrativeAccountsPage/AdministrativeAccountsPage"),
);
const LecturesPage = lazy(() => import("@/pages/LecturesPage/LecturesPage"));
const LectureDetailsPage = lazy(
  () => import("@/pages/LecturesPage/LectureDetailsPage"),
);
const UploadsPage = lazy(() => import("@/pages/UploadsPage/UploadsPage"));
const QuestionsPage = lazy(() => import("@/pages/QuestionsPage/QuestionsPage"));
const AttemptsPage = lazy(() => import("@/pages/AttemptsPage/AttemptsPage"));
const AttemptDetailsPage = lazy(
  () => import("@/pages/AttemptsPage/AttemptDetailsPage"),
);
const QuizzesPage = lazy(() => import("@/pages/QuizzesPage/QuizzesPage"));
const QuizQuestionsPage = lazy(
  () => import("@/pages/QuizzesPage/QuizQuestionsPage"),
);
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

// مسارات مشتركة بين كل الأدوار (غير ظاهرة بالسايد بار)
const HIDDEN_ROUTES = [
  {
    path: "/lectures/:id",
    component: LectureDetailsPage,
    icon: Video,
    name: "تفاصيل المحاضرة",
    hidden: true,
  },
  {
    path: "/quizzes/:id/questions",
    component: QuizQuestionsPage,
    icon: CircleHelp,
    name: "أسئلة الاختبار",
    hidden: true,
  },
  {
    path: "/attempts/:id",
    component: AttemptDetailsPage,
    icon: History,
    name: "تفاصيل المحاولة",
    hidden: true,
  },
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

const HandleRoutes = () => {
  const { userToken } = useContext(Context);
  const role = userToken?.role?.name;

  // الإدمن
  if (role === DASHBOARD_ROLES.ADMIN) {
    return [
      {
        path: "/",
        component: DashboardPage,
        icon: LayoutDashboard,
        name: "الرئيسية",
        group: "الرئيسية",
      },

      // الشؤون الأكاديمية
      {
        path: "/stages",
        component: StagesPage,
        icon: Layers,
        name: "المراحل الدراسية",
        group: "الأكاديمية",
      },
      {
        path: "/subjects",
        component: SubjectsPage,
        icon: BookOpen,
        name: "المواد الدراسية",
        group: "الأكاديمية",
      },
      {
        path: "/lectures",
        component: LecturesPage,
        icon: Video,
        name: "المحاضرات",
        group: "الأكاديمية",
      },
      {
        path: "/uploads",
        component: UploadsPage,
        icon: Upload,
        name: "الملفات المرفوعة",
        group: "الأكاديمية",
      },
      {
        path: "/quizzes",
        component: QuizzesPage,
        icon: ClipboardList,
        name: "الاختبارات",
        group: "الأكاديمية",
      },
      {
        path: "/questions",
        component: QuestionsPage,
        icon: CircleHelp,
        name: "الأسئلة",
        group: "الأكاديمية",
        initialView: "quizzes",
        hidden: true,
      },
      {
        path: "/attempts",
        component: AttemptsPage,
        icon: History,
        name: "المحاولات",
        group: "الأكاديمية",
        initialView: "attempts",
        hidden: true,
      },

      // الأشخاص
      {
        path: "/students",
        component: StudentsPage,
        icon: GraduationCap,
        name: "الطلاب",
        group: "الأشخاص",
      },
      {
        path: "/administrative-accounts",
        component: AdministrativeAccountsPage,
        icon: UserCog,
        name: "الحسابات الإدارية",
        group: "الأشخاص",
      },
      {
        path: "/users",
        component: UsersPage,
        icon: UsersIcon,
        name: "المستخدمون",
        group: "الأشخاص",
        hidden: true,
      },

      // الإدارة
      {
        path: "/subscriptions",
        component: SubscriptionsPage,
        icon: CreditCard,
        name: "الاشتراكات",
        group: "الإدارة",
      },
      {
        path: "/notifications",
        component: NotificationsPage,
        icon: Bell,
        name: "الإشعارات",
        group: "الإدارة",
      },

      // النظام
      {
        path: "/settings",
        component: SettingsPage,
        icon: Settings,
        name: "الإعدادات",
        group: "النظام",
      },

      ...HIDDEN_ROUTES,
    ];
  }

  // الدكتور
  if (role === DASHBOARD_ROLES.DOCTOR) {
    return [
      {
        path: "/",
        component: DashboardPage,
        icon: LayoutDashboard,
        name: "الرئيسية",
        group: "الرئيسية",
      },
      {
        path: "/lectures",
        component: LecturesPage,
        icon: Video,
        name: "المحاضرات",
        group: "الأكاديمية",
      },
      {
        path: "/uploads",
        component: UploadsPage,
        icon: Upload,
        name: "الملفات المرفوعة",
        group: "الأكاديمية",
      },
      {
        path: "/quizzes",
        component: QuizzesPage,
        icon: ClipboardList,
        name: "الاختبارات",
        group: "الأكاديمية",
      },
      {
        path: "/questions",
        component: QuestionsPage,
        icon: CircleHelp,
        name: "الأسئلة",
        group: "الأكاديمية",
        initialView: "quizzes",
      },
      {
        path: "/attempts",
        component: AttemptsPage,
        icon: History,
        name: "المحاولات",
        group: "الأكاديمية",
        initialView: "attempts",
      },
      {
        path: "/my-students",
        component: MyStudentsPage,
        icon: GraduationCap,
        name: "طلابي",
        group: "الأشخاص",
      },
      {
        path: "/notifications",
        component: NotificationsPage,
        icon: Bell,
        name: "الإشعارات",
        group: "الإدارة",
      },

      {
        path: "/settings",
        component: SettingsPage,
        icon: Settings,
        name: "الإعدادات",
        group: "النظام",
      },

      ...HIDDEN_ROUTES,
    ];
  }

  return [];
};

export default HandleRoutes;
