import PageHeader from "@/components/PageHeader";
import { useDashboard } from "./useDashboard";
import { DASHBOARD_ROLES } from "@/lib/permissions";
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

const CHART_COMPONENTS = {
  weekly: WeeklyActivityChart,
  trend: SubscriptionsTrendChart,
};

function DashboardChart({ chart }) {
  const Component = CHART_COMPONENTS[chart.component];
  return <Component data={chart.data} title={chart.title} description={chart.description} />;
}

export default function Dashboard() {
  const dashboard = useDashboard();
  const { isLoading, stats, charts, quickActions, role } = dashboard;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <PageHeader title="الرئيسية" />
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader title="الرئيسية" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {charts && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <DashboardChart chart={charts.primary} />
          <DashboardChart chart={charts.secondary} />
        </div>
      )}

      {role === DASHBOARD_ROLES.ADMIN && (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <RecentStudentsWidget students={dashboard.recentStudents} />
            <RecentSubscriptionsWidget subscriptions={dashboard.recentSubscriptions} />
            <LatestNotificationsWidget notifications={dashboard.latestNotifications} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <QuickActions actions={quickActions} />
            <div className="lg:col-span-2">
              <RecentActivityWidget activities={dashboard.recentActivity} />
            </div>
          </div>
        </>
      )}

      {role === DASHBOARD_ROLES.DOCTOR && (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <RecentLecturesWidget lectures={dashboard.recentLectures} />
            <RecentQuizzesWidget quizzes={dashboard.recentQuizzes} />
            <LatestNotificationsWidget notifications={dashboard.latestNotifications} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <QuickActions actions={quickActions} />
            <div className="lg:col-span-2">
              <LatestAttemptsWidget attempts={dashboard.recentAttempts} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
