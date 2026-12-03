const path = require('path');
const express = require('express');
const cors = require('cors');
const requestLogger = require('./middlewares/requestLogger');
const errorHandler = require('./middlewares/errorHandler');
const tradeRoutes = require('./routes/tradeRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Serve o front-end estático (HTML, CSS e JS)
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    servico: 'agrodata-exportacao-importacao-completo',
    tela: 'Exportação e Importação'
  });
});

app.use('/api/exportacao-importacao', tradeRoutes);

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return next();
  }
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.use((req, res) => {
  res.status(404).json({
    error: 'Rota não encontrada.',
    caminho: req.originalUrl
  });
});

app.use(errorHandler);

module.exports = app;
