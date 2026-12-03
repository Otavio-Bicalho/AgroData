const fs = require('fs');
const path = require('path');
const config = require('../config/env');

const DATA_PATH = path.join(__dirname, '..', 'data', 'exportacao-importacao.json');

function loadBaseData() {
  const raw = fs.readFileSync(DATA_PATH, 'utf-8');
  return JSON.parse(raw);
}

function formatUsdFob(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return '-';
  }
  return Math.round(value).toLocaleString('pt-BR');
}

async function fetchExternalTradeData({ periodo, regiao }) {
  if (!config.externalTradeApiUrl) {
    return null;
  }

  const url = new URL(config.externalTradeApiUrl);
  if (periodo) url.searchParams.set('periodo', periodo);
  if (regiao) url.searchParams.set('regiao', regiao);

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`Falha ao consultar API externa (${response.status})`);
  }
  return response.json();
}

async function getExportacaoImportacaoDashboard({ periodo = 'Últimos 12 Meses', regiao = 'Brasil' }) {
  const base = loadBaseData();
  const externalData = await fetchExternalTradeData({ periodo, regiao });

  const principaisDestinos = Array.isArray(externalData?.principaisDestinos)
    ? externalData.principaisDestinos.map((item) => ({
        destino: item.destino ?? 'China',
        maisVendidos: item.maisVendidos ?? 'Soja',
        valorUsdFob: item.valorUsdFob ?? 40966999558,
        valorUsdFobFormatado:
          item.valorUsdFobFormatado ?? formatUsdFob(item.valorUsdFob ?? 40966999558)
      }))
    : base.principaisDestinos;

  const produtosMaisExportados = Array.isArray(externalData?.produtosMaisExportados)
    ? externalData.produtosMaisExportados
    : base.produtosMaisExportados;

  const seriePeriodo = Array.isArray(externalData?.exportacoesVsImportacoesPorPeriodo)
    ? externalData.exportacoesVsImportacoesPorPeriodo
    : base.exportacoesVsImportacoesPorPeriodo;

  return {
    tela: 'Exportação e Importação',
    breadcrumb: 'Dashboard / Economia e Mercado / Exportação e Importação',
    filtros: {
      periodo,
      regiao
    },
    dataAtualizacao: externalData?.dataAtualizacao || base.dataAtualizacao,
    resumoFinanceiro: {
      moedaReferencia: 'R$',
      baseCambio: 'USD/BRL',
      exportacao: {
        label: 'Exportação',
        valorBrl: externalData?.resumoFinanceiro?.exportacao?.valorBrl ?? null,
        valorExibido: externalData?.resumoFinanceiro?.exportacao?.valorExibido ?? '-',
        subtitulo: 'USD/BRL'
      },
      importacao: {
        label: 'Importação',
        valorBrl: externalData?.resumoFinanceiro?.importacao?.valorBrl ?? null,
        valorExibido: externalData?.resumoFinanceiro?.importacao?.valorExibido ?? '-',
        subtitulo: 'USD/BRL'
      },
      saldoComercial: {
        label: 'Saldo Comercial',
        valorBrl: externalData?.resumoFinanceiro?.saldoComercial?.valorBrl ?? null,
        valorExibido: externalData?.resumoFinanceiro?.saldoComercial?.valorExibido ?? '-',
        subtitulo: 'USD/BRL'
      }
    },
    principaisDestinos,
    produtosMaisExportados,
    exportacoesVsImportacoesPorPeriodo: seriePeriodo,
    fonteExternaAtiva: Boolean(config.externalTradeApiUrl)
  };
}

module.exports = {
  getExportacaoImportacaoDashboard
};
