import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, FileText, Scale, Calendar, AlertCircle, CheckCircle2, Circle } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import PriorityBadge from "@/components/PriorityBadge";
import { useCase } from "@/hooks/useCases";
import { useHearings, useEvidence, useCaseActivities } from "@/hooks/useHearings";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CaseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { case: caseData, isLoading: caseLoading } = useCase(id!);
  const { hearings, isLoading: hearingsLoading } = useHearings(id);
  const { evidence, isLoading: evidenceLoading } = useEvidence(id);
  const { activities } = useCaseActivities(id!);

  if (caseLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!caseData) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Case not found</p>
        </div>
      </DashboardLayout>
    );
  }

  const phaseSteps = [
    'Initial Filing',
    'Evidence Collection',
    'Pre-Trial',
    'Trial',
    'Arguments',
    'Judgment',
    'Closed'
  ];

  const currentPhaseIndex = phaseSteps.indexOf(caseData.current_phase);

  const getPhaseIcon = (index: number) => {
    if (index < currentPhaseIndex) return <CheckCircle2 className="w-5 h-5 text-green-500" />;
    if (index === currentPhaseIndex) return <Circle className="w-5 h-5 text-primary fill-primary" />;
    return <Circle className="w-5 h-5 text-muted-foreground" />;
  };

  const nextHearing = hearings
    .filter(h => h.status === 'Scheduled' && new Date(h.hearing_date) > new Date())
    .sort((a, b) => new Date(a.hearing_date).getTime() - new Date(b.hearing_date).getTime())[0];

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/cases')}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-foreground">{caseData.title}</h1>
              <PriorityBadge priority={caseData.priority} delayFlagged={caseData.is_delay_flagged} />
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Case #{caseData.case_number} • Filed on {format(new Date(caseData.filing_date), 'MMM dd, yyyy')}
            </p>
          </div>
          <Badge variant={caseData.status === 'Resolved' ? 'default' : 'secondary'}>
            {caseData.status}
          </Badge>
        </div>

        {/* Warning Alert if Delayed */}
        {caseData.is_delay_flagged && (
          <Card className="border-orange-500 bg-orange-50 dark:bg-orange-950/20">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                <CardTitle className="text-base text-orange-600">Delay Flagged</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-orange-700 dark:text-orange-300">
                {caseData.delay_reason || 'This case has been flagged for delay'}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Next Hearing Alert */}
        {nextHearing && (
          <Card className="border-blue-500 bg-blue-50 dark:bg-blue-950/20">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <CardTitle className="text-base text-blue-600">Next Hearing</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Scheduled for {format(new Date(nextHearing.hearing_date), 'PPP p')}
                {nextHearing.courtroom && ` in ${nextHearing.courtroom}`}
              </p>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Case Progress */}
            <Card>
              <CardHeader>
                <CardTitle>Case Progress</CardTitle>
                <CardDescription>Current phase: {caseData.current_phase}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {phaseSteps.map((phase, index) => (
                    <div key={phase} className="flex items-center gap-3">
                      {getPhaseIcon(index)}
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${
                          index === currentPhaseIndex 
                            ? 'text-primary' 
                            : index < currentPhaseIndex 
                              ? 'text-foreground' 
                              : 'text-muted-foreground'
                        }`}>
                          {phase}
                        </p>
                      </div>
                      {index === currentPhaseIndex && (
                        <Badge variant="outline" className="text-xs">Current</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tabs for Hearings, Evidence, Activity */}
            <Tabs defaultValue="hearings" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="hearings">
                  Hearings ({hearings.length})
                </TabsTrigger>
                <TabsTrigger value="evidence">
                  Evidence ({evidence.length})
                </TabsTrigger>
                <TabsTrigger value="activity">
                  Activity
                </TabsTrigger>
              </TabsList>

              <TabsContent value="hearings" className="space-y-4">
                {hearingsLoading ? (
                  <p className="text-center py-8 text-muted-foreground">Loading hearings...</p>
                ) : hearings.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No hearings scheduled yet</p>
                ) : (
                  hearings.map((hearing) => (
                    <Card key={hearing.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-base">
                              {hearing.hearing_type || 'Hearing'}
                            </CardTitle>
                            <CardDescription>
                              {format(new Date(hearing.hearing_date), 'PPP p')}
                            </CardDescription>
                          </div>
                          <Badge variant={
                            hearing.status === 'Completed' ? 'default' :
                            hearing.status === 'Scheduled' ? 'secondary' :
                            'destructive'
                          }>
                            {hearing.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      {(hearing.notes || hearing.outcome) && (
                        <CardContent>
                          {hearing.courtroom && (
                            <p className="text-sm text-muted-foreground mb-2">
                              Courtroom: {hearing.courtroom}
                            </p>
                          )}
                          {hearing.notes && (
                            <p className="text-sm mb-2">
                              <span className="font-medium">Notes:</span> {hearing.notes}
                            </p>
                          )}
                          {hearing.outcome && (
                            <p className="text-sm">
                              <span className="font-medium">Outcome:</span> {hearing.outcome}
                            </p>
                          )}
                        </CardContent>
                      )}
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="evidence" className="space-y-4">
                {evidenceLoading ? (
                  <p className="text-center py-8 text-muted-foreground">Loading evidence...</p>
                ) : evidence.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No evidence submitted yet</p>
                ) : (
                  evidence.map((item) => (
                    <Card key={item.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-base flex items-center gap-2">
                              <FileText className="w-4 h-4" />
                              {item.title}
                            </CardTitle>
                            <CardDescription>
                              {item.type} • Submitted {format(new Date(item.submitted_at), 'PP')}
                            </CardDescription>
                          </div>
                          <Badge variant={
                            item.status === 'Accepted' ? 'default' :
                            item.status === 'Verified' ? 'secondary' :
                            item.status === 'Rejected' ? 'destructive' :
                            'outline'
                          }>
                            {item.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      {item.description && (
                        <CardContent>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                        </CardContent>
                      )}
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="activity" className="space-y-3">
                {activities.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No activity yet</p>
                ) : (
                  activities.map((activity) => (
                    <div key={activity.id} className="flex gap-3 text-sm">
                      <div className="flex-shrink-0 w-2 h-2 bg-primary rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-foreground">{activity.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(new Date(activity.created_at), 'PPp')}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Case Details */}
            <Card>
              <CardHeader>
                <CardTitle>Case Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Case Type</p>
                  <p className="text-sm font-medium">{caseData.type}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Court</p>
                  <p className="text-sm font-medium">{caseData.court}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Petitioner</p>
                  <p className="text-sm font-medium">{caseData.petitioner}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Respondent</p>
                  <p className="text-sm font-medium">{caseData.respondent}</p>
                </div>
                {caseData.description && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Description</p>
                      <p className="text-sm">{caseData.description}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Case Age</span>
                  </div>
                  <span className="text-sm font-medium">
                    {Math.floor((new Date().getTime() - new Date(caseData.filing_date).getTime()) / (1000 * 60 * 60 * 24))} days
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Hearings</span>
                  </div>
                  <span className="text-sm font-medium">{hearings.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Evidence</span>
                  </div>
                  <span className="text-sm font-medium">{evidence.length}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
};

export default CaseDetail;
