import { AlertTriangle } from "lucide-react";

interface PriorityBadgeProps {
  priority: "High" | "Medium" | "Low" | "Urgent";
  delayFlagged?: boolean;
}

const PriorityBadge = ({ priority, delayFlagged }: PriorityBadgeProps) => {
  const classes = {
    Urgent: "priority-urgent bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 border-red-300 dark:border-red-700",
    High: "priority-high",
    Medium: "priority-medium",
    Low: "priority-low",
  };

  return (
    <div className="flex items-center gap-2">
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${classes[priority as keyof typeof classes]}`}>
        {priority}
      </span>
      {delayFlagged && (
        <span title="This case has been flagged for delays" className="text-destructive" style={{ animation: "blink-warning 1.5s ease-in-out infinite" }}>
          <AlertTriangle className="w-4 h-4" />
        </span>
      )}
    </div>
  );
};

export default PriorityBadge;
