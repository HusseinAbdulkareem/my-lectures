import PageHeader from "@/components/PageHeader";
import { useDashboard } from "./useDashboard";
import StatCard from "@/features/dashboard/components/StatCard";
import WeeklyActivityChart from "@/features/dashboard/components/WeeklyActivityChart";
import SubscriptionsTrendChart from "@/features/dashboard/components/SubscriptionsTrendChart";
import RecentStudentsWidget from "@/features/dashboard/components/RecentStudentsWidget";
import RecentSubscriptionsWidget from "@/features/dashboard/components/RecentSubscriptionsWidget";
import LatestNotificationsWidget from "@/features/dashboard/components/LatestNotificationsWidget";
import QuickActions from "@/features/dashboard/components/QuickActions";
import RecentActivityWidget from "@/features/dashboard/components/RecentActivityWidget";
import DashboardSkeleton from "@/features/dashboard/components/DashboardSkeleton";

export default function Dashboard() {
  const {
    isLoading,
    stats,
    weeklyActivity,
    subscriptionsTrend,
    recentStudents,
    recentSubscriptions,
    latestNotifications,
    quickActions,
    recentActivity,
  } = useDashboard();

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

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <WeeklyActivityChart data={weeklyActivity} />
        <SubscriptionsTrendChart data={subscriptionsTrend} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <RecentStudentsWidget students={recentStudents} />
        <RecentSubscriptionsWidget subscriptions={recentSubscriptions} />
        <LatestNotificationsWidget notifications={latestNotifications} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <QuickActions actions={quickActions} />
        <div className="lg:col-span-2">
          <RecentActivityWidget activities={recentActivity} />
        </div>
      </div>
    </div>
  );
}
