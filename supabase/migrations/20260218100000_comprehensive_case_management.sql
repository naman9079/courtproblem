-- Add role to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user' CHECK (role IN ('user', 'lawyer', 'judge', 'admin'));

-- Cases Table
CREATE TABLE IF NOT EXISTS public.cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Civil', 'Criminal', 'Family', 'Labour', 'Constitutional', 'Other')),
  court TEXT NOT NULL,
  petitioner TEXT NOT NULL,
  respondent TEXT NOT NULL,
  description TEXT,
  filing_date DATE NOT NULL,
  priority TEXT DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
  status TEXT DEFAULT 'Filed' CHECK (status IN ('Filed', 'In Progress', 'Hearing', 'Adjourned', 'Pending Evidence', 'Under Review', 'Resolved', 'Dismissed')),
  current_phase TEXT DEFAULT 'Initial Filing' CHECK (current_phase IN ('Initial Filing', 'Evidence Collection', 'Pre-Trial', 'Trial', 'Arguments', 'Judgment', 'Appeal', 'Closed')),
  filed_by UUID REFERENCES auth.users(id),
  assigned_judge UUID REFERENCES auth.users(id),
  assigned_lawyer UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  resolved_at TIMESTAMP WITH TIME ZONE,
  is_delay_flagged BOOLEAN DEFAULT false,
  delay_reason TEXT
);

-- Hearings Table
CREATE TABLE IF NOT EXISTS public.hearings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  hearing_date TIMESTAMP WITH TIME ZONE NOT NULL,
  hearing_type TEXT CHECK (hearing_type IN ('Initial', 'Evidence', 'Arguments', 'Final', 'Status Update', 'Other')),
  courtroom TEXT,
  judge_id UUID REFERENCES auth.users(id),
  status TEXT DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Completed', 'Adjourned', 'Cancelled')),
  notes TEXT,
  outcome TEXT,
  next_hearing_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Evidence Table
CREATE TABLE IF NOT EXISTS public.evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT CHECK (type IN ('Document', 'Physical', 'Digital', 'Testimony', 'Expert Opinion', 'Other')),
  status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Submitted', 'Verified', 'Accepted', 'Rejected')),
  file_url TEXT,
  submitted_by UUID REFERENCES auth.users(id),
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  verified_by UUID REFERENCES auth.users(id),
  verified_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  case_id UUID REFERENCES public.cases(id) ON DELETE CASCADE,
  hearing_id UUID REFERENCES public.hearings(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('hearing', 'case_update', 'evidence_submitted', 'case_assigned', 'deadline', 'adjournment', 'resolution')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  scheduled_for TIMESTAMP WITH TIME ZONE
);

-- Case History/Activity Log
CREATE TABLE IF NOT EXISTS public.case_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  activity_type TEXT NOT NULL,
  description TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Case Assignments (for multiple lawyers if needed)
CREATE TABLE IF NOT EXISTS public.case_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('lawyer', 'co-lawyer', 'observer')),
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  assigned_by UUID REFERENCES auth.users(id),
  UNIQUE(case_id, user_id)
);

-- Enable RLS on all tables
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hearings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_assignments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Cases
CREATE POLICY "Users can view own cases"
  ON public.cases FOR SELECT
  USING (
    auth.uid() = filed_by OR 
    auth.uid() = assigned_lawyer OR 
    auth.uid() = assigned_judge OR
    EXISTS (SELECT 1 FROM public.case_assignments WHERE case_id = cases.id AND user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role IN ('judge', 'admin'))
  );

CREATE POLICY "Users can insert cases"
  ON public.cases FOR INSERT
  WITH CHECK (auth.uid() = filed_by);

CREATE POLICY "Users can update own cases"
  ON public.cases FOR UPDATE
  USING (
    auth.uid() = filed_by OR 
    auth.uid() = assigned_lawyer OR 
    auth.uid() = assigned_judge OR
    EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role IN ('judge', 'admin'))
  );

-- RLS Policies for Hearings
CREATE POLICY "Users can view hearings of accessible cases"
  ON public.hearings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.cases 
      WHERE id = hearings.case_id AND (
        filed_by = auth.uid() OR 
        assigned_lawyer = auth.uid() OR 
        assigned_judge = auth.uid() OR
        EXISTS (SELECT 1 FROM public.case_assignments WHERE case_id = cases.id AND user_id = auth.uid())
      )
    ) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role IN ('judge', 'admin'))
  );

CREATE POLICY "Judges can manage hearings"
  ON public.hearings FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role IN ('judge', 'admin'))
  );

-- RLS Policies for Evidence
CREATE POLICY "Users can view evidence of accessible cases"
  ON public.evidence FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.cases 
      WHERE id = evidence.case_id AND (
        filed_by = auth.uid() OR 
        assigned_lawyer = auth.uid() OR 
        assigned_judge = auth.uid() OR
        EXISTS (SELECT 1 FROM public.case_assignments WHERE case_id = cases.id AND user_id = auth.uid())
      )
    ) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role IN ('judge', 'admin'))
  );

CREATE POLICY "Users can submit evidence"
  ON public.evidence FOR INSERT
  WITH CHECK (auth.uid() = submitted_by);

CREATE POLICY "Judges can verify evidence"
  ON public.evidence FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role IN ('judge', 'admin'))
  );

-- RLS Policies for Notifications
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for Case Activities
CREATE POLICY "Users can view activities of accessible cases"
  ON public.case_activities FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.cases 
      WHERE id = case_activities.case_id AND (
        filed_by = auth.uid() OR 
        assigned_lawyer = auth.uid() OR 
        assigned_judge = auth.uid() OR
        EXISTS (SELECT 1 FROM public.case_assignments WHERE case_id = cases.id AND user_id = auth.uid())
      )
    ) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role IN ('judge', 'admin'))
  );

CREATE POLICY "System can create activities"
  ON public.case_activities FOR INSERT
  WITH CHECK (true);

-- RLS Policies for Case Assignments
CREATE POLICY "Users can view assignments of accessible cases"
  ON public.case_assignments FOR SELECT
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.cases 
      WHERE id = case_assignments.case_id AND (
        filed_by = auth.uid() OR 
        assigned_judge = auth.uid()
      )
    ) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role IN ('judge', 'admin'))
  );

CREATE POLICY "Judges can manage assignments"
  ON public.case_assignments FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role IN ('judge', 'admin'))
  );

-- Triggers for updated_at
CREATE TRIGGER update_cases_updated_at
  BEFORE UPDATE ON public.cases
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_hearings_updated_at
  BEFORE UPDATE ON public.hearings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to create notification when hearing is scheduled
CREATE OR REPLACE FUNCTION public.notify_hearing_scheduled()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Notify all parties involved
  INSERT INTO public.notifications (user_id, case_id, hearing_id, type, title, message, scheduled_for)
  SELECT 
    user_id,
    NEW.case_id,
    NEW.id,
    'hearing',
    'Hearing Scheduled',
    'A hearing has been scheduled for ' || to_char(NEW.hearing_date, 'DD Mon YYYY at HH24:MI'),
    NEW.hearing_date - INTERVAL '1 day'
  FROM (
    SELECT filed_by as user_id FROM public.cases WHERE id = NEW.case_id
    UNION
    SELECT assigned_lawyer FROM public.cases WHERE id = NEW.case_id AND assigned_lawyer IS NOT NULL
    UNION
    SELECT assigned_judge FROM public.cases WHERE id = NEW.case_id AND assigned_judge IS NOT NULL
  ) AS parties;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_hearing_scheduled
  AFTER INSERT ON public.hearings
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_hearing_scheduled();

-- Function to log case activities
CREATE OR REPLACE FUNCTION public.log_case_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.case_activities (case_id, activity_type, description)
    VALUES (NEW.id, 'case_created', 'Case ' || NEW.case_number || ' was filed');
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.status != NEW.status THEN
      INSERT INTO public.case_activities (case_id, activity_type, description)
      VALUES (NEW.id, 'status_changed', 'Case status changed from ' || OLD.status || ' to ' || NEW.status);
    END IF;
    IF OLD.current_phase != NEW.current_phase THEN
      INSERT INTO public.case_activities (case_id, activity_type, description)
      VALUES (NEW.id, 'phase_changed', 'Case phase changed to ' || NEW.current_phase);
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_case_activity
  AFTER INSERT OR UPDATE ON public.cases
  FOR EACH ROW
  EXECUTE FUNCTION public.log_case_activity();

-- Function to flag delayed cases
CREATE OR REPLACE FUNCTION public.flag_delayed_cases()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.cases
  SET 
    is_delay_flagged = true,
    delay_reason = 'Case pending for more than 180 days'
  WHERE 
    status NOT IN ('Resolved', 'Dismissed')
    AND filing_date < CURRENT_DATE - INTERVAL '180 days'
    AND is_delay_flagged = false;
END;
$$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_cases_filed_by ON public.cases(filed_by);
CREATE INDEX IF NOT EXISTS idx_cases_assigned_lawyer ON public.cases(assigned_lawyer);
CREATE INDEX IF NOT EXISTS idx_cases_assigned_judge ON public.cases(assigned_judge);
CREATE INDEX IF NOT EXISTS idx_cases_status ON public.cases(status);
CREATE INDEX IF NOT EXISTS idx_cases_priority ON public.cases(priority);
CREATE INDEX IF NOT EXISTS idx_hearings_case_id ON public.hearings(case_id);
CREATE INDEX IF NOT EXISTS idx_hearings_date ON public.hearings(hearing_date);
CREATE INDEX IF NOT EXISTS idx_evidence_case_id ON public.evidence(case_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON public.notifications(user_id, is_read) WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_case_activities_case_id ON public.case_activities(case_id);

-- Insert sample data for testing
INSERT INTO public.cases (case_number, title, type, court, petitioner, respondent, description, filing_date, priority, status, current_phase, filed_by)
SELECT 
  'NJF-2024-' || LPAD(generate_series::text, 3, '0'),
  CASE 
    WHEN generate_series % 5 = 0 THEN 'State vs. Defendant'
    WHEN generate_series % 5 = 1 THEN 'Property Dispute Case'
    WHEN generate_series % 5 = 2 THEN 'Family Court Matter'
    WHEN generate_series % 5 = 3 THEN 'Labour Dispute'
    ELSE 'Civil Litigation'
  END,
  CASE 
    WHEN generate_series % 5 = 0 THEN 'Criminal'
    WHEN generate_series % 5 = 1 THEN 'Civil'
    WHEN generate_series % 5 = 2 THEN 'Family'
    WHEN generate_series % 5 = 3 THEN 'Labour'
    ELSE 'Civil'
  END,
  CASE 
    WHEN generate_series % 4 = 0 THEN 'Supreme Court'
    WHEN generate_series % 4 = 1 THEN 'High Court Delhi'
    WHEN generate_series % 4 = 2 THEN 'District Court'
    ELSE 'Family Court'
  END,
  'Petitioner ' || generate_series,
  'Respondent ' || generate_series,
  'Case description for case number ' || generate_series,
  CURRENT_DATE - (random() * 365)::int,
  CASE 
    WHEN generate_series % 4 = 0 THEN 'High'
    WHEN generate_series % 4 = 1 THEN 'Urgent'
    WHEN generate_series % 4 = 2 THEN 'Medium'
    ELSE 'Low'
  END,
  CASE 
    WHEN generate_series % 6 = 0 THEN 'Filed'
    WHEN generate_series % 6 = 1 THEN 'In Progress'
    WHEN generate_series % 6 = 2 THEN 'Hearing'
    WHEN generate_series % 6 = 3 THEN 'Pending Evidence'
    WHEN generate_series % 6 = 4 THEN 'Resolved'
    ELSE 'Adjourned'
  END,
  CASE 
    WHEN generate_series % 7 = 0 THEN 'Initial Filing'
    WHEN generate_series % 7 = 1 THEN 'Evidence Collection'
    WHEN generate_series % 7 = 2 THEN 'Pre-Trial'
    WHEN generate_series % 7 = 3 THEN 'Trial'
    WHEN generate_series % 7 = 4 THEN 'Arguments'
    WHEN generate_series % 7 = 5 THEN 'Judgment'
    ELSE 'Closed'
  END,
  (SELECT user_id FROM public.profiles LIMIT 1)
FROM generate_series(1, 50)
WHERE NOT EXISTS (SELECT 1 FROM public.cases LIMIT 1);
