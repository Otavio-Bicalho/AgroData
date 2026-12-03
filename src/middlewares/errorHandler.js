function errorHandler(err, req, res, next) {
  console.error('[Erro API Exportação e Importação]:', err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || 'Erro interno no servidor.',
    tela: 'Exportação e Importação'
  });
}

module.exports = errorHandler;
