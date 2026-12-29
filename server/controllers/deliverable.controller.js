const { supabaseAdmin } = require('../config/supabase');
const { success, error } = require('../utils/response');
const aiService = require('../services/openrouter.service');

/**
 * POST /api/deliverables
 * Submit a deliverable for a project
 */
const submitDeliverable = async (req, res) => {
  try {
    const { project_id, description, file_urls, submission_url } = req.body;

    if (!project_id || !description) {
      return error(res, 'project_id and description are required', 400);
    }

    // Verify freelancer is part of project
    const { data: project } = await supabaseAdmin
      .from('projects')
      .select('id, freelancer_id, client_id, status, jobs(acceptance_criteria)')
      .eq('id', project_id)
      .single();

    if (!project) return error(res, 'Project not found', 404);
    if (project.freelancer_id !== req.user.id) return error(res, 'Only the freelancer can submit deliverables', 403);
    if (project.status !== 'active') return error(res, 'Project is not active', 400);

    // Insert deliverable
    const { data: deliverable, error: err } = await supabaseAdmin
      .from('deliverables')
      .insert({
        project_id,
        submitted_by: req.user.id,
        description,
        file_urls: file_urls || [],
        submission_url: submission_url || null
      })
      .select()
      .single();

    if (err) return error(res, 'Failed to submit deliverable', 500, err.message);

    // Trigger AI review in the background
    const criteria = project.jobs?.acceptance_criteria || [];
    try {
      const aiReview = await aiService.reviewDeliverable(
        { id: deliverable.id, description, submission_url },
        criteria,
        req.user.id
      );

      await supabaseAdmin
        .from('deliverables')
        .update({
          ai_review: aiReview,
          ai_score: aiReview.score || null
        })
        .eq('id', deliverable.id);

      deliverable.ai_review = aiReview;
      deliverable.ai_score = aiReview.score;
    } catch (aiErr) {
      console.error('AI review failed:', aiErr.message);
    }

    // Notify client
    await supabaseAdmin.from('notifications').insert({
      user_id: project.client_id,
      title: 'New Deliverable Submitted',
      message: 'The freelancer has submitted a deliverable for review.',
      type: 'info',
      metadata: { project_id, deliverable_id: deliverable.id }
    });

    return success(res, deliverable, 'Deliverable submitted successfully', 201);
  } catch (err) {
    return error(res, 'Failed to submit deliverable', 500, err.message);
  }
};

/**
 * GET /api/deliverables/project/:projectId
 * Get all deliverables for a project
 */
const getProjectDeliverables = async (req, res) => {
  try {
    const { projectId } = req.params;

    const { data: project } = await supabaseAdmin
      .from('projects')
      .select('client_id, freelancer_id')
      .eq('id', projectId)
      .single();

    if (!project) return error(res, 'Project not found', 404);
    if (project.client_id !== req.user.id && project.freelancer_id !== req.user.id) {
      return error(res, 'Unauthorized', 403);
    }

    const { data: deliverables, error: err } = await supabaseAdmin
      .from('deliverables')
      .select('*')
      .eq('project_id', projectId)
      .order('submitted_at', { ascending: false });

    if (err) return error(res, 'Failed to fetch deliverables', 500, err.message);
    return success(res, deliverables || []);
  } catch (err) {
    return error(res, 'Failed to fetch deliverables', 500, err.message);
  }
};

/**
 * PATCH /api/deliverables/:id/review
 * Client reviews a deliverable (approve/request revision/reject)
 */
const reviewDeliverable = async (req, res) => {
  try {
    const { status, client_feedback } = req.body;
    const validStatuses = ['approved', 'revision_requested', 'rejected'];

    if (!validStatuses.includes(status)) {
      return error(res, `Status must be one of: ${validStatuses.join(', ')}`, 400);
    }

    const { data: deliverable } = await supabaseAdmin
      .from('deliverables')
      .select('*, projects(client_id, freelancer_id)')
      .eq('id', req.params.id)
      .single();

    if (!deliverable) return error(res, 'Deliverable not found', 404);
    if (deliverable.projects.client_id !== req.user.id) return error(res, 'Only the client can review deliverables', 403);

    const { data: updated, error: err } = await supabaseAdmin
      .from('deliverables')
      .update({
        status,
        client_feedback,
        reviewed_at: new Date().toISOString()
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (err) return error(res, 'Failed to update deliverable', 500, err.message);

    // Notify freelancer
    await supabaseAdmin.from('notifications').insert({
      user_id: deliverable.projects.freelancer_id,
      title: `Deliverable ${status.replace('_', ' ')}`,
      message: client_feedback
        ? `Client feedback: ${client_feedback.substring(0, 100)}`
        : `Your deliverable has been ${status.replace('_', ' ')}.`,
      type: status === 'approved' ? 'success' : status === 'rejected' ? 'error' : 'warning',
      metadata: { deliverable_id: req.params.id, project_id: deliverable.project_id }
    });

    return success(res, updated, `Deliverable ${status.replace('_', ' ')} successfully`);
  } catch (err) {
    return error(res, 'Failed to review deliverable', 500, err.message);
  }
};

module.exports = { submitDeliverable, getProjectDeliverables, reviewDeliverable };

