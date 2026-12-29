const { supabaseAdmin } = require('../config/supabase');
const { success, error } = require('../utils/response');

/**
 * GET /api/projects
 * Get all projects for the authenticated user
 */
const getMyProjects = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    let query = supabaseAdmin
      .from('projects')
      .select(`
        *,
        jobs(title, category, description),
        client:profiles!projects_client_id_fkey(full_name, username, avatar_url),
        freelancer:profiles!projects_freelancer_id_fkey(full_name, username, avatar_url)
      `)
      .or(`client_id.eq.${userId},freelancer_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (status) query = query.eq('status', status);

    const { data: projects, error: err } = await query;
    if (err) return error(res, 'Failed to fetch projects', 500, err.message);

    return success(res, projects || []);
  } catch (err) {
    return error(res, 'Failed to fetch projects', 500, err.message);
  }
};

/**
 * GET /api/projects/:id
 * Get a single project by ID
 */
const getProject = async (req, res) => {
  try {
    const { data: project, error: err } = await supabaseAdmin
      .from('projects')
      .select(`
        *,
        jobs(title, category, description, required_skills, deliverables, acceptance_criteria),
        client:profiles!projects_client_id_fkey(full_name, username, avatar_url, location),
        freelancer:profiles!projects_freelancer_id_fkey(full_name, username, avatar_url, skills, experience_level),
        deliverables(*)
      `)
      .eq('id', req.params.id)
      .single();

    if (err || !project) return error(res, 'Project not found', 404);

    // Only participants can view
    if (project.client_id !== req.user.id && project.freelancer_id !== req.user.id) {
      return error(res, 'Unauthorized', 403);
    }

    return success(res, project);
  } catch (err) {
    return error(res, 'Failed to fetch project', 500, err.message);
  }
};

/**
 * PATCH /api/projects/:id/status
 * Update project status
 */
const updateProjectStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['active', 'completed', 'cancelled', 'disputed', 'pending_payment'];

    if (!validStatuses.includes(status)) {
      return error(res, `Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
    }

    const { data: project } = await supabaseAdmin
      .from('projects')
      .select('client_id, freelancer_id, status, agreed_budget, currency, job_id')
      .eq('id', req.params.id)
      .single();

    if (!project) return error(res, 'Project not found', 404);
    if (project.client_id !== req.user.id && project.freelancer_id !== req.user.id) {
      return error(res, 'Unauthorized', 403);
    }

    const updates = {
      status,
      updated_at: new Date().toISOString(),
      ...(status === 'completed' ? { completed_at: new Date().toISOString() } : {})
    };

    const { data: updated, error: err } = await supabaseAdmin
      .from('projects')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (err) return error(res, 'Failed to update project', 500, err.message);

    // Update job status when project is completed or cancelled
    if (status === 'completed') {
      await supabaseAdmin.from('jobs').update({ status: 'completed' }).eq('id', project.job_id);
    } else if (status === 'cancelled') {
      await supabaseAdmin.from('jobs').update({ status: 'cancelled' }).eq('id', project.job_id);
    }

    // Notify the other party
    const notifyUserId = req.user.id === project.client_id ? project.freelancer_id : project.client_id;
    await supabaseAdmin.from('notifications').insert({
      user_id: notifyUserId,
      title: `Project ${status}`,
      message: `The project status has been updated to "${status}".`,
      type: status === 'completed' ? 'success' : status === 'cancelled' ? 'error' : 'info',
      metadata: { project_id: req.params.id }
    });

    return success(res, updated, `Project status updated to ${status}`);
  } catch (err) {
    return error(res, 'Failed to update project status', 500, err.message);
  }
};

/**
 * POST /api/projects/:id/review
 * Leave a review for a completed project
 */
const leaveReview = async (req, res) => {
  try {
    const { rating, feedback } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return error(res, 'Rating must be between 1 and 5', 400);
    }

    const { data: project } = await supabaseAdmin
      .from('projects')
      .select('client_id, freelancer_id, status')
      .eq('id', req.params.id)
      .single();

    if (!project) return error(res, 'Project not found', 404);
    if (project.status !== 'completed') return error(res, 'Can only review completed projects', 400);
    if (project.client_id !== req.user.id && project.freelancer_id !== req.user.id) {
      return error(res, 'Unauthorized', 403);
    }

    const revieweeId = req.user.id === project.client_id ? project.freelancer_id : project.client_id;

    const { data: review, error: err } = await supabaseAdmin
      .from('reviews')
      .insert({
        project_id: req.params.id,
        reviewer_id: req.user.id,
        reviewee_id: revieweeId,
        rating: parseInt(rating),
        feedback
      })
      .select()
      .single();

    if (err) {
      if (err.code === '23505') return error(res, 'You have already reviewed this project', 409);
      return error(res, 'Failed to submit review', 500, err.message);
    }

    await supabaseAdmin.from('notifications').insert({
      user_id: revieweeId,
      title: 'New Review Received',
      message: `You received a ${rating}-star review!`,
      type: 'review',
      metadata: { project_id: req.params.id, review_id: review.id }
    });

    return success(res, review, 'Review submitted successfully', 201);
  } catch (err) {
    return error(res, 'Failed to submit review', 500, err.message);
  }
};

module.exports = { getMyProjects, getProject, updateProjectStatus, leaveReview };

