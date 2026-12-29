-- Demo seed data - these are example records for demonstration
-- In production, use real authenticated user IDs

-- Note: These UUIDs must be replaced with real auth.users IDs after signup
-- Uncomment and run after creating demo accounts in Supabase Auth

/*
-- Demo client profile (replace with real auth user ID)
INSERT INTO profiles (id, full_name, username, role, bio, location, skills)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Demo Client',
  'democlient',
  'client',
  'Small business owner looking for digital services',
  'New York, USA',
  '["project management", "marketing"]'
) ON CONFLICT (id) DO NOTHING;

-- Demo student profile (replace with real auth user ID)
INSERT INTO profiles (id, full_name, username, role, bio, location, skills, experience_level)
VALUES (
  '00000000-0000-0000-0000-000000000002',
  'Demo Student',
  'demostudent',
  'student',
  'Computer science student eager to start earning',
  'Mumbai, India',
  '["HTML", "CSS", "JavaScript", "Python"]',
  'beginner'
) ON CONFLICT (id) DO NOTHING;

-- Demo jobs
INSERT INTO jobs (id, client_id, title, description, required_skills, budget, currency, estimated_duration, difficulty, category, deliverables, acceptance_criteria)
VALUES 
(
  uuid_generate_v4(),
  '00000000-0000-0000-0000-000000000001',
  'Build a Responsive Landing Page',
  'Create a modern, mobile-friendly landing page for my small bakery business. Should include hero section, about us, menu highlights, contact form, and Google Maps embed.',
  '["HTML", "CSS", "JavaScript", "Responsive Design"]',
  150.00, 'USD', '3-5 days', 'beginner', 'Web Development',
  '["Fully responsive HTML/CSS/JS landing page", "Contact form with basic validation", "Mobile-friendly navigation", "Google Maps embed"]',
  '["Page loads in under 3 seconds", "Works on mobile, tablet, desktop", "All sections complete", "Form validation works", "Cross-browser compatible"]'
),
(
  uuid_generate_v4(),
  '00000000-0000-0000-0000-000000000001',
  'Design Social Media Post Templates',
  'Need 5 Canva/Figma templates for Instagram posts for a fitness brand. Modern, energetic design with consistent branding.',
  '["Graphic Design", "Canva", "Figma", "Branding"]',
  80.00, 'USD', '2-3 days', 'beginner', 'Graphic Design',
  '["5 unique post templates", "Editable source files", "Color-consistent branding"]',
  '["All 5 templates delivered", "Consistent color scheme", "Editable in Canva or Figma", "High resolution exports"]'
),
(
  uuid_generate_v4(),
  '00000000-0000-0000-0000-000000000001',
  'Write 5 Product Descriptions',
  'Write compelling, SEO-friendly product descriptions for 5 handmade jewelry items. Each 150-200 words.',
  '["Content Writing", "SEO", "Copywriting"]',
  50.00, 'USD', '1-2 days', 'beginner', 'Content Writing',
  '["5 product descriptions", "Word document or Google Doc"]',
  '["Each 150-200 words", "SEO keywords included", "Engaging and professional tone", "No plagiarism"]'
),
(
  uuid_generate_v4(),
  '00000000-0000-0000-0000-000000000001',
  'Clean and Format Excel Spreadsheet Data',
  'I have a messy Excel file with 500 rows of customer data that needs cleaning: remove duplicates, fix formatting, standardize phone numbers and emails, sort by region.',
  '["Microsoft Excel", "Data Entry", "Data Cleaning"]',
  40.00, 'USD', '1 day', 'beginner', 'Data Entry',
  '["Cleaned Excel file", "Summary of changes made"]',
  '["No duplicate rows", "Consistent formatting", "Valid email/phone formats", "Sorted by region column"]'
),
(
  uuid_generate_v4(),
  '00000000-0000-0000-0000-000000000001',
  'Test Website for Bugs and UX Issues',
  'Manually test my e-commerce website across different browsers and devices. Document all bugs, broken links, and UX issues with screenshots.',
  '["Software Testing", "QA Testing", "Bug Reporting"]',
  60.00, 'USD', '2 days', 'beginner', 'Software Testing',
  '["Detailed bug report document", "Screenshots of each issue", "Browser/device compatibility matrix"]',
  '["Test on at least 3 browsers", "Test on mobile and desktop", "All bugs documented with steps to reproduce", "Screenshots included"]'
);
*/

SELECT 'Seed file ready. Uncomment after creating demo accounts.' as status;

