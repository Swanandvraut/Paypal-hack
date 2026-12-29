const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_FILE = path.join(__dirname, '../data/demo-db.json');

// Initial seed data
const initialData = {
  profiles: [
    {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'client@skill2earn.ai',
      full_name: 'Sarah Jenkins',
      username: 'sarah_ventures',
      avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      role: 'client',
      bio: 'E-commerce founder & digital product manager hiring talented beginners.',
      location: 'San Francisco, CA',
      portfolio_url: 'https://sarahventures.example.com',
      github_url: '',
      skills: ['Product Management', 'E-commerce', 'Marketing Strategy'],
      experience_level: 'expert',
      weekly_availability: 40,
      earning_goal: 0,
      is_public: true,
      created_at: new Date('2026-01-01').toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: '00000000-0000-0000-0000-000000000002',
      email: 'student@skill2earn.ai',
      full_name: 'Alex Rivera',
      username: 'alex_codes',
      avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      role: 'student',
      bio: '2nd year CS student eager to earn through real-world web development projects.',
      location: 'Austin, TX',
      portfolio_url: 'https://alex-rivera-portfolio.example.com',
      github_url: 'https://github.com/alexrivera-demo',
      skills: ['HTML', 'CSS', 'JavaScript', 'Responsive Design', 'Git'],
      experience_level: 'beginner',
      weekly_availability: 15,
      earning_goal: 500,
      is_public: true,
      created_at: new Date('2026-01-05').toISOString(),
      updated_at: new Date().toISOString()
    }
  ],
  jobs: [
    {
      id: 'job-001',
      client_id: '00000000-0000-0000-0000-000000000001',
      title: 'Build a Responsive Landing Page for Artisan Bakery',
      description: 'We need a clean, responsive single-page website for an artisan sourdough bakery. Needs a hero section with high-res food image showcase, an about section, menu highlights grid, contact form with client-side validation, and embedded Google Maps. Must look gorgeous on iPhone, Android, and Desktop browsers.',
      required_skills: ['HTML', 'CSS', 'JavaScript', 'Responsive Design'],
      budget: 150.00,
      currency: 'USD',
      estimated_duration: '3-5 days',
      difficulty: 'beginner',
      deadline: new Date(Date.now() + 7 * 86400000).toISOString(),
      deliverables: [
        'Complete responsive HTML5, CSS3, and JavaScript code',
        'Contact form with email format validation and success notification',
        'Mobile-friendly hamburger navigation and fast loading assets',
        'Cross-browser tested in Chrome, Safari, and Firefox'
      ],
      acceptance_criteria: [
        'Loads under 2.5 seconds on simulated 4G mobile',
        'Zero layout breaks between 360px and 1920px viewports',
        'Clean semantic HTML and well-commented CSS'
      ],
      category: 'Web Development',
      slots: 1,
      status: 'open',
      client: {
        full_name: 'Sarah Jenkins',
        username: 'sarah_ventures',
        avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
        location: 'San Francisco, CA'
      },
      created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'job-002',
      client_id: '00000000-0000-0000-0000-000000000001',
      title: 'Design 5 High-Converting Social Media Templates',
      description: 'Looking for an aspiring graphic designer to create 5 modern, energetic Instagram and LinkedIn post templates in Figma or Canva for a wellness brand. Must use our pastel color palette and include easily editable headline and CTA components.',
      required_skills: ['Graphic Design', 'Figma', 'Canva', 'Social Media'],
      budget: 80.00,
      currency: 'USD',
      estimated_duration: '2-3 days',
      difficulty: 'beginner',
      deadline: new Date(Date.now() + 5 * 86400000).toISOString(),
      deliverables: [
        '5 unique 1080x1080px square templates',
        'Figma / Canva editable share link with organized layers',
        'High-resolution PNG preview exports'
      ],
      acceptance_criteria: [
        'Adheres to wellness brand color palette',
        'Proper text hierarchy and typography contrast',
        'Easily editable photo placeholders'
      ],
      category: 'Graphic Design',
      slots: 1,
      status: 'open',
      client: {
        full_name: 'Sarah Jenkins',
        username: 'sarah_ventures',
        avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
        location: 'San Francisco, CA'
      },
      created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'job-003',
      client_id: '00000000-0000-0000-0000-000000000001',
      title: 'Comprehensive Website Bug & Usability Testing',
      description: 'Manually test our digital services marketplace checkout flow and mobile navigation. Document all functional bugs, broken links, UI alignment issues, and UX confusion points with reproduction steps and screenshots.',
      required_skills: ['QA Testing', 'Bug Reporting', 'Usability Testing'],
      budget: 65.00,
      currency: 'USD',
      estimated_duration: '1-2 days',
      difficulty: 'beginner',
      deadline: new Date(Date.now() + 4 * 86400000).toISOString(),
      deliverables: [
        'Structured spreadsheet or Markdown bug report',
        'Clear reproduction steps for each defect',
        'Device and browser compatibility matrix'
      ],
      acceptance_criteria: [
        'Tested on at least 2 desktop browsers and 1 mobile viewport',
        'Minimum of 8 thorough test cases executed'
      ],
      category: 'Software Testing',
      slots: 1,
      status: 'open',
      client: {
        full_name: 'Sarah Jenkins',
        username: 'sarah_ventures',
        avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
        location: 'San Francisco, CA'
      },
      created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'job-004',
      client_id: '00000000-0000-0000-0000-000000000001',
      title: 'Clean & Standardize 500-Row Customer Lead Spreadsheet',
      description: 'We have an exported CSV of customer leads with duplicate rows, inconsistent phone number formats, mismatched city/state capitalization, and missing postal codes. Need clean standardization in Google Sheets or Excel.',
      required_skills: ['Microsoft Excel', 'Data Cleaning', 'Spreadsheets'],
      budget: 45.00,
      currency: 'USD',
      estimated_duration: '1 day',
      difficulty: 'beginner',
      deadline: new Date(Date.now() + 3 * 86400000).toISOString(),
      deliverables: [
        'Clean, deduplicated Excel (.xlsx) and CSV files',
        'Summary log documenting total duplicates removed and fields standardized'
      ],
      acceptance_criteria: [
        'Zero duplicate email addresses',
        'Standardized E.164 or US phone format across all rows'
      ],
      category: 'Data Entry',
      slots: 1,
      status: 'open',
      client: {
        full_name: 'Sarah Jenkins',
        username: 'sarah_ventures',
        avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
        location: 'San Francisco, CA'
      },
      created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'job-005',
      client_id: '00000000-0000-0000-0000-000000000001',
      title: 'Write 5 SEO-Optimized Product Descriptions for Handmade Jewelry',
      description: 'Write engaging, story-driven product descriptions for 5 artisanal silver and gemstone jewelry pieces. Each description should be 150-200 words, include targeted SEO keywords, and clearly highlight craftsmanship and materials.',
      required_skills: ['Content Writing', 'SEO', 'Copywriting'],
      budget: 55.00,
      currency: 'USD',
      estimated_duration: '2 days',
      difficulty: 'beginner',
      deadline: new Date(Date.now() + 6 * 86400000).toISOString(),
      deliverables: [
        '5 polished product descriptions in Google Docs / Word',
        'Suggested meta title and meta description tag for each item'
      ],
      acceptance_criteria: [
        '100% original human-edited copy passing plagiarism check',
        'Includes material specs and care instructions'
      ],
      category: 'Content Writing',
      slots: 1,
      status: 'open',
      client: {
        full_name: 'Sarah Jenkins',
        username: 'sarah_ventures',
        avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
        location: 'San Francisco, CA'
      },
      created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
      updated_at: new Date().toISOString()
    }
  ],
  job_applications: [],
  projects: [],
  deliverables: [],
  roadmaps: [],
  roadmap_progress: [],
  transactions: [],
  reviews: [],
  notifications: [
    {
      id: 'notif-001',
      user_id: '00000000-0000-0000-0000-000000000002',
      title: 'Welcome to Skill2Earn AI! 🚀',
      message: 'Your profile is ready. Start by completing your AI Skill Assessment to unlock personalized jobs and roadmaps.',
      type: 'info',
      is_read: false,
      created_at: new Date().toISOString()
    }
  ],
  skill_assessments: [],
  ai_activity_logs: []
};

// Ensure data folder exists
const dataDir = path.dirname(DATA_FILE);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function loadDb() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error('Error loading demo-db.json, reinitializing:', err.message);
  }
  saveDb(initialData);
  return JSON.parse(JSON.stringify(initialData));
}

function saveDb(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving demo-db.json:', err.message);
  }
}

// In-memory data reference
let dbState = loadDb();

const getStore = (table) => {
  if (!dbState[table]) {
    dbState[table] = [];
  }
  return dbState[table];
};

module.exports = {
  dbState,
  getStore,
  save: () => saveDb(dbState),
  reset: () => {
    dbState = JSON.parse(JSON.stringify(initialData));
    saveDb(dbState);
    return dbState;
  }
};

