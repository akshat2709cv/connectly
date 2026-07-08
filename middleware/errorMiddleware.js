const notFound = (req, res) => {
  res.status(404).render('errors/404', { title: 'Page Not Found' });
};

const errorHandler = (err, req, res, next) => {
  console.error(err);
  const message = err.message || 'Something went wrong.';
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(err.status || 500).json({ ok: false, message });
  }
  res.status(err.status || 500).render('errors/500', {
    title: 'Server Error',
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong.' : message
  });
};

module.exports = { notFound, errorHandler };
