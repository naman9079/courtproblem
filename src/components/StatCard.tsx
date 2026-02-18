import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  index: number;
  trend?: string;
}

const StatCard = ({ title, value, icon: Icon, index, trend }: StatCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
      className="glass-card rounded-xl p-6 hover-lift cursor-default group"
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold text-foreground">{value}</p>
          {trend && (
            <p className="text-xs font-medium text-saffron">{trend}</p>
          )}
        </div>
        <div className="w-12 h-12 rounded-full bg-saffron-light flex items-center justify-center group-hover:saffron-glow transition-shadow duration-300">
          <Icon className="w-6 h-6 text-saffron" />
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;
