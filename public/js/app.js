const FALLBACK_DATA = {
  tela: 'Exportação e Importação',
  breadcrumb: 'Dashboard / Economia e Mercado / Exportação e Importação',
  dataAtualizacao: '17/09/2026',
  resumoFinanceiro: {
    exportacao: { valorExibido: '-' },
    importacao: { valorExibido: '-' },
    saldoComercial: { valorExibido: '-' }
  },
  principaisDestinos: [
    { destino: 'China', maisVendidos: 'Soja', valorUsdFobFormatado: '40.966.999.558' },
    { destino: 'China', maisVendidos: 'Soja', valorUsdFobFormatado: '40.966.999.558' },
    { destino: 'China', maisVendidos: 'Soja', valorUsdFobFormatado: '40.966.999.558' }
  ],
  produtosMaisExportados: [
    { produto: 'Soja', percentual: 87, destaque: true },
    { produto: 'Carnes', percentual: 57, destaque: false },
    { produto: 'Café', percentual: 37, destaque: false },
    { produto: 'Celulose', percentual: 7, destaque: false }
  ],
  exportacoesVsImportacoesPorPeriodo: [
    { mes: 'Jan', exportacao: 63, importacao: 17 },
    { mes: 'Fev', exportacao: 64, importacao: 18 },
    { mes: 'Mar', exportacao: 88, importacao: 22 },
    { mes: 'Abr', exportacao: 60, importacao: 15 },
    { mes: 'Mai', exportacao: 68, importacao: 18 },
    { mes: 'Jun', exportacao: 65, importacao: 17 },
    { mes: 'Jul', exportacao: 76, importacao: 20 },
    { mes: 'Agt', exportacao: 71, importacao: 18 },
    { mes: 'Set', exportacao: 89, importacao: 23 },
    { mes: 'Out', exportacao: 81, importacao: 21 }
  ]
};

function renderDestinos(destinos) {
  const tbody = document.getElementById('destinos-tbody');
  if (!tbody || !Array.isArray(destinos)) return;

  tbody.innerHTML = destinos
    .map(
      (item) => `
      <tr>
        <td>${item.destino}</td>
        <td>${item.maisVendidos}</td>
        <td>${item.valorUsdFobFormatado}</td>
      </tr>
    `
    )
    .join('');
}

function renderProdutos(produtos) {
  const container = document.getElementById('produtos-list');
  if (!container || !Array.isArray(produtos)) return;

  container.innerHTML = produtos
    .map((item, idx) => {
      const fillClass = item.destaque || idx === 0 ? 'primary' : 'secondary';
      return `
        <div class="product-row">
          <div class="product-meta">
            <span class="product-name">${item.produto}</span>
            <span class="product-pct">${item.percentual}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${fillClass}" style="width: ${item.percentual}%;"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderChart(serie) {
  const container = document.getElementById('chart-bars');
  if (!container || !Array.isArray(serie)) return;

  const maxValue = Math.max(...serie.map((d) => Math.max(d.exportacao, d.importacao)), 100);

  container.innerHTML = serie
    .map((item) => {
      const expPct = Math.round((item.exportacao / maxValue) * 100);
      const impPct = Math.round((item.importacao / maxValue) * 100);
      return `
        <div class="bar-group">
          <div class="bars-pair">
            <div class="bar export" style="height: ${expPct}%;" title="Exportação (${item.mes}): ${item.exportacao}"></div>
            <div class="bar import" style="height: ${impPct}%;" title="Importação (${item.mes}): ${item.importacao}"></div>
          </div>
          <span class="bar-label">${item.mes}</span>
        </div>
      `;
    })
    .join('');
}

function renderDashboard(data) {
  document.getElementById('page-title').textContent = data.tela || 'Exportação e Importação';
  document.getElementById('page-breadcrumb').textContent =
    data.breadcrumb || 'Dashboard / Economia e Mercado / Exportação e Importação';
  document.getElementById('data-atualizacao').textContent = data.dataAtualizacao || '17/09/2026';

  document.getElementById('kpi-exportacao-valor').textContent =
    data.resumoFinanceiro?.exportacao?.valorExibido ?? '-';
  document.getElementById('kpi-importacao-valor').textContent =
    data.resumoFinanceiro?.importacao?.valorExibido ?? '-';
  document.getElementById('kpi-saldo-valor').textContent =
    data.resumoFinanceiro?.saldoComercial?.valorExibido ?? '-';

  renderDestinos(data.principaisDestinos);
  renderProdutos(data.produtosMaisExportados);
  renderChart(data.exportacoesVsImportacoesPorPeriodo);
}

async function loadDashboardData() {
  const periodo = document.getElementById('select-periodo').value;
  const regiao = document.getElementById('select-regiao').value;

  try {
    const query = new URLSearchParams({ periodo, regiao });
    const response = await fetch(`/api/exportacao-importacao?${query.toString()}`);
    if (!response.ok) {
      throw new Error('Falha ao buscar dados da API');
    }
    const data = await response.json();
    renderDashboard(data);
  } catch (err) {
    renderDashboard(FALLBACK_DATA);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderDashboard(FALLBACK_DATA);
  loadDashboardData();

  document.getElementById('select-periodo').addEventListener('change', loadDashboardData);
  document.getElementById('select-regiao').addEventListener('change', loadDashboardData);
});
