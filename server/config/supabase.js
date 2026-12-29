const { createClient } = require('@supabase/supabase-js');
const { createMockClient } = require('./supabaseMock');

const isRealSupabase = () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  return !!(url && url.startsWith('http') && url !== 'your_supabase_project_url' && key && key !== 'your_supabase_anon_key');
};

let supabase, supabaseAdmin, createUserClient;

if (isRealSupabase()) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey;

  createUserClient = (accessToken) => {
    return createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    });
  };

  supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  supabase = createClient(supabaseUrl, supabaseAnonKey);
} else {
  console.warn('⚠️  SUPABASE_URL not configured. Running in high-reliability Demo storage mode.');
  const mockClient = createMockClient();
  supabase = mockClient;
  supabaseAdmin = mockClient;
  createUserClient = () => mockClient;
}

module.exports = { supabase, supabaseAdmin, createUserClient, isRealSupabase };

