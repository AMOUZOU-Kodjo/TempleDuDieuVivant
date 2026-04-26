export const notFound = (req, res) => {
  res.status(404).json({ message: 'Ressource introuvable.' });
};

export const errorHandler = (error, req, res, next) => {
  console.error(error);
  const status = error.status || 500;
  res.status(status).json({
    message: error.message || 'Erreur interne du serveur.',
  });
};
