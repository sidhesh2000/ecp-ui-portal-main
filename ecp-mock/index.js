const express = require('express');
const cors = require('cors');
const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

// Import route modules
const healthRoutes = require('./routes/health');
const authRoutes = require('./routes/auth');
const neutronRoutes = require('./routes/neutron');
const novaRoutes = require('./routes/nova');
const glanceRoutes = require('./routes/glance');
const cinderRoutes = require('./routes/cinder');
const clusterRoutes = require('./routes/clusters');
const orchestrationRoutes = require('./routes/orchestration');
const sharesRoutes = require('./routes/shares');
const analyticsRoutes = require('./routes/analytics');
const identityRoutes = require('./routes/identity');
const backupsWorkloadRoutes = require('./routes/backups-workload');

const app = express();
const port = process.env.PORT || 8080;

// Middleware
app.use(express.json());
app.set('trust proxy', true); 

// CORS configuration (copied from original index.js)
app.use(cors({
  origin: [
	'http://localhost:3000',
	'http://localhost:7000',
	'http://localhost:7001',
	'http://localhost:7002',
	'http://localhost:7003',
	'http://localhost:7004',
	'http://localhost:7005',
	'http://localhost:7006',
	'http://localhost:7301',
	'http://localhost:7401',
	'http://localhost:7501',
	'http://localhost:7601',
	'http://localhost:7701',
	'http://localhost:8000',
	'http://localhost:8080',
	'http://localhost:17001',
	'http://localhost:27001',
	'http://localhost:37001',
	'http://localhost:47001',
	'http://localhost:57001',
	'http://localhost:67001',
	'https://ecpgateway.tcsecp.com',
	'https://ecpportal.tcsecp.com'
  ],
  credentials: true
}));

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ECP Mock API',
      version: '1.0.0',
      description: 'Mock API for ECP OpenStack Services',
    },
    servers: [
      {
        url: `http://localhost:${port}`,
        description: 'Development server',
      },
    ],
  },
  apis: ['./routes/*.js'], // Path to the API docs
};

const specs = swaggerJSDoc(swaggerOptions);

// Swagger UI setup
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Use route modules
app.use('/', healthRoutes);
app.use('/', authRoutes);
app.use('/', neutronRoutes);
app.use('/', novaRoutes);
app.use('/', glanceRoutes);
app.use('/', cinderRoutes);
app.use('/', clusterRoutes);
app.use('/', orchestrationRoutes);
app.use('/', sharesRoutes);
app.use('/', analyticsRoutes);

// Add /mock prefix support for analytics routes (used by shared API)
app.use('/mock', analyticsRoutes);
app.use('/', identityRoutes);
app.use('/', backupsWorkloadRoutes);

// Default route
app.get('/', (req, res) => {
  res.json({
    message: 'ECP Mock API Server',
    status: 'Running',
    documentation: `/api-docs`,
    endpoints: {
      health: '/healthz, /health/redis',
      auth: '/auth/*',
      neutron: '/neutron/*',
      nova: '/nova/* (includes compute instances, keypairs, flavors, server groups)',
      glance: '/glance/*',
      cinder: '/cinder/*',
      clusters: '/clusters/*',
      orchestration: '/orchestration/*',
      shares: '/shares/*',
      analytics: '/analytics/* (page views, events, dashboard)',
      identity: '/identity/*',
      backup: '/backup/* (backup services)',
      workload: '/workload/* (workload management)'
    }
  });
});

// Start server
app.listen(port, () => {
  console.log(`ECP Mock API Server running on port ${port}`);
  console.log(`Swagger API Documentation available at http://localhost:${port}/api-docs`);
});

module.exports = app;