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
} from "lucide-react";
import { useContext } from "react";
import { useDashboard } from "./useDashboard";
import { Context } from "@/hooks/Context";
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
import DashboardSkeleton from "@/features/dashboard/components/DashboardSkeleton";
import DashboardSection from "@/features/dashboard/components/DashboardSection";
import Error from "@/components/ui-states/Error";

// Presentation-only lookups: the backend sends a `key`, never a component
// (icons/JSX can't travel over JSON). Nothing here counts, filters, or
// aggregates — nothing that would violate the DTO being the single source
// of truth for dashboard data.
const CHART_COMPONENTS = {
  weekly: WeeklyActivityChart,
  trend: SubscriptionsTrendChart,
};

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

const AUDIENCE_LABELS = Object.fromEntries(
  AUDIENCE_TYPES.map((item) => [item.value, item.label]),
);

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("ar-EG") : "-";

function DashboardChart({ chart }) {
  if (!chart) return null;
  const Component = CHART_COMPONENTS[chart.component] || WeeklyActivityChart;
  return (
    <Component
      data={chart.data}
      title={chart.title}
      description={chart.description}
    />
  );
}

export default function Dashboard() {
  const { userToken } = useContext(Context);
  const { isLoading, isError, error, refetch, role, stats, charts, widgets } =
    useDashboard();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError) return <Error message={error?.message} onRetry={refetch} />;

  const renderedStats = stats.map((stat) => ({
    ...stat,
    icon: STAT_ICONS[stat.key],
  }));
  return (
    <div className="space-y-8">
      <DashboardSection
        title="نظرة عامة"
        description={
          role === DASHBOARD_ROLES.ADMIN
            ? "ملخص مباشر لأهم مؤشرات المنصة."
            : "ملخص مباشر لأداء محتواك الأكاديمي."
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {renderedStats.map((stat) => (
            <StatCard
              key={stat.key}
              label={stat.label}
              value={stat.value}
              icon={stat.icon}
            />
          ))}
        </div>
      </DashboardSection>

      {charts && (charts.primary || charts.secondary) && (
        <DashboardSection
          title="التحليلات"
          description="قراءة سريعة لحركة البيانات خلال الفترة الأخيرة."
        >
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <DashboardChart chart={charts.primary} />
            <DashboardChart chart={charts.secondary} />
          </div>
        </DashboardSection>
      )}

      {role === DASHBOARD_ROLES.ADMIN && (
        <>
          <DashboardSection
            title="آخر التحديثات"
            description="أحدث الطلاب والاشتراكات والإشعارات على مستوى النظام."
          >
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <RecentStudentsWidget students={widgets.recentStudents ?? []} />
              <RecentSubscriptionsWidget
                subscriptions={(widgets.recentSubscriptions ?? []).map((s) => ({
                  ...s,
                  endDate: formatDate(s.endDate),
                }))}
              />
              <LatestNotificationsWidget
                notifications={(widgets.latestNotifications ?? []).map((n) => ({
                  ...n,
                  audience: AUDIENCE_LABELS[n.audience] || n.audience || "-",
                  date: formatDate(n.date),
                }))}
              />
            </div>
          </DashboardSection>
        </>
      )}

      {role === DASHBOARD_ROLES.DOCTOR && (
        <DashboardSection
          title="آخر التحديثات"
          description="آخر نشاط مرتبط بمحاضراتك واختباراتك."
        >
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <RecentLecturesWidget lectures={widgets.recentLectures ?? []} />
            <RecentQuizzesWidget quizzes={widgets.recentQuizzes ?? []} />
            <LatestAttemptsWidget attempts={widgets.recentAttempts ?? []} />
          </div>
        </DashboardSection>
      )}
    </div>
  );
}
