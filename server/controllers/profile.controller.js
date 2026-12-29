const { supabaseAdmin } = require('../config/supabase');
const { success, error } = require('../utils/response');
const { profileSchema, validate } = require('../utils/validators');

/**
 * GET /api/profile
 * Get the authenticated user's profile
 */
const getMyProfile = async (req, res) => {
  try {
    const { data: profile, error: err } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', req.user.id)
      .single();

    if (err) return error(res, 'Profile not found', 404);
    return success(res, profile);
  } catch (err) {
    return error(res, 'Failed to fetch profile', 500, err.message);
  }
};

/**
 * GET /api/profile/:username
 * Get a public profile by username
 */
const getPublicProfile = async (req, res) => {
  try {
    const { username } = req.params;
    const { data: profile, error: err } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, username, avatar_url, role, bio, location, portfolio_url, github_url, skills, experience_level, is_public, created_at')
      .eq('username', username)
      .eq('is_public', true)
      .single();

    if (err || !profile) return error(res, 'Profile not found', 404);
    return success(res, profile);
  } catch (err) {
    return error(res, 'Failed to fetch profile', 500, err.message);
  }
};

/**
 * PUT /api/profile
 * Update authenticated user's profile
 */
const updateProfile = async (req, res) => {
  try {
    const { error: validErr, value } = profileSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (validErr) {
      return res.status(422).json({
        success: false,
        error: 'Validation failed',
        errors: validErr.details.map(d => ({ field: d.path.join('.'), message: d.message }))
      });
    }

    // Check username uniqueness if being changed
    if (value.username) {
      const { data: existing } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .eq('username', value.username)
        .neq('id', req.user.id)
        .single();

      if (existing) return error(res, 'Username already taken', 409);
    }

    const { data: profile, error: err } = await supabaseAdmin
      .from('profiles')
      .update({ ...value, updated_at: new Date().toISOString() })
      .eq('id', req.user.id)
      .select()
      .single();

    if (err) return error(res, 'Failed to update profile', 500, err.message);
    return success(res, profile, 'Profile updated successfully');
  } catch (err) {
    return error(res, 'Failed to update profile', 500, err.message);
  }
};

/**
 * GET /api/profile/stats
 * Get user stats (projects completed, earnings, ratings)
 */
const getMyStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const [projectsResult, earningsResult, reviewsResult, applicationsResult] = await Promise.all([
      supabaseAdmin.from('projects').select('id, status').eq('freelancer_id', userId),
      supabaseAdmin.from('transactions').select('amount').eq('payee_id', userId).eq('status', 'completed'),
      supabaseAdmin.from('reviews').select('rating').eq('reviewee_id', userId),
      supabaseAdmin.from('job_applications').select('id, status').eq('freelancer_id', userId)
    ]);

    const projects = projectsResult.data || [];
    const transactions = earningsResult.data || [];
    const reviews = reviewsResult.data || [];
    const applications = applicationsResult.data || [];

    const totalEarnings = transactions.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    return success(res, {
      projects_completed: projects.filter(p => p.status === 'completed').length,
      projects_active: projects.filter(p => p.status === 'active').length,
      total_earnings: totalEarnings.toFixed(2),
      average_rating: parseFloat(avgRating.toFixed(1)),
      total_reviews: reviews.length,
      applications_sent: applications.length,
      applications_accepted: applications.filter(a => a.status === 'accepted').length
    });
  } catch (err) {
    return error(res, 'Failed to fetch stats', 500, err.message);
  }
};

module.exports = { getMyProfile, getPublicProfile, updateProfile, getMyStats };

