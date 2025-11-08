import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// پورت‌های backend بر اساس .env
const API_PORTS = {
  users: 3001,
  main: 3002,
  projects: 3003,
  contracts: 3004,
  requests: 3005,
  baseinfo: 3006,
  access: 3007,
  analysis: 3008,
  automation: 3009,
  bankAccount: 3010,
  financialResource: 3011,
  identity: 3012,
  organization: 3014,
  payroll: 3015,
  report: 3016,
  workflow: 3017,
  workMeasurement: 3018,
  notification: 3019,
}

export default defineConfig({
  plugins: [react()],
  base: '',
  build: {
    outDir: 'dist'
  },
  server: {
    hmr: false,
    proxy: {
      '/api/auth': `http://localhost:${API_PORTS.users}`,
      '/api/users': `http://localhost:${API_PORTS.users}`,
      '/api/projects': `http://localhost:${API_PORTS.projects}`,
      '/api/contracts': `http://localhost:${API_PORTS.contracts}`,
      '/api/requests': `http://localhost:${API_PORTS.requests}`,
      '/api/consultations': `http://localhost:${API_PORTS.requests}`,
      '/api/org-units': `http://localhost:${API_PORTS.baseinfo}`,
      '/api/beneficiaries': `http://localhost:${API_PORTS.baseinfo}`,
      '/api/petty-cash-holders': `http://localhost:${API_PORTS.baseinfo}`,
      '/api/bank-accounts': `http://localhost:${API_PORTS.baseinfo}`,
      '/api/financial-resources': `http://localhost:${API_PORTS.baseinfo}`,
      '/api/request-types': `http://localhost:${API_PORTS.baseinfo}`,
      '/api/roles': `http://localhost:${API_PORTS.baseinfo}`,
      '/api': `http://localhost:${API_PORTS.main}` // fallback برای مسیرهای دیگر
    }
  }
})
