const success = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  });
};

const error = (res, message = 'An error occurred', statusCode = 500, details = null) => {
  const response = {
    success: false,
    error: message,
    timestamp: new Date().toISOString()
  };
  if (details && process.env.NODE_ENV === 'development') {
    response.details = details;
  }
  return res.status(statusCode).json(response);
};

const validationError = (res, errors) => {
  return res.status(422).json({
    success: false,
    error: 'Validation failed',
    errors,
    timestamp: new Date().toISOString()
  });
};

module.exports = { success, error, validationError };

