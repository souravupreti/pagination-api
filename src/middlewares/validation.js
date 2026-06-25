const Joi = require('joi');

const validateSeed = (req, res, next) => {
  const schema = Joi.object({
    count: Joi.number().integer().min(1).max(1000000).default(200000),
  });

  const { error, value } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: { message: error.details[0].message } });
  }
  req.body = value;
  next();
};

const validateProductsQuery = (req, res, next) => {
  const schema = Joi.object({
    limit: Joi.number().integer().min(1).max(100).default(10),
    category: Joi.string().trim(),
    snapshot: Joi.date().iso(),
    cursorUpdatedAt: Joi.date().iso(),
    cursorId: Joi.string().regex(/^[0-9a-fA-F]{24}$/), // MongoDB ObjectId format
  });

  const { error, value } = schema.validate(req.query);
  if (error) {
    return res.status(400).json({ error: { message: error.details[0].message } });
  }
  req.query = value;
  next();
};

module.exports = {
  validateSeed,
  validateProductsQuery,
};
