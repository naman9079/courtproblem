import DashboardLayout from "@/components/DashboardLayout";
import DashboardCharts from "@/components/DashboardCharts";
import { motion } from "framer-motion";
import { useCaseStats, useCases } from "@/hooks/useCases";
import { useHearings } from "@/hooks/useHearings";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Calendar, Clock, AlertTriangle, CheckCircle } from "lucide-react";
import { format, addDays, differenceInDays } from "date-fns";

const Analytics = () => {
  const { stats } = useCaseStats();
  const { cases } = useCases();
  const { hearings } = useHearings();

  // Calculate scheduling insights
  const upcomingHearings = hearings
    .filter(h => h.status === 'Scheduled' && new Date(h.hearing_date) > new Date())
    .sort((a, b) => new Date(a.hearing_date).getTime() - new Date(b.hearing_date).getTime());

  const calculateSchedulingDelay = () => {
    const scheduledCases = cases.filter(c => c.status !== 'Resolved' && c.status !== 'Dismissed');
    const totalDelay = scheduledCases.reduce((acc, c) => {
      const daysPending = differenceInDays(new Date(), new Date(c.filing_date));
      return acc + Math.max(0, daysPending - 120); // 120 days is target
    }, 0);
    return Math.round(totalDelay / Math.max(scheduledCases.length, 1));
  };

  const avgSchedulingDelay = calculateSchedulingDelay();

  // Suggest optimal hearing dates (avoid clustering)
  const getSchedulingSuggestions = () => {
    const suggestions = [];
    const busyDates = new Map<string, number>();
    
    // Count hearings per day
    upcomingHearings.forEach(h => {
      const dateKey = format(new Date(h.hearing_date), 'yyyy-MM-dd');
      busyDates.set(dateKey, (busyDates.get(dateKey) || 0) + 1);
    });

    // Find cases needing scheduling
    const needsScheduling = cases
      .filter(c => {
        const hasUpcoming = upcomingHearings.some(h => h.case_id === c.id);
        return !hasUpcoming && c.status !== 'Resolved' && c.status !== 'Dismissed';
      })
      .slice(0, 5);

    // Suggest dates with fewer hearings
    needsScheduling.forEach((c, index) => {
      let suggestedDate = addDays(new Date(), 7 + index * 3);
      let iterations = 0;
      
      while (iterations < 14) {
        const dateKey = format(suggestedDate, 'yyyy-MM-dd');
        const hearingsOnDay = busyDates.get(dateKey) || 0;
        
        if (hearingsOnDay < 3) { // Max 3 hearings per day
          suggestions.push({
            case: c,
            suggestedDate,
            reason: hearingsOnDay === 0 ? 'No conflicts' : `${hearingsOnDay} hearing(s) scheduled`,
            priority: c.priority === 'High' || c.priority === 'Urgent' ? 'high' : 'normal'
          });
          busyDates.set(dateKey, hearingsOnDay + 1);
          break;
        }
        
        suggestedDate = addDays(suggestedDate, 1);
        iterations++;
      }
    });

    return suggestions;
  };

  const schedulingSuggestions = getSchedulingSuggestions();

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-6"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">Comprehensive judicial data analytics and insights</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Cases</CardDescription>
              <CardTitle className="text-3xl">{stats.totalCases}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm">
                <TrendingUp className="w-4 h-4 text-green-500" />
                <span className="text-muted-foreground">
                  {stats.pendingCases} pending
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Resolution Rate</CardDescription>
              <CardTitle className="text-3xl">
                {stats.totalCases > 0 
                  ? Math.round((stats.resolvedCases / stats.totalCases) * 100)
                  : 0}%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-muted-foreground">
                  {stats.resolvedCases} resolved
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Avg. Scheduling Delay</CardDescription>
              <CardTitle className="text-3xl">{avgSchedulingDelay}d</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm">
                {avgSchedulingDelay > 60 ? (
                  <>
                    <TrendingDown className="w-4 h-4 text-red-500" />
                    <span className="text-muted-foreground">Above target</span>
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span className="text-muted-foreground">On track</span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Delay Flagged</CardDescription>
              <CardTitle className="text-3xl">{stats.delayFlaggedCases}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
                <span className="text-muted-foreground">
                  {stats.totalCases > 0 
                    ? Math.round((stats.delayFlaggedCases / stats.totalCases) * 100)
                    : 0}% of total
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <DashboardCharts />

        {/* Automated Scheduling Suggestions */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              <CardTitle>Automated Scheduling Suggestions</CardTitle>
            </div>
            <CardDescription>
              AI-powered recommendations to minimize delays and optimize court schedules
            </CardDescription>
          </CardHeader>
          <CardContent>
            {schedulingSuggestions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
                <p>All cases have hearings scheduled!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {schedulingSuggestions.map((suggestion, index) => (
                  <div
                    key={suggestion.case.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-sm">{suggestion.case.case_number}</p>
                        <Badge variant={suggestion.priority === 'high' ? 'destructive' : 'secondary'}>
                          {suggestion.case.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{suggestion.case.title}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {format(suggestion.suggestedDate, 'MMM dd, yyyy')}
                        </p>
                        <p className="text-xs text-muted-foreground">{suggestion.reason}</p>
                      </div>
                      <Clock className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Case Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Case Type Distribution</CardTitle>
            <CardDescription>Breakdown of cases by type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(stats.typeDistribution).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{type}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{
                          width: `${(count / stats.totalCases) * 100}%`
                        }}
                      />
                    </div>
                    <span className="text-sm text-muted-foreground w-12 text-right">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </DashboardLayout>
  );
};

export default Analytics;
