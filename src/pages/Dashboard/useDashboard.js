import { useQuery } from "@tanstack/react-query";
import {
  GraduationCap,
  Stethoscope,
  CreditCard,
  Video,
  ClipboardList,
  History,
  CheckCircle2,
  FileEdit,
  Upload,
  UserPlus,
  Plus,
  Bell,
  LogIn,
  RefreshCw,
  Layers,
  BookOpen,
  Settings as SettingsIcon,
} from "lucide-react";
import { useAxios } from "@/lib/axios";
import { usePermissions } from "@/hooks/usePermissions";
import { DASHBOARD_ROLES } from "@/lib/permissions";
import { AUDIENCE_TYPES } from "@/pages/NotificationsPage/schema";

const AUDIENCE_LABELS = Object.fromEntries(AUDIENCE_TYPES.map((item) => [item.value, item.label]));
const MONTH_LABELS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

const ADMIN_STATS = [
  {
    label: "إجمالي الطلاب",
    value: 482,
    delta: 8,
    direction: "up",
    icon: GraduationCap,
    trend: [40, 42, 45, 41, 47, 50, 48, 52, 55, 53, 58, 60],
  },
  {
    label: "المدرسون النشطون",
    value: 24,
    delta: 2,
    direction: "up",
    icon: Stethoscope,
    trend: [18, 19, 19, 20, 21, 20, 22, 22, 23, 23, 24, 24],
  },
  {
    label: "الاشتراكات النشطة",
    value: 356,
    delta: -3,
    direction: "down",
    icon: CreditCard,
    trend: [380, 378, 372, 370, 365, 368, 362, 360, 358, 359, 357, 356],
  },
  {
    label: "المحاضرات هذا الشهر",
    value: 128,
    delta: 15,
    direction: "up",
    icon: Video,
    trend: [80, 85, 90, 88, 95, 100, 98, 105, 110, 115, 120, 128],
  },
];

const ADMIN_WEEKLY_ACTIVITY = [
  { label: "السبت", value: 32 },
  { label: "الأحد", value: 45 },
  { label: "الاثنين", value: 38 },
  { label: "الثلاثاء", value: 52 },
  { label: "الأربعاء", value: 47 },
  { label: "الخميس", value: 60 },
  { label: "الجمعة", value: 41 },
];

const ADMIN_SUBSCRIPTIONS_TREND = [
  { label: "فبراير", value: 298 },
  { label: "مارس", value: 312 },
  { label: "أبريل", value: 305 },
  { label: "مايو", value: 330 },
  { label: "يونيو", value: 342 },
  { label: "يوليو", value: 356 },
];

const ADMIN_RECENT_STUDENTS = [
  { id: 1, name: "يوسف عبد الله", stage: "المرحلة الأولى", status: "نشط" },
  { id: 2, name: "نور حسين", stage: "المرحلة الثانية", status: "نشط" },
  { id: 3, name: "زيد كمال", stage: "المرحلة الثالثة", status: "موقوف" },
  { id: 4, name: "ريم صالح", stage: "المرحلة الأولى", status: "نشط" },
];

const ADMIN_RECENT_SUBSCRIPTIONS = [
  { id: 1, studentName: "يوسف عبد الله", plan: "مميزة", endDate: "2026-07-01", status: "نشط" },
  { id: 2, studentName: "نور حسين", plan: "أساسية", endDate: "2026-06-01", status: "منتهي" },
  { id: 3, studentName: "زيد كمال", plan: "احترافية", endDate: "2026-08-15", status: "نشط" },
  { id: 4, studentName: "ريم صالح", plan: "أساسية", endDate: "2026-09-01", status: "ملغى" },
];

const ADMIN_LATEST_NOTIFICATIONS = [
  { id: 1, title: "بدء التسجيل للفصل الجديد", audience: "جميع المستخدمين", date: "2026-06-01", status: "مرسل" },
  { id: 2, title: "موعد اختبار الرياضيات", audience: "الطلاب", date: "2026-06-15", status: "مرسل" },
  { id: 3, title: "اجتماع هيئة التدريس", audience: "المدرسون", date: "2026-07-01", status: "مجدول" },
];

const ADMIN_RECENT_ACTIVITY = [
  { id: 1, message: "قامت سارة محمد بتسجيل الدخول", time: "منذ 5 دقائق", icon: LogIn },
  { id: 2, message: "تمت إضافة محاضرة جديدة: مقدمة في التفاضل", time: "منذ ساعة", icon: Video },
  { id: 3, message: "تم تجديد اشتراك ريم صالح", time: "منذ 3 ساعات", icon: RefreshCw },
  { id: 4, message: "تم إرسال إشعار: بدء التسجيل للفصل الجديد", time: "منذ يوم", icon: Bell },
  { id: 5, message: "انضم طالب جديد: يوسف عبد الله", time: "منذ يومين", icon: UserPlus },
];

const ADMIN_QUICK_ACTIONS = [
  { label: "إضافة طالب", to: "/students", icon: UserPlus },
  { label: "إضافة مدرس", to: "/doctors", icon: Stethoscope },
  { label: "إضافة مرحلة", to: "/stages", icon: Layers },
  { label: "إضافة مادة", to: "/subjects", icon: BookOpen },
  { label: "إضافة محاضرة", to: "/lectures", icon: Plus },
  { label: "إدارة الاشتراكات", to: "/subscriptions", icon: CreditCard },
  { label: "الإعدادات", to: "/settings", icon: SettingsIcon },
];

function buildAdminDashboard() {
  return {
    role: DASHBOARD_ROLES.ADMIN,
    isLoading: false,
    stats: ADMIN_STATS,
    charts: {
      primary: { component: "weekly", data: ADMIN_WEEKLY_ACTIVITY },
      secondary: { component: "trend", data: ADMIN_SUBSCRIPTIONS_TREND },
    },
    recentStudents: ADMIN_RECENT_STUDENTS,
    recentSubscriptions: ADMIN_RECENT_SUBSCRIPTIONS,
    latestNotifications: ADMIN_LATEST_NOTIFICATIONS,
    recentActivity: ADMIN_RECENT_ACTIVITY,
    quickActions: ADMIN_QUICK_ACTIONS,
  };
}

const DOCTOR_QUICK_ACTIONS = [
  { label: "إضافة محاضرة", to: "/lectures", icon: Plus },
  { label: "رفع ملفات", to: "/uploads", icon: Upload },
  { label: "إنشاء اختبار", to: "/quizzes", icon: ClipboardList },
  { label: "إرسال إشعار", to: "/notifications", icon: Bell },
];

// المحاضرات تُجلب بحد أقصى 100 عنصر لبناء الإحصاءات والرسوم البيانية من بيانات حقيقية،
// لذا قد تكون هذه الأرقام تقريبية لدكتور لديه أكثر من 100 محاضرة (عدا "إجمالي المحاضرات" الذي يُؤخذ من meta).
function useDoctorDashboardQueries(enabled) {
  const api = useAxios();

  const lecturesQuery = useQuery({
    queryKey: ["dashboard", "doctor", "lectures"],
    queryFn: async () => {
      const { data } = await api.get("/lectures", { params: { limit: 100, sort: "-createdAt" } });
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل المحاضرات");
      return { data: data.data, meta: data.meta };
    },
    enabled,
  });

  const quizzesQuery = useQuery({
    queryKey: ["dashboard", "doctor", "quizzes"],
    queryFn: async () => {
      const { data } = await api.get("/quizzes", { params: { limit: 4, sort: "-createdAt" } });
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل الاختبارات");
      return { data: data.data, meta: data.meta };
    },
    enabled,
  });

  const attemptsQuery = useQuery({
    queryKey: ["dashboard", "doctor", "attempts"],
    queryFn: async () => {
      const { data } = await api.get("/attempts", { params: { limit: 4, sort: "-startedAt" } });
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل المحاولات");
      return { data: data.data, meta: data.meta };
    },
    enabled,
  });

  const passedAttemptsQuery = useQuery({
    queryKey: ["dashboard", "doctor", "attempts", "passed"],
    queryFn: async () => {
      const { data } = await api.get("/attempts", { params: { limit: 1, passed: true } });
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل نتائج المحاولات");
      return data.meta;
    },
    enabled,
  });

  const notificationsQuery = useQuery({
    queryKey: ["dashboard", "doctor", "notifications"],
    queryFn: async () => {
      const { data } = await api.get("/notifications", { params: { limit: 4, sort: "-createdAt" } });
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل الإشعارات");
      return { data: data.data, meta: data.meta };
    },
    enabled,
  });

  return { lecturesQuery, quizzesQuery, attemptsQuery, passedAttemptsQuery, notificationsQuery };
}

function countLectureFiles(lecture) {
  return (
    (lecture.thumbnail ? 1 : 0) +
    (lecture.video ? 1 : 0) +
    (lecture.pdf ? 1 : 0) +
    (lecture.attachments?.length || 0)
  );
}

function buildLecturesOverTime(lectures) {
  const now = new Date();
  const buckets = Array.from({ length: 6 }).map((_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    return { key: `${date.getFullYear()}-${date.getMonth()}`, label: MONTH_LABELS[date.getMonth()], value: 0 };
  });

  lectures.forEach((lecture) => {
    if (!lecture.createdAt) return;
    const date = new Date(lecture.createdAt);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const bucket = buckets.find((b) => b.key === key);
    if (bucket) bucket.value += 1;
  });

  return buckets.map(({ label, value }) => ({ label, value }));
}

function buildDoctorDashboard({ lecturesQuery, quizzesQuery, attemptsQuery, passedAttemptsQuery, notificationsQuery }) {
  const isLoading =
    lecturesQuery.isLoading ||
    quizzesQuery.isLoading ||
    attemptsQuery.isLoading ||
    passedAttemptsQuery.isLoading ||
    notificationsQuery.isLoading;

  const lectures = lecturesQuery.data?.data ?? [];
  const totalLectures = lecturesQuery.data?.meta?.totalResults ?? 0;
  const totalQuizzes = quizzesQuery.data?.meta?.totalResults ?? 0;
  const totalAttempts = attemptsQuery.data?.meta?.totalResults ?? 0;
  const passedAttempts = passedAttemptsQuery.data?.totalResults ?? 0;
  const failedAttempts = Math.max(totalAttempts - passedAttempts, 0);

  const publishedLectures = lectures.filter((lecture) => lecture.isPublished).length;
  const draftLectures = lectures.filter((lecture) => !lecture.isPublished).length;
  const uploadedFiles = lectures.reduce((sum, lecture) => sum + countLectureFiles(lecture), 0);

  const stats = [
    { label: "محاضراتي", value: totalLectures, icon: Video },
    { label: "اختباراتي", value: totalQuizzes, icon: ClipboardList },
    { label: "الملفات المرفوعة", value: uploadedFiles, icon: Upload },
    { label: "محاولات الطلاب", value: totalAttempts, icon: History },
    { label: "محاضرات منشورة", value: publishedLectures, icon: CheckCircle2 },
    { label: "محاضرات مسودة", value: draftLectures, icon: FileEdit },
  ];

  const recentLectures = lectures.slice(0, 4).map((lecture) => ({
    id: lecture._id,
    title: lecture.title?.ar,
    subject: lecture.subject?.name?.ar || lecture.stage?.name?.ar || "-",
    status: lecture.isPublished ? "منشور" : "مسودة",
  }));

  const recentQuizzes = (quizzesQuery.data?.data ?? []).map((quiz) => ({
    id: quiz._id,
    title: quiz.title?.ar,
    lecture: quiz.lecture?.title?.ar || quiz.subject?.name?.ar || "-",
    status: quiz.isPublished ? "منشور" : "مسودة",
  }));

  const recentAttempts = (attemptsQuery.data?.data ?? []).map((attempt) => ({
    id: attempt._id,
    studentName: attempt.student?.name?.ar || attempt.student?.user?.name || "-",
    quizTitle: attempt.quiz?.title?.ar || "-",
    percentage: Number(attempt.percentage || 0).toFixed(0),
    status: attempt.passed ? "ناجح" : "راسب",
  }));

  const recentNotifications = (notificationsQuery.data?.data ?? []).map((notification) => ({
    id: notification._id,
    title: notification.title?.ar,
    audience: AUDIENCE_LABELS[notification.targetAudience?.type] || "-",
    date: notification.createdAt ? new Date(notification.createdAt).toLocaleDateString("ar-EG") : "-",
    status: notification.isPublished ? "منشور" : "مسودة",
  }));

  return {
    role: DASHBOARD_ROLES.DOCTOR,
    isLoading,
    stats,
    charts: {
      primary: { component: "trend", data: buildLecturesOverTime(lectures), title: "المحاضرات عبر الوقت", description: "عدد المحاضرات المضافة خلال آخر ٦ أشهر" },
      secondary: {
        component: "weekly",
        data: [
          { label: "ناجح", value: passedAttempts },
          { label: "راسب", value: failedAttempts },
        ],
        title: "نتائج محاولات الطلاب",
        description: "توزيع نتائج آخر محاولات الطلاب على اختباراتي",
      },
    },
    recentLectures,
    recentQuizzes,
    recentAttempts,
    latestNotifications: recentNotifications,
    quickActions: DOCTOR_QUICK_ACTIONS,
  };
}

function buildEmptyDashboard() {
  return {
    role: null,
    isLoading: false,
    stats: [],
    charts: null,
    quickActions: [],
  };
}

export function useDashboard() {
  const { role } = usePermissions();
  const isAdmin = role === DASHBOARD_ROLES.ADMIN;
  const isDoctor = role === DASHBOARD_ROLES.DOCTOR;

  const doctorQueries = useDoctorDashboardQueries(isDoctor);

  if (isAdmin) return buildAdminDashboard();
  if (isDoctor) return buildDoctorDashboard(doctorQueries);
  return buildEmptyDashboard();
}
