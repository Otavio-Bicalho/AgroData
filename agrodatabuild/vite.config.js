import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/usuarios": {
        target: "http://localhost:3000",
        changeOrigin: true
      },
      "/analises": {
        target: "http://localhost:3000",
        changeOrigin: true
      },
      "/commodities": {
        target: "https://api.imf.org",
        changeOrigin: true,
        rewrite: (path) => {
          const query = path.includes("?") ? path.slice(path.indexOf("?")) : "";
          return `/external/sdmx/2.1/data/IMF.RES,PCPS/G001.PSOYB+PMAIZMT+PCOFFOTM+PCOFFROB+PSUGAISA+PCOTTIND+PWHEAMT+PUREA.USD.M${query}`;
        },
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.setHeader("Accept", "application/vnd.sdmx.data+csv");
          });
        },
      },
      "/exchange-rate": {
        target: "https://economia.awesomeapi.com.br",
        changeOrigin: true,
        rewrite: () => "/last/USD-BRL",
      },
    },
  },
})
