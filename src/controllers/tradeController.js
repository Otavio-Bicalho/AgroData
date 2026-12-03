const tradeService = require('../services/tradeService');

async function getDashboard(req, res, next) {
  try {
    const periodo = req.query.periodo || 'Últimos 12 Meses';
    const regiao = req.query.regiao || 'Brasil';
    const payload = await tradeService.getExportacaoImportacaoDashboard({ periodo, regiao });
    res.status(200).json(payload);
  } catch (err) {
    next(err);
  }
}

async function getResumo(req, res, next) {
  try {
    const periodo = req.query.periodo || 'Últimos 12 Meses';
    const regiao = req.query.regiao || 'Brasil';
    const data = await tradeService.getExportacaoImportacaoDashboard({ periodo, regiao });
    res.status(200).json({
      tela: data.tela,
      dataAtualizacao: data.dataAtualizacao,
      filtros: data.filtros,
      resumoFinanceiro: data.resumoFinanceiro
    });
  } catch (err) {
    next(err);
  }
}

async function getDestinos(req, res, next) {
  try {
    const periodo = req.query.periodo || 'Últimos 12 Meses';
    const regiao = req.query.regiao || 'Brasil';
    const data = await tradeService.getExportacaoImportacaoDashboard({ periodo, regiao });
    res.status(200).json({
      tela: data.tela,
      filtros: data.filtros,
      principaisDestinos: data.principaisDestinos
    });
  } catch (err) {
    next(err);
  }
}

async function getProdutos(req, res, next) {
  try {
    const periodo = req.query.periodo || 'Últimos 12 Meses';
    const regiao = req.query.regiao || 'Brasil';
    const data = await tradeService.getExportacaoImportacaoDashboard({ periodo, regiao });
    res.status(200).json({
      tela: data.tela,
      filtros: data.filtros,
      produtosMaisExportados: data.produtosMaisExportados
    });
  } catch (err) {
    next(err);
  }
}

async function getSeriePeriodo(req, res, next) {
  try {
    const periodo = req.query.periodo || 'Últimos 12 Meses';
    const regiao = req.query.regiao || 'Brasil';
    const data = await tradeService.getExportacaoImportacaoDashboard({ periodo, regiao });
    res.status(200).json({
      tela: data.tela,
      filtros: data.filtros,
      exportacoesVsImportacoesPorPeriodo: data.exportacoesVsImportacoesPorPeriodo
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard,
  getResumo,
  getDestinos,
  getProdutos,
  getSeriePeriodo
};
