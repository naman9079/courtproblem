import { Briefcase, AlertTriangle, Clock, Scale } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import StatCard from "@/components/StatCard";
import DashboardCharts from "@/components/DashboardCharts";
import CaseTable from "@/components/CaseTable";
import { motion } from "framer-motion";
import { useCaseStats } from "@/hooks/useCases";

const Index = () => {
  const { stats, isLoading } = useCaseStats();

  console.log('Index page - stats:', stats);
  console.log('Index page - isLoading:', isLoading);

  const displayStats = [
    { 
      title: "Total Cases", 
      value: isLoading ? "..." : (stats?.totalCases ?? 0).toString(), 
      icon: Briefcase, 
      trend: `${stats?.pendingCases ?? 0} pending` 
    },
    { 
      title: "High Priority", 
      value: isLoading ? "..." : (stats?.highPriorityCases ?? 0).toString(), 
      icon: AlertTriangle, 
      trend: "Urgent attention needed" 
    },
    { 
      title: "Delay Flagged", 
      value: isLoading ? "..." : (stats?.delayFlaggedCases ?? 0).toString(), 
      icon: Clock, 
      trend: ">180 days pending" 
    },
    { 
      title: "Avg. Case Age", 
      value: isLoading ? "..." : `${stats?.avgCaseAge ?? 0}d`, 
      icon: Scale, 
      trend: "Target: 120 days" 
    },
  ];

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="space-y-8"
      >
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Welcome back. Here's your judicial overview.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {displayStats.map((stat, i) => (
            <StatCard key={stat.title} {...stat} index={i} />
          ))}
        </div>

        {/* Charts */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Analytics Overview</h2>
          <DashboardCharts />
        </div>

        {/* Table */}
        <CaseTable />
      </motion.div>
    </DashboardLayout>
  );
};

export default Index;
