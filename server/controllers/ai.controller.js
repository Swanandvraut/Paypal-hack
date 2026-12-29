const { supabaseAdmin } = require('../config/supabase');
const { success, error } = require('../utils/response');
const aiService = require('../services/openrouter.service');

/**
 * POST /api/ai/assess-public
 * Free public skill assessment without prior registration
 */
const assessSkillsPublic = async (req, res) => {
  try {
    const { skills = [], experience_level = 'beginner', weekly_availability = 10, earning_goal = 500, preferred_categories = [] } = req.body;
    
    const assessment = await aiService.assessSkills({
      skills: Array.isArray(skills) ? skills : [skills],
      experience_level,
      weekly_availability,
      earning_goal,
      preferred_categories
    });

    return success(res, assessment, 'Public skill assessment generated');
  } catch (err) {
    return error(res, 'Failed to assess skills', 500, err.message);
  }
};

/**
 * POST /api/ai/assess
 * Run skill assessment for authenticated user
 */
const assessSkills = async (req, res) => {
  try {
    const profile = req.profile || {};
    const skillsToAssess = (req.body.skills && req.body.skills.length > 0) ? req.body.skills : (profile.skills || ['HTML', 'CSS', 'JavaScript']);

    const assessment = await aiService.assessSkills(
      {
        skills: skillsToAssess,
        experience_level: req.body.experience_level || profile.experience_level || 'beginner',
        weekly_availability: req.body.weekly_availability || profile.weekly_availability || 10,
        earning_goal: req.body.earning_goal || profile.earning_goal || 0,
        preferred_categories: req.body.preferred_categories || profile.preferred_categories || [],
        bio: profile.bio || '',
        location: profile.location || ''
      },
      req.user?.id
    );

    // Save the assessment
    const { data: saved } = await supabaseAdmin
      .from('skill_assessments')
      .insert({
        user_id: req.user?.id || '00000000-0000-0000-0000-000000000002',
        skills_analyzed: assessment.skills_analyzed || [],
        strengths: assessment.strengths || [],
        skill_gaps: assessment.skill_gaps || [],
        recommended_categories: assessment.recommended_categories || [],
        earning_strategy: assessment.earning_strategy || {},
        assessment_data: assessment.assessment_data || {}
      })
      .select()
      .single();

    return success(res, { assessment, saved_id: saved?.id }, 'Skill assessment complete');
  } catch (err) {
    return error(res, 'Failed to assess skills', 500, err.message);
  }
};

/**
 * GET /api/ai/assessments
 * Get all skill assessments for the user
 */
const getAssessments = async (req, res) => {
  try {
    const { data: assessments, error: err } = await supabaseAdmin
      .from('skill_assessments')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (err) return error(res, 'Failed to fetch assessments', 500, err.message);
    return success(res, assessments || []);
  } catch (err) {
    return error(res, 'Failed to fetch assessments', 500, err.message);
  }
};

/**
 * POST /api/ai/roadmap
 * Generate AI roadmap (delegates to roadmap controller logic)
 */
const generateRoadmap = async (req, res) => {
  try {
    const { target, timeline, earning_goal } = req.body;
    if (!target) return error(res, 'target is required', 400);

    const profile = req.profile || {};
    const roadmapData = await aiService.generateRoadmap(
      {
        skills: profile.skills || [],
        experience_level: profile.experience_level || 'beginner',
        weekly_availability: profile.weekly_availability || 10
      },
      { target, timeline, earning_goal },
      req.user.id
    );

    return success(res, roadmapData, 'Roadmap generated');
  } catch (err) {
    return error(res, 'Failed to generate roadmap', 500, err.message);
  }
};

/**
 * POST /api/ai/match-jobs
 * AI-powered job matching for the authenticated user
 */
const matchJobs = async (req, res) => {
  try {
    const profile = req.profile;
    if (!profile) return error(res, 'Profile not found', 404);

    // Fetch open jobs
    const { data: jobs, error: jobErr } = await supabaseAdmin
      .from('jobs')
      .select('*')
      .eq('status', 'open')
      .limit(50);

    if (jobErr) return error(res, 'Failed to fetch jobs', 500, jobErr.message);
    if (!jobs || jobs.length === 0) return success(res, [], 'No jobs found');

    const matched = await aiService.matchOpportunities(profile, jobs, req.user.id);
    return success(res, matched, 'Jobs matched successfully');
  } catch (err) {
    return error(res, 'Failed to match jobs', 500, err.message);
  }
};

/**
 * POST /api/ai/generate-proposal
 * Generate an AI proposal for a specific job
 */
const generateProposal = async (req, res) => {
  try {
    const { job_id, tone, length } = req.body;
    if (!job_id) return error(res, 'job_id is required', 400);

    const [jobResult, profile] = await Promise.all([
      supabaseAdmin.from('jobs').select('*').eq('id', job_id).single(),
      Promise.resolve(req.profile)
    ]);

    if (jobResult.error || !jobResult.data) return error(res, 'Job not found', 404);

    const proposal = await aiService.generateProposal(
      jobResult.data,
      profile || {},
      { tone, length },
      req.user.id
    );

    return success(res, proposal, 'Proposal generated');
  } catch (err) {
    return error(res, 'Failed to generate proposal', 500, err.message);
  }
};

/**
 * POST /api/ai/copilot
 * Chat with the AI copilot
 */
const copilotChat = async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return error(res, 'messages array is required', 400);
    }

    // Sanitize messages
    const sanitized = messages
      .filter(m => m.role && m.content)
      .map(m => ({ role: m.role, content: String(m.content).substring(0, 4000) }))
      .slice(-20); // Keep last 20 messages

    const response = await aiService.copilotChat(sanitized, req.profile || {}, req.user?.id);
    return success(res, response, 'Copilot response');
  } catch (err) {
    return error(res, 'Failed to get copilot response', 500, err.message);
  }
};

/**
 * GET /api/ai/activity
 * Get AI activity logs for the user
 */
const getActivityLogs = async (req, res) => {
  try {
    const { data: logs, error: err } = await supabaseAdmin
      .from('ai_activity_logs')
      .select('id, action, created_at')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (err) return error(res, 'Failed to fetch activity logs', 500, err.message);
    return success(res, logs || []);
  } catch (err) {
    return error(res, 'Failed to fetch activity logs', 500, err.message);
  }
};

module.exports = {
  assessSkills,
  assessSkillsPublic,
  getAssessments,
  generateRoadmap,
  matchJobs,
  generateProposal,
  copilotChat,
  getActivityLogs
};

