import DashboardLayout from "@/components/DashboardLayout";
import { motion } from "framer-motion";
import { Construction } from "lucide-react";

const Placeholder = ({ title }: { title: string }) => {
  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4"
      >
        <div className="w-16 h-16 rounded-full bg-saffron-light flex items-center justify-center">
          <Construction className="w-8 h-8 text-saffron" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        <p className="text-sm text-muted-foreground max-w-md">
          This section is under development and will be available in the next update of न्यायFlow.
        </p>
      </motion.div>
    </DashboardLayout>
  );
};

export default Placeholder;
