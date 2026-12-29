const { supabaseAdmin } = require('../config/supabase');
const { success, error } = require('../utils/response');
const aiService = require('../services/openrouter.service');

/**
 * GET /api/roadmaps
 * Get all roadmaps for the authenticated user
 */
const getMyRoadmaps = async (req, res) => {
  try {
    const { data: roadmaps, error: err } = await supabaseAdmin
      .from('roadmaps')
      .select('*, roadmap_progress(*)')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (err) return error(res, 'Failed to fetch roadmaps', 500, err.message);
    return success(res, roadmaps || []);
  } catch (err) {
    return error(res, 'Failed to fetch roadmaps', 500, err.message);
  }
};

/**
 * GET /api/roadmaps/:id
 * Get a specific roadmap
 */
const getRoadmap = async (req, res) => {
  try {
    const { data: roadmap, error: err } = await supabaseAdmin
      .from('roadmaps')
      .select('*, roadmap_progress(*)')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .single();

    if (err || !roadmap) return error(res, 'Roadmap not found', 404);
    return success(res, roadmap);
  } catch (err) {
    return error(res, 'Failed to fetch roadmap', 500, err.message);
  }
};

/**
 * POST /api/roadmaps/generate
 * Generate an AI-powered roadmap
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

    // Save the roadmap to the database
    const { data: roadmap, error: dbErr } = await supabaseAdmin
      .from('roadmaps')
      .insert({
        user_id: req.user.id,
        title: roadmapData.title || `${target} Roadmap`,
        description: roadmapData.description || '',
        target_opportunity: target,
        steps: roadmapData.steps || []
      })
      .select()
      .single();

    if (dbErr) return error(res, 'Failed to save roadmap', 500, dbErr.message);

    return success(res, { ...roadmap, ai_data: roadmapData }, 'Roadmap generated successfully', 201);
  } catch (err) {
    return error(res, 'Failed to generate roadmap', 500, err.message);
  }
};

/**
 * POST /api/roadmaps
 * Create a roadmap manually
 */
const createRoadmap = async (req, res) => {
  try {
    const { title, description, target_opportunity, steps } = req.body;

    if (!title) return error(res, 'title is required', 400);

    const { data: roadmap, error: err } = await supabaseAdmin
      .from('roadmaps')
      .insert({
        user_id: req.user.id,
        title,
        description,
        target_opportunity,
        steps: steps || []
      })
      .select()
      .single();

    if (err) return error(res, 'Failed to create roadmap', 500, err.message);
    return success(res, roadmap, 'Roadmap created', 201);
  } catch (err) {
    return error(res, 'Failed to create roadmap', 500, err.message);
  }
};

/**
 * PATCH /api/roadmaps/:id/step/:stepId
 * Mark a roadmap step as complete or incomplete
 */
const updateStepProgress = async (req, res) => {
  try {
    const { id, stepId } = req.params;
    const { completed } = req.body;

    // Verify ownership
    const { data: roadmap } = await supabaseAdmin
      .from('roadmaps')
      .select('id, user_id, steps')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (!roadmap) return error(res, 'Roadmap not found', 404);

    // Upsert progress record
    const { data: progressRecord, error: err } = await supabaseAdmin
      .from('roadmap_progress')
      .upsert({
        roadmap_id: id,
        step_id: stepId,
        completed: !!completed,
        completed_at: completed ? new Date().toISOString() : null
      }, { onConflict: 'roadmap_id,step_id' })
      .select()
      .single();

    if (err) return error(res, 'Failed to update progress', 500, err.message);

    // Recalculate overall progress
    const { data: allProgress } = await supabaseAdmin
      .from('roadmap_progress')
      .select('completed')
      .eq('roadmap_id', id);

    const totalSteps = roadmap.steps?.length || 0;
    const completedSteps = (allProgress || []).filter(p => p.completed).length;
    const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

    await supabaseAdmin
      .from('roadmaps')
      .update({
        progress: progressPct,
        status: progressPct === 100 ? 'completed' : 'active',
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    return success(res, { progress: progressRecord, overall_progress: progressPct });
  } catch (err) {
    return error(res, 'Failed to update step progress', 500, err.message);
  }
};

/**
 * DELETE /api/roadmaps/:id
 * Delete a roadmap
 */
const deleteRoadmap = async (req, res) => {
  try {
    const { error: err } = await supabaseAdmin
      .from('roadmaps')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (err) return error(res, 'Failed to delete roadmap', 500, err.message);
    return success(res, null, 'Roadmap deleted');
  } catch (err) {
    return error(res, 'Failed to delete roadmap', 500, err.message);
  }
};

module.exports = { getMyRoadmaps, getRoadmap, generateRoadmap, createRoadmap, updateStepProgress, deleteRoadmap };

