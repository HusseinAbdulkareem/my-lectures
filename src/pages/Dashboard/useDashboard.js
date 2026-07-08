import { useEffect, useState } from "react";
import {
  GraduationCap,
  Stethoscope,
  CreditCard,
  Video,
  UserPlus,
  Plus,
  Bell,
  LogIn,
  RefreshCw,
} from "lucide-react";

const STATS = [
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

const WEEKLY_ACTIVITY = [
  { label: "السبت", value: 32 },
  { label: "الأحد", value: 45 },
  { label: "الاثنين", value: 38 },
  { label: "الثلاثاء", value: 52 },
  { label: "الأربعاء", value: 47 },
  { label: "الخميس", value: 60 },
  { label: "الجمعة", value: 41 },
];

const SUBSCRIPTIONS_TREND = [
  { label: "فبراير", value: 298 },
  { label: "مارس", value: 312 },
  { label: "أبريل", value: 305 },
  { label: "مايو", value: 330 },
  { label: "يونيو", value: 342 },
  { label: "يوليو", value: 356 },
];

const RECENT_STUDENTS = [
  { id: 1, name: "يوسف عبد الله", stage: "المرحلة الأولى", status: "نشط" },
  { id: 2, name: "نور حسين", stage: "المرحلة الثانية", status: "نشط" },
  { id: 3, name: "زيد كمال", stage: "المرحلة الثالثة", status: "موقوف" },
  { id: 4, name: "ريم صالح", stage: "المرحلة الأولى", status: "نشط" },
];

const RECENT_SUBSCRIPTIONS = [
  { id: 1, studentName: "يوسف عبد الله", plan: "مميزة", endDate: "2026-07-01", status: "نشط" },
  { id: 2, studentName: "نور حسين", plan: "أساسية", endDate: "2026-06-01", status: "منتهي" },
  { id: 3, studentName: "زيد كمال", plan: "احترافية", endDate: "2026-08-15", status: "نشط" },
  { id: 4, studentName: "ريم صالح", plan: "أساسية", endDate: "2026-09-01", status: "ملغى" },
];

const LATEST_NOTIFICATIONS = [
  { id: 1, title: "بدء التسجيل للفصل الجديد", audience: "جميع المستخدمين", date: "2026-06-01", status: "مرسل" },
  { id: 2, title: "موعد اختبار الرياضيات", audience: "الطلاب", date: "2026-06-15", status: "مرسل" },
  { id: 3, title: "اجتماع هيئة التدريس", audience: "المدرسون", date: "2026-07-01", status: "مجدول" },
];

const QUICK_ACTIONS = [
  { label: "إضافة طالب", to: "/students", icon: UserPlus },
  { label: "إضافة محاضرة", to: "/lectures", icon: Plus },
  { label: "إرسال إشعار", to: "/notifications", icon: Bell },
  { label: "إدارة الاشتراكات", to: "/subscriptions", icon: CreditCard },
];

const RECENT_ACTIVITY = [
  { id: 1, message: "قامت سارة محمد بتسجيل الدخول", time: "منذ 5 دقائق", icon: LogIn },
  { id: 2, message: "تمت إضافة محاضرة جديدة: مقدمة في التفاضل", time: "منذ ساعة", icon: Video },
  { id: 3, message: "تم تجديد اشتراك ريم صالح", time: "منذ 3 ساعات", icon: RefreshCw },
  { id: 4, message: "تم إرسال إشعار: بدء التسجيل للفصل الجديد", time: "منذ يوم", icon: Bell },
  { id: 5, message: "انضم طالب جديد: يوسف عبد الله", time: "منذ يومين", icon: UserPlus },
];

export function useDashboard() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  return {
    isLoading,
    stats: STATS,
    weeklyActivity: WEEKLY_ACTIVITY,
    subscriptionsTrend: SUBSCRIPTIONS_TREND,
    recentStudents: RECENT_STUDENTS,
    recentSubscriptions: RECENT_SUBSCRIPTIONS,
    latestNotifications: LATEST_NOTIFICATIONS,
    quickActions: QUICK_ACTIONS,
    recentActivity: RECENT_ACTIVITY,
  };
}
