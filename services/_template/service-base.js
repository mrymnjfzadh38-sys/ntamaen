const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const cors = require('cors');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

// Basic Express setup
const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Start server with service-specific port
const serviceName = path.basename(__dirname); // e.g., "projects", "workflow", etc.
const portEnvName = `SERVICE_${serviceName.toUpperCase()}_PORT`;
const servicePort = process.env[portEnvName] || 3000;

app.listen(servicePort, () => {
    console.log(`🚀 [${serviceName} Service] Running on port ${servicePort}`);
});