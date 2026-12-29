const { createOpenRouterClient, getModel } = require('../config/openrouter');
const { supabaseAdmin } = require('../config/supabase');

const isConfigured = () =>
  process.env.OPENROUTER_API_KEY &&
  process.env.OPENROUTER_API_KEY !== 'your_openrouter_api_key';

/**
 * Log AI activity to the database
 */
const logActivity = async (userId, action, inputData, outputData) => {
  try {
    if (!userId) return;
    await supabaseAdmin.from('ai_activity_logs').insert({
      user_id: userId,
      action,
      input_data: inputData,
      output_data: outputData
    });
  } catch (err) {
    console.error('Failed to log AI activity:', err.message);
  }
};

/**
 * Core chat completion — calls OpenRouter API
 */
const chat = async (messages, options = {}) => {
  if (!isConfigured()) {
    throw new Error('OpenRouter API key not configured');
  }

  const client = createOpenRouterClient();
  const response = await client.post('/chat/completions', {
    model: options.model || getModel(),
    messages,
    temperature: options.temperature ?? 0.7,
    max_tokens: options.max_tokens ?? 2000,
    response_format: options.json ? { type: 'json_object' } : undefined
  });

  return response.data.choices[0].message.content;
};

/**
 * Parse JSON safely from AI response
 */
const parseJSON = (text) => {
  if (!text) return null;
  try {
    // Strip markdown code fences if present
    const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    try {
      const objStart = text.indexOf('{');
      const objEnd = text.lastIndexOf('}');
      if (objStart !== -1 && objEnd > objStart) {
        return JSON.parse(text.substring(objStart, objEnd + 1));
      }
      const arrStart = text.indexOf('[');
      const arrEnd = text.lastIndexOf(']');
      if (arrStart !== -1 && arrEnd > arrStart) {
        return JSON.parse(text.substring(arrStart, arrEnd + 1));
      }
    } catch (e) {
      // ignore
    }
    return null;
  }
};

/**
 * Assess a user's skills and return structured analysis
 */
const assessSkills = async (userData, userId = null) => {
  const demoResponse = {
    skills_analyzed: userData.skills || ['HTML', 'CSS', 'JavaScript'],
    strengths: [
      { skill: 'HTML/CSS', level: 'intermediate', market_demand: 'high', earning_potential: '$25-60/hr' },
      { skill: 'JavaScript', level: 'beginner', market_demand: 'very high', earning_potential: '$30-80/hr' }
    ],
    skill_gaps: [
      { skill: 'React.js', priority: 'high', estimated_learning_time: '4-6 weeks', resources: ['freeCodeCamp', 'React docs'] },
      { skill: 'Node.js', priority: 'medium', estimated_learning_time: '3-4 weeks', resources: ['Node.js docs', 'The Odin Project'] }
    ],
    recommended_categories: ['Web Development', 'Frontend Development', 'UI/UX'],
    earning_strategy: {
      immediate_opportunities: ['Landing page design', 'HTML email templates', 'Website bug fixes'],
      short_term_goal: 'Build a portfolio with 3 projects and earn first $100 within 30 days',
      monthly_earning_estimate: '$200-500',
      top_platforms: ['Fiverr', 'Upwork', 'PeoplePerHour']
    },
    assessment_data: {
      overall_score: 62,
      readiness_level: 'emerging',
      recommended_experience_level: 'beginner',
      summary: 'You have a solid foundation in web fundamentals. Focus on JavaScript and a modern framework to significantly increase your earning potential.'
    }
  };

  if (!isConfigured()) {
    await logActivity(userId, 'assess_skills', { skills: userData.skills }, { demo: true, ...demoResponse });
    return { ...demoResponse, is_demo: true };
  }

  try {
    const prompt = `You are an expert freelancing career advisor. Analyze this user's skills and provide a comprehensive assessment.

User Profile:
- Skills: ${JSON.stringify(userData.skills || [])}
- Experience Level: ${userData.experience_level || 'beginner'}
- Weekly Availability: ${userData.weekly_availability || 10} hours
- Earning Goal: $${userData.earning_goal || 0}/month
- Preferred Categories: ${JSON.stringify(userData.preferred_categories || [])}
- Bio: ${userData.bio || 'Not provided'}
- Location: ${userData.location || 'Not provided'}

Return a JSON object with this exact structure:
{
  "skills_analyzed": ["array of skills found"],
  "strengths": [{"skill": "name", "level": "beginner|intermediate|advanced", "market_demand": "low|medium|high|very high", "earning_potential": "$X-Y/hr"}],
  "skill_gaps": [{"skill": "name", "priority": "low|medium|high", "estimated_learning_time": "X weeks", "resources": ["resource1"]}],
  "recommended_categories": ["category1"],
  "earning_strategy": {
    "immediate_opportunities": ["opportunity1"],
    "short_term_goal": "description",
    "monthly_earning_estimate": "$X-Y",
    "top_platforms": ["platform1"]
  },
  "assessment_data": {
    "overall_score": 0-100,
    "readiness_level": "emerging|developing|ready|expert",
    "recommended_experience_level": "beginner|intermediate|advanced|expert",
    "summary": "2-3 sentence summary"
  }
}`;

    const content = await chat(
      [{ role: 'user', content: prompt }],
      { json: true, temperature: 0.5, max_tokens: 2500 }
    );

    const parsed = parseJSON(content);
    if (!parsed) {
      throw new Error('Failed to parse AI response');
    }

    await logActivity(userId, 'assess_skills', { skills: userData.skills }, parsed);
    return parsed;
  } catch (err) {
    console.error('assessSkills error, using demo:', err.message);
    await logActivity(userId, 'assess_skills', { skills: userData.skills }, { demo: true, error: err.message });
    return { ...demoResponse, is_demo: true };
  }
};

/**
 * Generate a personalized learning roadmap
 */
const generateRoadmap = async (skillProfile, goals, userId = null) => {
  const demoResponse = {
    title: `${goals.target || 'Freelancing'} Roadmap`,
    description: 'A personalized 3-phase roadmap to launch your freelancing career',
    target_opportunity: goals.target || 'Web Development Freelancing',
    steps: [
      {
        id: 'step-1',
        phase: 1,
        title: 'Foundation Building',
        description: 'Strengthen core skills needed for your target niche',
        duration: '2 weeks',
        tasks: [
          'Complete HTML/CSS fundamentals refresher',
          'Build 2 practice projects (personal portfolio, landing page)',
          'Set up GitHub profile with your projects'
        ],
        resources: [
          { title: 'freeCodeCamp Responsive Web Design', url: 'https://www.freecodecamp.org', type: 'free' }
        ],
        milestone: 'Have a portfolio with 2 projects live on GitHub Pages'
      },
      {
        id: 'step-2',
        phase: 2,
        title: 'Platform Setup & First Clients',
        description: 'Create freelancing profiles and land your first jobs',
        duration: '2 weeks',
        tasks: [
          'Create Fiverr and Upwork profiles with professional bio',
          'Create 3 service offerings (gigs) with clear deliverables',
          'Apply to 5 beginner-friendly jobs per day',
          'Offer first project at reduced rate for testimonials'
        ],
        resources: [
          { title: 'Fiverr Learn - Freelancing Basics', url: 'https://learn.fiverr.com', type: 'free' }
        ],
        milestone: 'Land first paid project and receive a 5-star review'
      },
      {
        id: 'step-3',
        phase: 3,
        title: 'Scale & Specialize',
        description: 'Grow your income and develop a specialty',
        duration: '4 weeks',
        tasks: [
          'Learn React.js to increase earning potential',
          'Raise prices after first 3 reviews',
          'Build a niche specialty (e-commerce, portfolios, or SaaS)',
          'Start building repeat client relationships'
        ],
        resources: [
          { title: 'React Official Docs', url: 'https://react.dev', type: 'free' }
        ],
        milestone: 'Earn $500+ in a single month from freelancing'
      }
    ],
    estimated_completion: '8 weeks',
    expected_monthly_earning: '$300-800 by end of roadmap'
  };

  if (!isConfigured()) {
    await logActivity(userId, 'generate_roadmap', { goals }, { demo: true });
    return { ...demoResponse, is_demo: true };
  }

  try {
    const prompt = `You are an expert freelancing career coach. Create a detailed, actionable learning roadmap.

User Skills: ${JSON.stringify(skillProfile.skills || [])}
Experience Level: ${skillProfile.experience_level || 'beginner'}
Target Goal: ${goals.target || 'Start freelancing'}
Timeline: ${goals.timeline || '8 weeks'}
Weekly Hours Available: ${skillProfile.weekly_availability || 10}
Earning Goal: $${goals.earning_goal || 500}/month

Return a JSON object with this exact structure:
{
  "title": "Roadmap title",
  "description": "Brief description",
  "target_opportunity": "specific target",
  "steps": [
    {
      "id": "step-1",
      "phase": 1,
      "title": "Phase title",
      "description": "What this phase covers",
      "duration": "X weeks",
      "tasks": ["actionable task 1", "task 2"],
      "resources": [{"title": "Resource name", "url": "https://...", "type": "free|paid"}],
      "milestone": "Concrete achievement to verify completion"
    }
  ],
  "estimated_completion": "X weeks",
  "expected_monthly_earning": "$X-Y by end of roadmap"
}

Create 3-5 phases. Make tasks specific and achievable. Include real URLs for resources.`;

    const content = await chat(
      [{ role: 'user', content: prompt }],
      { json: true, temperature: 0.6, max_tokens: 3000 }
    );

    const parsed = parseJSON(content);
    if (!parsed) throw new Error('Failed to parse roadmap response');

    await logActivity(userId, 'generate_roadmap', { goals }, parsed);
    return parsed;
  } catch (err) {
    console.error('generateRoadmap error, using demo:', err.message);
    return { ...demoResponse, is_demo: true };
  }
};

/**
 * Match and score job opportunities for a user profile
 */
const matchOpportunities = async (userProfile, jobs, userId = null) => {
  if (!jobs || jobs.length === 0) return [];

  const demoScored = jobs.map((job, i) => ({
    ...job,
    match_score: Math.max(40, 95 - i * 10),
    match_reasons: [
      'Skills align with job requirements',
      'Experience level matches difficulty',
      'Budget fits your earning goals'
    ],
    improvement_tips: [
      'Highlight relevant portfolio projects in your proposal',
      'Mention specific tools listed in the job description'
    ]
  }));

  if (!isConfigured()) {
    await logActivity(userId, 'match_opportunities', { jobCount: jobs.length }, { demo: true });
    return demoScored;
  }

  try {
    const prompt = `You are an AI talent matcher. Score each job opportunity for this freelancer.

Freelancer Profile:
- Skills: ${JSON.stringify(userProfile.skills || [])}
- Experience Level: ${userProfile.experience_level || 'beginner'}
- Categories: ${JSON.stringify(userProfile.preferred_categories || [])}
- Bio: ${userProfile.bio || ''}

Jobs to Score (JSON array):
${JSON.stringify(jobs.map(j => ({ id: j.id, title: j.title, required_skills: j.required_skills, difficulty: j.difficulty, category: j.category, budget: j.budget })))}

Return a JSON array where each element has:
{
  "job_id": "the job id",
  "match_score": 0-100,
  "match_reasons": ["reason1", "reason2"],
  "improvement_tips": ["tip to improve chances"]
}`;

    const content = await chat(
      [{ role: 'user', content: prompt }],
      { json: true, temperature: 0.3, max_tokens: 2000 }
    );

    const parsed = parseJSON(content);
    if (!parsed || !Array.isArray(parsed)) throw new Error('Invalid match response');

    // Merge scores back into job objects
    const scoredJobs = jobs.map(job => {
      const score = parsed.find(s => s.job_id === job.id);
      return {
        ...job,
        match_score: score?.match_score || 50,
        match_reasons: score?.match_reasons || [],
        improvement_tips: score?.improvement_tips || []
      };
    });

    scoredJobs.sort((a, b) => b.match_score - a.match_score);
    await logActivity(userId, 'match_opportunities', { jobCount: jobs.length }, { scores: parsed });
    return scoredJobs;
  } catch (err) {
    console.error('matchOpportunities error, using demo:', err.message);
    return demoScored;
  }
};

/**
 * Generate a professional proposal for a job
 */
const generateProposal = async (job, userProfile, params = {}, userId = null) => {
  const demoProposal = {
    proposal: `Dear Client,

I'm excited to apply for "${job.title}". With my experience in ${(userProfile.skills || ['web development']).slice(0, 3).join(', ')}, I'm confident I can deliver exactly what you need.

**What I'll deliver:**
${(job.deliverables || ['Complete project as specified']).map(d => `• ${d}`).join('\n')}

**My approach:**
I'll start by thoroughly understanding your requirements, then build a clean, well-tested solution. I'll keep you updated at each milestone and welcome feedback throughout.

**Why choose me:**
• I take deadlines seriously and always deliver on time
• I provide clear communication throughout the project
• I include revisions until you're 100% satisfied

I'm available to start immediately and can complete this within ${job.estimated_duration || '3-5 days'}.

Looking forward to working with you!`,
    proposed_budget: job.budget,
    estimated_duration: job.estimated_duration || '3-5 days',
    key_points: [
      'Clear understanding of requirements',
      'Timely delivery with regular updates',
      'Revisions included until satisfaction'
    ]
  };

  if (!isConfigured()) {
    await logActivity(userId, 'generate_proposal', { jobId: job.id }, { demo: true });
    return { ...demoProposal, is_demo: true };
  }

  try {
    const prompt = `You are an expert freelancing proposal writer. Write a compelling, professional job proposal.

Job Details:
- Title: ${job.title}
- Description: ${job.description}
- Required Skills: ${JSON.stringify(job.required_skills || [])}
- Budget: $${job.budget}
- Duration: ${job.estimated_duration || 'flexible'}
- Deliverables: ${JSON.stringify(job.deliverables || [])}

Freelancer Profile:
- Skills: ${JSON.stringify(userProfile.skills || [])}
- Experience Level: ${userProfile.experience_level || 'beginner'}
- Bio: ${userProfile.bio || ''}

Tone preference: ${params.tone || 'professional and friendly'}
Length: ${params.length || 'medium'} (short=150 words, medium=250 words, long=400 words)

Return JSON with:
{
  "proposal": "The full proposal text with markdown formatting",
  "proposed_budget": number (suggest slight negotiation if appropriate),
  "estimated_duration": "X days",
  "key_points": ["strength1", "strength2", "strength3"]
}`;

    const content = await chat(
      [{ role: 'user', content: prompt }],
      { json: true, temperature: 0.7, max_tokens: 1500 }
    );

    const parsed = parseJSON(content);
    if (!parsed) throw new Error('Failed to parse proposal response');

    await logActivity(userId, 'generate_proposal', { jobId: job.id }, { success: true });
    return parsed;
  } catch (err) {
    console.error('generateProposal error, using demo:', err.message);
    return { ...demoProposal, is_demo: true };
  }
};

/**
 * Review and score a deliverable submission
 */
const reviewDeliverable = async (deliverable, criteria, userId = null) => {
  const demoReview = {
    score: 78,
    verdict: 'approved',
    summary: 'The deliverable meets the core requirements with good quality. Minor improvements could elevate it further.',
    strengths: [
      'Clear and well-organized submission',
      'Meets the primary acceptance criteria',
      'Professional presentation'
    ],
    improvements: [
      'Could add more documentation or comments',
      'Some edge cases could be handled better'
    ],
    criteria_scores: (criteria || ['Quality', 'Completeness', 'Timeliness']).map(c => ({
      criterion: c,
      score: Math.floor(Math.random() * 20) + 70,
      notes: 'Satisfactory'
    })),
    recommendation: 'Accept the deliverable with minor notes for future improvements.'
  };

  if (!isConfigured()) {
    await logActivity(userId, 'review_deliverable', { deliverableId: deliverable.id }, { demo: true });
    return { ...demoReview, is_demo: true };
  }

  try {
    const prompt = `You are an expert project reviewer. Evaluate this freelance deliverable objectively.

Deliverable Description: ${deliverable.description}
Submission URL/Notes: ${deliverable.submission_url || 'Not provided'}

Acceptance Criteria to evaluate:
${JSON.stringify(criteria || ['Quality', 'Completeness', 'Meets requirements'])}

Return JSON with:
{
  "score": 0-100,
  "verdict": "approved|revision_requested|rejected",
  "summary": "2-3 sentence overview",
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1"],
  "criteria_scores": [{"criterion": "name", "score": 0-100, "notes": "brief note"}],
  "recommendation": "Final recommendation to the client"
}

Be fair and constructive. Score 70+ for approved, 50-69 for revision, below 50 for rejected.`;

    const content = await chat(
      [{ role: 'user', content: prompt }],
      { json: true, temperature: 0.4, max_tokens: 1500 }
    );

    const parsed = parseJSON(content);
    if (!parsed) throw new Error('Failed to parse review response');

    await logActivity(userId, 'review_deliverable', { deliverableId: deliverable.id }, parsed);
    return parsed;
  } catch (err) {
    console.error('reviewDeliverable error, using demo:', err.message);
    return { ...demoReview, is_demo: true };
  }
};

/**
 * Conversational AI copilot for the platform
 */
const copilotChat = async (messages, userContext = {}, userId = null) => {
  const systemPrompt = `You are Skill2Earn AI Copilot, an expert freelancing assistant built into the Skill2Earn platform. 
  
Your role is to help freelancers succeed by:
- Advising on skill development and learning paths
- Helping craft winning proposals
- Providing pricing strategies
- Explaining platform features
- Motivating and coaching users

User Context:
- Name: ${userContext.full_name || 'Freelancer'}
- Skills: ${JSON.stringify(userContext.skills || [])}
- Experience Level: ${userContext.experience_level || 'beginner'}
- Role: ${userContext.role || 'student'}

Be encouraging, practical, and specific. Keep responses concise but actionable.`;

  const demoResponse = {
    message: "Hi! I'm your Skill2Earn AI Copilot. I'm here to help you succeed as a freelancer! I can help you with proposal writing, skill development advice, pricing strategies, and more. What would you like to work on today?",
    suggestions: [
      'Help me write a proposal',
      'What skills should I learn next?',
      'How should I price my services?',
      'Review my profile'
    ]
  };

  if (!isConfigured()) {
    return { ...demoResponse, is_demo: true };
  }

  try {
    const fullMessages = [
      { role: 'system', content: systemPrompt },
      ...messages
    ];

    const content = await chat(fullMessages, { temperature: 0.8, max_tokens: 1000 });
    await logActivity(userId, 'copilot_chat', { messageCount: messages.length }, { response_length: content.length });

    return { message: content, suggestions: [] };
  } catch (err) {
    console.error('copilotChat error:', err.message);
    return { ...demoResponse, is_demo: true };
  }
};

module.exports = {
  chat,
  assessSkills,
  generateRoadmap,
  matchOpportunities,
  generateProposal,
  reviewDeliverable,
  copilotChat
};

