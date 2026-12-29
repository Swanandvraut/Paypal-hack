-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmap_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_activity_logs ENABLE ROW LEVEL SECURITY;

-- ============================
-- PROFILES POLICIES
-- ============================
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (is_public = true OR auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- ============================
-- SKILL ASSESSMENTS POLICIES
-- ============================
CREATE POLICY "Users can view own assessments"
  ON skill_assessments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assessments"
  ON skill_assessments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================
-- JOBS POLICIES
-- ============================
CREATE POLICY "Jobs are publicly viewable when open"
  ON jobs FOR SELECT
  USING (status = 'open' OR auth.uid() = client_id);

CREATE POLICY "Clients can create jobs"
  ON jobs FOR INSERT
  WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Clients can update own jobs"
  ON jobs FOR UPDATE
  USING (auth.uid() = client_id);

CREATE POLICY "Clients can delete own jobs"
  ON jobs FOR DELETE
  USING (auth.uid() = client_id);

-- ============================
-- JOB APPLICATIONS POLICIES
-- ============================
CREATE POLICY "Freelancers can view own applications"
  ON job_applications FOR SELECT
  USING (auth.uid() = freelancer_id OR auth.uid() IN (
    SELECT client_id FROM jobs WHERE jobs.id = job_applications.job_id
  ));

CREATE POLICY "Freelancers can create applications"
  ON job_applications FOR INSERT
  WITH CHECK (auth.uid() = freelancer_id);

CREATE POLICY "Freelancers can update own applications"
  ON job_applications FOR UPDATE
  USING (auth.uid() = freelancer_id OR auth.uid() IN (
    SELECT client_id FROM jobs WHERE jobs.id = job_applications.job_id
  ));

-- ============================
-- PROJECTS POLICIES
-- ============================
CREATE POLICY "Project participants can view projects"
  ON projects FOR SELECT
  USING (auth.uid() = client_id OR auth.uid() = freelancer_id);

CREATE POLICY "System can create projects"
  ON projects FOR INSERT
  WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Project participants can update projects"
  ON projects FOR UPDATE
  USING (auth.uid() = client_id OR auth.uid() = freelancer_id);

-- ============================
-- DELIVERABLES POLICIES
-- ============================
CREATE POLICY "Project participants can view deliverables"
  ON deliverables FOR SELECT
  USING (auth.uid() IN (
    SELECT client_id FROM projects WHERE projects.id = deliverables.project_id
    UNION
    SELECT freelancer_id FROM projects WHERE projects.id = deliverables.project_id
  ));

CREATE POLICY "Freelancers can submit deliverables"
  ON deliverables FOR INSERT
  WITH CHECK (auth.uid() = submitted_by AND auth.uid() IN (
    SELECT freelancer_id FROM projects WHERE projects.id = deliverables.project_id
  ));

CREATE POLICY "Clients can update deliverable status"
  ON deliverables FOR UPDATE
  USING (auth.uid() IN (
    SELECT client_id FROM projects WHERE projects.id = deliverables.project_id
  ) OR auth.uid() = submitted_by);

-- ============================
-- ROADMAPS POLICIES
-- ============================
CREATE POLICY "Users can view own roadmaps"
  ON roadmaps FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own roadmaps"
  ON roadmaps FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own roadmaps"
  ON roadmaps FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================
-- ROADMAP PROGRESS POLICIES
-- ============================
CREATE POLICY "Users can view own roadmap progress"
  ON roadmap_progress FOR SELECT
  USING (auth.uid() IN (
    SELECT user_id FROM roadmaps WHERE roadmaps.id = roadmap_progress.roadmap_id
  ));

CREATE POLICY "Users can manage own roadmap progress"
  ON roadmap_progress FOR ALL
  USING (auth.uid() IN (
    SELECT user_id FROM roadmaps WHERE roadmaps.id = roadmap_progress.roadmap_id
  ));

-- ============================
-- TRANSACTIONS POLICIES
-- ============================
CREATE POLICY "Users can view own transactions"
  ON transactions FOR SELECT
  USING (auth.uid() = payer_id OR auth.uid() = payee_id);

CREATE POLICY "Payers can create transactions"
  ON transactions FOR INSERT
  WITH CHECK (auth.uid() = payer_id);

-- ============================
-- REVIEWS POLICIES
-- ============================
CREATE POLICY "Reviews are publicly viewable"
  ON reviews FOR SELECT
  USING (true);

CREATE POLICY "Project participants can create reviews"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = reviewer_id AND auth.uid() IN (
    SELECT client_id FROM projects WHERE projects.id = reviews.project_id
    UNION
    SELECT freelancer_id FROM projects WHERE projects.id = reviews.project_id
  ));

-- ============================
-- NOTIFICATIONS POLICIES
-- ============================
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================
-- AI ACTIVITY LOGS POLICIES
-- ============================
CREATE POLICY "Users can view own AI logs"
  ON ai_activity_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own AI logs"
  ON ai_activity_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

