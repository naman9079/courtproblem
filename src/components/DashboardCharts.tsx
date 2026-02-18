import { motion } from "framer-motion";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { useCases, useCaseStats } from "@/hooks/useCases";

const DashboardCharts = () => {
  const { cases } = useCases();
  const { stats } = useCaseStats();

  // Calculate priority distribution from real data
  const priorityData = [
    { name: "Urgent", value: cases.filter(c => c.priority === 'Urgent').length, color: "#dc2626" },
    { name: "High", value: cases.filter(c => c.priority === 'High').length, color: "#ef4444" },
    { name: "Medium", value: cases.filter(c => c.priority === 'Medium').length, color: "#f97316" },
    { name: "Low", value: cases.filter(c => c.priority === 'Low').length, color: "#22c55e" },
  ].filter(item => item.value > 0);

  // Calculate case type distribution from real data
  const caseTypeData = (stats?.typeDistribution || []).map((item: any) => ({
    type: item.type,
    count: item.count
  }));

  // Calculate monthly filing trend (last 6 months)
  const monthlyData = (() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];
    const data = months.map(month => ({ month, count: 0 }));
    
    cases.forEach(c => {
      const date = new Date(c.filing_date);
      const monthIndex = date.getMonth();
      const monthName = months[monthIndex] || months[0];
      const item = data.find(d => d.month === monthName);
      if (item) item.count++;
    });
    
    return data.slice(-6);
  })();

  // Calculate delay risk over time
  const delayData = (() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];
    const data = months.map(month => ({ month, risk: 0 }));
    
    cases.filter(c => c.is_delay_flagged).forEach(c => {
      const date = new Date(c.filing_date);
      const monthIndex = date.getMonth();
      const monthName = months[monthIndex] || months[0];
      const item = data.find(d => d.month === monthName);
      if (item) item.risk++;
    });
    
    return data.slice(-6);
  })();
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Priority Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="glass-card rounded-xl p-6"
      >
        <h3 className="text-base font-semibold text-foreground mb-4">Priority Distribution</h3>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={priorityData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={4}
              dataKey="value"
              animationBegin={300}
              animationDuration={800}
            >
              {priorityData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                fontSize: "12px",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-4 mt-2">
          {priorityData.map((d) => (
            <div key={d.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
              {d.name}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Delay Risk */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="glass-card rounded-xl p-6"
      >
        <h3 className="text-base font-semibold text-foreground mb-4">Delay Risk %</h3>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={delayData}>
            <defs>
              <linearGradient id="delayGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(28,100%,50%)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="hsl(28,100%,50%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
            <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                fontSize: "12px",
              }}
            />
            <Area type="monotone" dataKey="risk" stroke="hsl(28,100%,50%)" fill="url(#delayGrad)" strokeWidth={2} animationDuration={1000} />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Monthly Filing Trends */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="glass-card rounded-xl p-6"
      >
        <h3 className="text-base font-semibold text-foreground mb-4">Monthly Filing Trends</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
            <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                fontSize: "12px",
              }}
            />
            <Bar dataKey="count" fill="hsl(28,100%,50%)" radius={[6, 6, 0, 0]} animationDuration={800} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Case Type Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="glass-card rounded-xl p-6"
      >
        <h3 className="text-base font-semibold text-foreground mb-4">Case Type Breakdown</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={caseTypeData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis type="number" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
            <YAxis type="category" dataKey="type" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} width={60} />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                fontSize: "12px",
              }}
            />
            <Bar dataKey="count" fill="hsl(43,96%,56%)" radius={[0, 6, 6, 0]} animationDuration={800} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
};

export default DashboardCharts;
