import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useCases } from "@/hooks/useCases";
import PriorityBadge from "./PriorityBadge";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";

const CaseTable = () => {
  const { cases, isLoading } = useCases();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="glass-card rounded-xl p-12 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const displayCases = cases.slice(0, 10);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="glass-card rounded-xl overflow-hidden"
    >
      <div className="p-6 border-b border-border">
        <h3 className="text-lg font-semibold text-foreground">Recent Cases</h3>
        <p className="text-sm text-muted-foreground">Overview of active and recent case filings</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-muted/50">
              <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Case ID</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Title</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Court</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Priority</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Phase</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Filing Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {displayCases.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">
                  No cases found. File a new case to get started.
                </td>
              </tr>
            ) : (
              displayCases.map((c, i) => (
                <motion.tr
                  key={c.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 + i * 0.05 }}
                  onClick={() => navigate(`/cases/${c.id}`)}
                  className="hover:bg-muted/30 transition-colors duration-200 cursor-pointer"
                >
                  <td className="px-6 py-4 text-sm font-mono font-medium text-saffron">{c.case_number}</td>
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{c.title}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{c.court}</td>
                  <td className="px-6 py-4">
                    <PriorityBadge priority={c.priority} delayFlagged={c.is_delay_flagged} />
                  </td>
                  <td className="px-6 py-4 text-sm text-foreground">{c.status}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{c.current_phase}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {format(new Date(c.filing_date), 'MMM dd, yyyy')}
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default CaseTable;
