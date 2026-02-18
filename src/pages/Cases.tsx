import DashboardLayout from "@/components/DashboardLayout";
import CaseTable from "@/components/CaseTable";
import { motion } from "framer-motion";
import { Search } from "lucide-react";

const Cases = () => {
  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Cases</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage and track all case filings</p>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              placeholder="Search cases..."
              className="pl-10 pr-4 py-2 rounded-lg border border-border bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all w-64"
            />
          </div>
        </div>
        <CaseTable />
      </motion.div>
    </DashboardLayout>
  );
};

export default Cases;
