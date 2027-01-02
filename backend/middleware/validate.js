const validate = (schema, target = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[target]);
  if (!result.success) {
    const issues = result.error.issues || [];
    const firstMessage = issues[0]?.message || 'Validation failed';
    return res.status(400).json({
      message: firstMessage,
      errors: issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (target === 'body') {
    req.body = result.data;
  } else if (target === 'params') {
    req.params = result.data;
  } else if (target === 'query') {
    req.validatedQuery = result.data;
  }
  return next();
};

module.exports = validate;
