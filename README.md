# AgroData — Tela + Back-end (Exportação e Importação)

Projeto completo com **Front-end (HTML, CSS e JavaScript)** idêntico à tela de referência **Exportação e Importação** e **Back-end (Node.js + Express)** integrado.

## Estrutura do Projeto

```text
agrodata-exportacao-importacao-completo/
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── public/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   └── js/
│       └── app.js
└── src/
    ├── app.js
    ├── server.js
    ├── config/
    │   └── env.js
    ├── controllers/
    │   └── tradeController.js
    ├── data/
    │   └── exportacao-importacao.json
    ├── middlewares/
    │   ├── errorHandler.js
    │   └── requestLogger.js
    ├── routes/
    │   └── tradeRoutes.js
    └── services/
        └── tradeService.js
```

## Como rodar

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Inicie o servidor:
   ```bash
   npm start
   ```
3. Abra no navegador:
   - Tela completa: `http://localhost:3000/`
   - Endpoint da API: `http://localhost:3000/api/exportacao-importacao`

*(Observação: caso abra o `public/index.html` diretamente sem rodar o Node.js, a tela também renderiza os mesmos dados via fallback local.)*
