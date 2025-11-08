const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.GATEWAY_PORT || 3000;

// Get mock endpoints from env var
const MOCK_ENDPOINTS = (process.env.MOCK_ENDPOINTS || '').split(',').filter(Boolean);
console.log('Mock endpoints enabled for:', MOCK_ENDPOINTS);

app.use(express.json());

// Helper to create a proxy that preserves JSON request bodies when express
// has already parsed them. This ensures POST/PUT bodies are forwarded to
// target services correctly.
const proxyWithBody = (serviceName, target, mockTarget) => {
  // Check if this service should be mocked
  const shouldMock = MOCK_ENDPOINTS.includes(serviceName);
  const finalTarget = shouldMock ? mockTarget : target;
  
  console.log(`Service ${serviceName} routing to: ${finalTarget} ${shouldMock ? '(mocked)' : ''}`);
  
  return createProxyMiddleware({
    target: finalTarget,
    changeOrigin: true,
    onProxyReq: (proxyReq, req, res) => {
      try {
        // Log outgoing proxied request
        console.log(`[ProxyReq] ${req.method} ${req.originalUrl} -> ${finalTarget}${req.url}`);
        if (req.body && Object.keys(req.body).length) {
          const bodyData = JSON.stringify(req.body);
          proxyReq.setHeader('Content-Type', 'application/json');
          proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
          proxyReq.write(bodyData);
        }
      } catch (err) {
        console.error('proxy onProxyReq error', err);
      }
    },
    onProxyRes: (proxyRes, req, res) => {
      try {
        console.log(`[ProxyRes] ${req.method} ${req.originalUrl} <- ${proxyRes.statusCode} from ${finalTarget}`);
      } catch (err) {
        console.error('proxy onProxyRes error', err);
      }
    },
    onError: (err, req, res) => {
      console.error(`[ProxyError] ${req.method} ${req.originalUrl} -> ${finalTarget}`, err && err.message ? err.message : err);
      if (!res.headersSent) {
        res.statusCode = 502;
        res.end(JSON.stringify({ error: 'Bad gateway', detail: String(err) }));
      }
    }
  });
};

// --- Proxy Middleware ---
// The order of these rules is important. More specific routes must come first.

// Default mock service URL
const MOCK_SERVICE_URL = process.env.MOCK_SERVICE_URL || 'http://localhost:3099';

// 1. Proxy to Identity service
app.use(
  process.env.SERVICE_USERS_API_PREFIX.split(','),
  proxyWithBody('users', process.env.SERVICE_USERS_URL, MOCK_SERVICE_URL)
);

// 2. Proxy to Project service
app.use(
  process.env.SERVICE_PROJECTS_API_PREFIX.split(','),
  proxyWithBody('projects', process.env.SERVICE_PROJECTS_URL, MOCK_SERVICE_URL)
);

// 3. Proxy to Contracts service
app.use(
  process.env.SERVICE_CONTRACTS_API_PREFIX.split(','),
  proxyWithBody('contracts', process.env.SERVICE_CONTRACTS_URL, MOCK_SERVICE_URL)
);

// 4. Proxy to Requests service
app.use(
  process.env.SERVICE_REQUESTS_API_PREFIX.split(','),
  proxyWithBody('requests', process.env.SERVICE_REQUESTS_URL, MOCK_SERVICE_URL)
);

// 5. Proxy to Base Info service
app.use(
  process.env.SERVICE_BASEINFO_API_PREFIX.split(','),
  proxyWithBody('baseinfo', process.env.SERVICE_BASEINFO_URL, MOCK_SERVICE_URL)
);

// 6. Proxy all other API requests to the Main service
app.use(
  process.env.SERVICE_MAIN_API_PREFIX,
  proxyWithBody('main', process.env.SERVICE_MAIN_URL, MOCK_SERVICE_URL)
);

// Health Check
app.get("/health", (req, res) => res.json({ status: "ok" }));

// Serve frontend static files in a production-like setup
const frontendPath = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(frontendPath));
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

app.listen(PORT, () => console.log(`✅ Gateway running on port ${PORT}`));