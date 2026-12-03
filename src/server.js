const app = require('./app');
const config = require('./config/env');

app.listen(config.port, () => {
  console.log(`AgroData rodando em http://localhost:${config.port}`);
  console.log(`Tela Exportação e Importação: http://localhost:${config.port}/`);
  console.log(`API Back-end: http://localhost:${config.port}/api/exportacao-importacao`);
});
