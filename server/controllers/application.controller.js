const { supabaseAdmin } = require('../config/supabase');
const { success, error } = require('../utils/response');
const { applicationSchema } = require('../utils/validators');

/**
 * POST /api/applications/:jobId
 * Apply to a job
 */
const applyToJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    // Validate input
    const { error: validErr, value } = applicationSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (validErr) {
      return res.status(422).json({
        success: false,
        error: 'Validation failed',
        errors: validErr.details.map(d => ({ field: d.path.join('.'), message: d.message }))
      });
    }

    // Check job exists and is open
    const { data: job } = await supabaseAdmin
      .from('jobs')
      .select('id, client_id, status, slots')
      .eq('id', jobId)
      .single();

    if (!job) return error(res, 'Job not found', 404);
    if (job.status !== 'open') return error(res, 'Job is not accepting applications', 400);
    if (job.client_id === req.user.id) return error(res, 'You cannot apply to your own job', 400);

    // Check for existing application
    const { data: existing } = await supabaseAdmin
      .from('job_applications')
      .select('id')
      .eq('job_id', jobId)
      .eq('freelancer_id', req.user.id)
      .single();

    if (existing) return error(res, 'You have already applied to this job', 409);

    const { data: application, error: err } = await supabaseAdmin
      .from('job_applications')
      .insert({
        job_id: jobId,
        freelancer_id: req.user.id,
        proposal: value.proposal,
        proposed_budget: value.proposed_budget,
        estimated_duration: value.estimated_duration
      })
      .select()
      .single();

    if (err) return error(res, 'Failed to submit application', 500, err.message);

    // Notify the client
    await supabaseAdmin.from('notifications').insert({
      user_id: job.client_id,
      title: 'New Application Received',
      message: `Someone applied to your job "${job.title || 'your job'}"`,
      type: 'job',
      metadata: { job_id: jobId, application_id: application.id }
    });

    return success(res, application, 'Application submitted successfully', 201);
  } catch (err) {
    return error(res, 'Failed to submit application', 500, err.message);
  }
};

/**
 * GET /api/applications/job/:jobId
 * Get all applications for a job (client only)
 */
const getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;

    const { data: job } = await supabaseAdmin
      .from('jobs')
      .select('client_id')
      .eq('id', jobId)
      .single();

    if (!job) return error(res, 'Job not found', 404);
    if (job.client_id !== req.user.id) return error(res, 'Unauthorized', 403);

    const { data: applications, error: err } = await supabaseAdmin
      .from('job_applications')
      .select('*, profiles!job_applications_freelancer_id_fkey(full_name, username, avatar_url, skills, experience_level, bio)')
      .eq('job_id', jobId)
      .order('created_at', { ascending: false });

    if (err) return error(res, 'Failed to fetch applications', 500, err.message);
    return success(res, applications || []);
  } catch (err) {
    return error(res, 'Failed to fetch applications', 500, err.message);
  }
};

/**
 * GET /api/applications/my
 * Get authenticated freelancer's applications
 */
const getMyApplications = async (req, res) => {
  try {
    const { data: applications, error: err } = await supabaseAdmin
      .from('job_applications')
      .select('*, jobs(title, budget, currency, category, status, client_id, profiles!jobs_client_id_fkey(full_name, username))')
      .eq('freelancer_id', req.user.id)
      .order('created_at', { ascending: false });

    if (err) return error(res, 'Failed to fetch applications', 500, err.message);
    return success(res, applications || []);
  } catch (err) {
    return error(res, 'Failed to fetch applications', 500, err.message);
  }
};

/**
 * PATCH /api/applications/:id/status
 * Update application status (accept/reject by client, withdraw by freelancer)
 */
const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['accepted', 'rejected', 'withdrawn'].includes(status)) {
      return error(res, 'Invalid status. Must be accepted, rejected, or withdrawn', 400);
    }

    const { data: application } = await supabaseAdmin
      .from('job_applications')
      .select('*, jobs(client_id, title, budget, currency)')
      .eq('id', id)
      .single();

    if (!application) return error(res, 'Application not found', 404);

    const isClient = application.jobs.client_id === req.user.id;
    const isFreelancer = application.freelancer_id === req.user.id;

    if (status === 'withdrawn' && !isFreelancer) return error(res, 'Only the freelancer can withdraw', 403);
    if (['accepted', 'rejected'].includes(status) && !isClient) return error(res, 'Only the client can accept or reject', 403);

    const { data: updated, error: err } = await supabaseAdmin
      .from('job_applications')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (err) return error(res, 'Failed to update application', 500, err.message);

    // If accepted, create a project
    if (status === 'accepted') {
      const { data: project } = await supabaseAdmin
        .from('projects')
        .insert({
          job_id: application.job_id,
          application_id: id,
          client_id: application.jobs.client_id,
          freelancer_id: application.freelancer_id,
          agreed_budget: application.proposed_budget || application.jobs.budget,
          currency: application.jobs.currency || 'USD'
        })
        .select()
        .single();

      // Update job status
      await supabaseAdmin
        .from('jobs')
        .update({ status: 'in_progress' })
        .eq('id', application.job_id);

      // Notify the freelancer
      await supabaseAdmin.from('notifications').insert({
        user_id: application.freelancer_id,
        title: 'Application Accepted!',
        message: `Your application to "${application.jobs.title}" was accepted. A project has been created.`,
        type: 'success',
        metadata: { job_id: application.job_id, project_id: project?.id }
      });

      return success(res, { application: updated, project }, 'Application accepted and project created');
    }

    // Notify for other statuses
    const notifyUserId = isClient ? application.freelancer_id : application.jobs.client_id;
    await supabaseAdmin.from('notifications').insert({
      user_id: notifyUserId,
      title: `Application ${status}`,
      message: `Application for "${application.jobs.title}" has been ${status}.`,
      type: status === 'rejected' ? 'error' : 'info',
      metadata: { job_id: application.job_id, application_id: id }
    });

    return success(res, updated, `Application ${status} successfully`);
  } catch (err) {
    return error(res, 'Failed to update application', 500, err.message);
  }
};

module.exports = { applyToJob, getJobApplications, getMyApplications, updateApplicationStatus };

