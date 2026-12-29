const { supabaseAdmin, isRealSupabase } = require('../config/supabase');
const { dbState, save } = require('../config/mockDb');
const { success, error } = require('../utils/response');
const { v4: uuidv4 } = require('uuid');

/**
 * POST /api/auth/register
 */
const register = async (req, res) => {
  try {
    const { email, password, full_name, username, role = 'student' } = req.body;
    if (!email || !password) {
      return error(res, 'Email and password are required', 400);
    }

    if (isRealSupabase()) {
      const { data, error: authError } = await supabaseAdmin.auth.signUp({
        email,
        password,
        options: {
          data: { full_name, username: username || email.split('@')[0], role }
        }
      });
      if (authError) return error(res, authError.message, 400);
      return success(res, { user: data.user, session: data.session }, 'Registration successful');
    }

    // Mock mode registration
    const existing = dbState.profiles.find(p => p.email === email);
    if (existing) {
      return error(res, 'User with this email already exists', 409);
    }

    const newId = uuidv4();
    const newProfile = {
      id: newId,
      email,
      full_name: full_name || email.split('@')[0],
      username: username || email.split('@')[0],
      role: role === 'client' ? 'client' : 'student',
      bio: '',
      location: '',
      portfolio_url: '',
      github_url: '',
      skills: [],
      experience_level: 'beginner',
      weekly_availability: 10,
      earning_goal: 0,
      is_public: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    dbState.profiles.push(newProfile);
    save();

    return success(res, {
      user: { id: newId, email, role: newProfile.role },
      token: newId,
      profile: newProfile
    }, 'Registration successful', 201);
  } catch (err) {
    return error(res, 'Registration failed', 500, err.message);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email) return error(res, 'Email is required', 400);

    if (isRealSupabase()) {
      const { data, error: authError } = await supabaseAdmin.auth.signInWithPassword({
        email,
        password
      });
      if (authError) return error(res, authError.message, 401);
      
      const { data: profile } = await supabaseAdmin.from('profiles').select('*').eq('id', data.user.id).single();
      return success(res, { user: data.user, token: data.session.access_token, profile }, 'Login successful');
    }

    // Mock mode login
    const profile = dbState.profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
    if (!profile) {
      return error(res, 'Invalid credentials', 401);
    }

    return success(res, {
      user: { id: profile.id, email: profile.email, role: profile.role },
      token: profile.id,
      profile
    }, 'Login successful');
  } catch (err) {
    return error(res, 'Login failed', 500, err.message);
  }
};

/**
 * POST /api/auth/demo-login
 * 1-click login for hackathon demo
 */
const demoLogin = async (req, res) => {
  try {
    const { role = 'student' } = req.body;
    const targetRole = role === 'client' ? 'client' : 'student';

    const profile = dbState.profiles.find(p => p.role === targetRole) || dbState.profiles[0];
    const token = targetRole === 'client' ? 'demo-token-client' : 'demo-token-student';

    return success(res, {
      user: { id: profile.id, email: profile.email, role: profile.role },
      token,
      profile
    }, `Logged in as demo ${targetRole}`);
  } catch (err) {
    return error(res, 'Demo login failed', 500, err.message);
  }
};

module.exports = { register, login, demoLogin };

