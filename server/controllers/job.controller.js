const { supabaseAdmin } = require('../config/supabase');
const { success, error } = require('../utils/response');
const { jobSchema } = require('../utils/validators');

/**
 * GET /api/jobs
 * List open jobs with optional filters
 */
const listJobs = async (req, res) => {
  try {
    const { category, difficulty, min_budget, max_budget, search, limit = 20, offset = 0 } = req.query;

    let query = supabaseAdmin
      .from('jobs')
      .select('*, profiles!jobs_client_id_fkey(full_name, username, avatar_url)')
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1);

    if (category) query = query.eq('category', category);
    if (difficulty) query = query.eq('difficulty', difficulty);
    if (min_budget) query = query.gte('budget', parseFloat(min_budget));
    if (max_budget) query = query.lte('budget', parseFloat(max_budget));
    if (search) query = query.ilike('title', `%${search}%`);

    const { data: jobs, error: err, count } = await query;
    if (err) return error(res, 'Failed to fetch jobs', 500, err.message);

    return success(res, { jobs: jobs || [], total: count });
  } catch (err) {
    return error(res, 'Failed to fetch jobs', 500, err.message);
  }
};

/**
 * GET /api/jobs/:id
 * Get a specific job by ID
 */
const getJob = async (req, res) => {
  try {
    const { data: job, error: err } = await supabaseAdmin
      .from('jobs')
      .select('*, profiles!jobs_client_id_fkey(full_name, username, avatar_url, location)')
      .eq('id', req.params.id)
      .single();

    if (err || !job) return error(res, 'Job not found', 404);
    return success(res, job);
  } catch (err) {
    return error(res, 'Failed to fetch job', 500, err.message);
  }
};

/**
 * POST /api/jobs
 * Create a new job (clients only)
 */
const createJob = async (req, res) => {
  try {
    const { error: validErr, value } = jobSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (validErr) {
      return res.status(422).json({
        success: false,
        error: 'Validation failed',
        errors: validErr.details.map(d => ({ field: d.path.join('.'), message: d.message }))
      });
    }

    const { data: job, error: err } = await supabaseAdmin
      .from('jobs')
      .insert({ ...value, client_id: req.user.id })
      .select()
      .single();

    if (err) return error(res, 'Failed to create job', 500, err.message);
    return success(res, job, 'Job created successfully', 201);
  } catch (err) {
    return error(res, 'Failed to create job', 500, err.message);
  }
};

/**
 * PUT /api/jobs/:id
 * Update a job (owner only)
 */
const updateJob = async (req, res) => {
  try {
    const { data: existing } = await supabaseAdmin
      .from('jobs')
      .select('client_id')
      .eq('id', req.params.id)
      .single();

    if (!existing) return error(res, 'Job not found', 404);
    if (existing.client_id !== req.user.id) return error(res, 'Unauthorized', 403);

    const allowedFields = ['title', 'description', 'required_skills', 'budget', 'estimated_duration',
      'difficulty', 'deadline', 'deliverables', 'acceptance_criteria', 'category', 'slots', 'status'];
    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([k]) => allowedFields.includes(k))
    );

    const { data: job, error: err } = await supabaseAdmin
      .from('jobs')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select()
      .single();

    if (err) return error(res, 'Failed to update job', 500, err.message);
    return success(res, job, 'Job updated successfully');
  } catch (err) {
    return error(res, 'Failed to update job', 500, err.message);
  }
};

/**
 * DELETE /api/jobs/:id
 * Delete a job (owner only)
 */
const deleteJob = async (req, res) => {
  try {
    const { data: existing } = await supabaseAdmin
      .from('jobs')
      .select('client_id, status')
      .eq('id', req.params.id)
      .single();

    if (!existing) return error(res, 'Job not found', 404);
    if (existing.client_id !== req.user.id) return error(res, 'Unauthorized', 403);
    if (existing.status === 'in_progress') return error(res, 'Cannot delete a job that is in progress', 400);

    const { error: err } = await supabaseAdmin.from('jobs').delete().eq('id', req.params.id);
    if (err) return error(res, 'Failed to delete job', 500, err.message);

    return success(res, null, 'Job deleted successfully');
  } catch (err) {
    return error(res, 'Failed to delete job', 500, err.message);
  }
};

/**
 * GET /api/jobs/my/posted
 * Get jobs posted by the authenticated client
 */
const getMyPostedJobs = async (req, res) => {
  try {
    const { data: jobs, error: err } = await supabaseAdmin
      .from('jobs')
      .select('*, job_applications(count)')
      .eq('client_id', req.user.id)
      .order('created_at', { ascending: false });

    if (err) return error(res, 'Failed to fetch your jobs', 500, err.message);
    return success(res, jobs || []);
  } catch (err) {
    return error(res, 'Failed to fetch your jobs', 500, err.message);
  }
};

module.exports = { listJobs, getJob, createJob, updateJob, deleteJob, getMyPostedJobs };

