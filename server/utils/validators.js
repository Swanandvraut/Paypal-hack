const Joi = require('joi');

const profileSchema = Joi.object({
  full_name: Joi.string().min(2).max(100),
  username: Joi.string().alphanum().min(3).max(30),
  bio: Joi.string().max(500),
  location: Joi.string().max(100),
  portfolio_url: Joi.string().uri().allow('', null),
  github_url: Joi.string().uri().allow('', null),
  skills: Joi.array().items(Joi.string()),
  experience_level: Joi.string().valid('beginner', 'intermediate', 'advanced', 'expert'),
  weekly_availability: Joi.number().integer().min(1).max(168),
  earning_goal: Joi.number().min(0),
  preferred_categories: Joi.array().items(Joi.string()),
  is_public: Joi.boolean()
});

const jobSchema = Joi.object({
  title: Joi.string().min(5).max(200).required(),
  description: Joi.string().min(20).max(5000).required(),
  required_skills: Joi.array().items(Joi.string()).min(1).required(),
  budget: Joi.number().positive().required(),
  currency: Joi.string().length(3).default('USD'),
  estimated_duration: Joi.string().max(100),
  difficulty: Joi.string().valid('beginner', 'intermediate', 'advanced', 'expert').default('beginner'),
  deadline: Joi.date().iso().min('now'),
  deliverables: Joi.array().items(Joi.string()),
  acceptance_criteria: Joi.array().items(Joi.string()),
  category: Joi.string().max(100),
  slots: Joi.number().integer().min(1).max(100).default(1)
});

const applicationSchema = Joi.object({
  proposal: Joi.string().min(50).max(3000).required(),
  proposed_budget: Joi.number().positive(),
  estimated_duration: Joi.string().max(100)
});

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
      return res.status(422).json({
        success: false,
        error: 'Validation failed',
        errors: error.details.map(d => ({ field: d.path.join('.'), message: d.message }))
      });
    }
    req.body = value;
    next();
  };
};

module.exports = { profileSchema, jobSchema, applicationSchema, validate };

