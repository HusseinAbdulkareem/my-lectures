import {
  GraduationCap,
  Stethoscope,
  CreditCard,
  Video,
  ClipboardList,
  Bell,
  Upload,
  History,
  CheckCircle2,
  FileEdit,
  UserPlus,
  Plus,
  Layers,
  BookOpen,
  Settings as SettingsIcon,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useDashboard } from "./useDashboard";
import { DASHBOARD_ROLES } from "@/lib/permissions";
import { AUDIENCE_TYPES } from "@/pages/NotificationsPage/schema";
import StatCard from "@/features/dashboard/components/StatCard";
import WeeklyActivityChart from "@/features/dashboard/components/WeeklyActivityChart";
import SubscriptionsTrendChart from "@/features/dashboard/components/SubscriptionsTrendChart";
import RecentStudentsWidget from "@/features/dashboard/components/RecentStudentsWidget";
import RecentSubscriptionsWidget from "@/features/dashboard/components/RecentSubscriptionsWidget";
import LatestNotificationsWidget from "@/features/dashboard/components/LatestNotificationsWidget";
import RecentLecturesWidget from "@/features/dashboard/components/RecentLecturesWidget";
import RecentQuizzesWidget from "@/features/dashboard/components/RecentQuizzesWidget";
import LatestAttemptsWidget from "@/features/dashboard/components/LatestAttemptsWidget";
import QuickActions from "@/features/dashboard/components/QuickActions";
import RecentActivityWidget from "@/features/dashboard/components/RecentActivityWidget";
import DashboardSkeleton from "@/features/dashboard/components/DashboardSkeleton";

// Presentation-only lookups: the backend sends a `key`, never a component
// (icons/JSX can't travel over JSON). Nothing here counts, filters, or
// aggregates — nothing that would violate the DTO being the single source
// of truth for dashboard data.
const CHART_COMPONENTS = { weekly: WeeklyActivityChart, trend: SubscriptionsTrendChart };

const STAT_ICONS = {
  students: GraduationCap,
  doctors: Stethoscope,
  subscriptions: CreditCard,
  lectures: Video,
  quizzes: ClipboardList,
  notifications: Bell,
  uploads: Upload,
  attempts: History,
  published: CheckCircle2,
  draft: FileEdit,
};

const ACTIVITY_ICONS = {
  student: UserPlus,
  doctor: Stethoscope,
  lecture: Video,
  quiz: ClipboardList,
  notification: Bell,
  upload: Upload,
  subscription: CreditCard,
};

const QUICK_ACTION_ICONS = {
  addStudent: UserPlus,
  addDoctor: Stethoscope,
  addStage: Layers,
  addSubject: BookOpen,
  addLecture: Plus,
  manageSubscriptions: CreditCard,
  settings: SettingsIcon,
  uploadFiles: Upload,
  createQuiz: ClipboardList,
  sendNotification: Bell,
};

const AUDIENCE_LABELS = Object.fromEntries(AUDIENCE_TYPES.map((item) => [item.value, item.label]));

const formatDate = (value) => (value ? new Date(value).toLocaleDateString("ar-EG") : "-");
const formatDateTime = (value) => (value ? new Date(value).toLocaleString("ar-EG") : "-");

function DashboardChart({ chart }) {
  if (!chart) return null;
  const Component = CHART_COMPONENTS[chart.component] || WeeklyActivityChart;
  return <Component data={chart.data} title={chart.title} description={chart.description} />;
}

export default function Dashboard() {
  const { isLoading, role, stats, charts, widgets, quickActions, recentActivity } = useDashboard();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <PageHeader title="الرئيسية" />
        <DashboardSkeleton />
      </div>
    );
  }

  const renderedStats = stats.map((stat) => ({ ...stat, icon: STAT_ICONS[stat.key] }));
  const renderedActions = quickActions.map((action) => ({ ...action, icon: QUICK_ACTION_ICONS[action.key] }));
  const renderedActivity = recentActivity.map((item) => ({
    id: item.id,
    message: item.message,
    time: formatDateTime(item.date),
    icon: ACTIVITY_ICONS[item.typeKey] || Bell,
  }));

  return (
    <div className="space-y-4">
      <PageHeader title="الرئيسية" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {renderedStats.map((stat) => (
          <StatCard key={stat.key} label={stat.label} value={stat.value} icon={stat.icon} />
        ))}
      </div>

      {charts && (charts.primary || charts.secondary) && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <DashboardChart chart={charts.primary} />
          <DashboardChart chart={charts.secondary} />
        </div>
      )}

      {role === DASHBOARD_ROLES.ADMIN && (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <RecentStudentsWidget students={widgets.recentStudents ?? []} />
            <RecentSubscriptionsWidget
              subscriptions={(widgets.recentSubscriptions ?? []).map((s) => ({ ...s, endDate: formatDate(s.endDate) }))}
            />
            <LatestNotificationsWidget
              notifications={(widgets.latestNotifications ?? []).map((n) => ({
                ...n,
                audience: AUDIENCE_LABELS[n.audience] || n.audience || "-",
                date: formatDate(n.date),
              }))}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <QuickActions actions={renderedActions} />
            <div className="lg:col-span-2">
              <RecentActivityWidget activities={renderedActivity} />
            </div>
          </div>
        </>
      )}

      {role === DASHBOARD_ROLES.DOCTOR && (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <RecentLecturesWidget lectures={widgets.recentLectures ?? []} />
            <RecentQuizzesWidget quizzes={widgets.recentQuizzes ?? []} />
            <LatestAttemptsWidget attempts={widgets.recentAttempts ?? []} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <QuickActions actions={renderedActions} />
            <div className="lg:col-span-2">
              <RecentActivityWidget activities={renderedActivity} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
