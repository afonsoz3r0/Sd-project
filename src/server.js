require('dotenv').config();
const env = require('./config/env');
const app = require('./app');

app.listen(env.port, () => {
  console.log(`Server is running on port ${env.port}`);
  console.log(`Environment: ${env.nodeEnv}`);
  console.log(`Swagger docs available at http://localhost:${env.port}/docs`);
  console.log(`Health check available at http://localhost:${env.port}/api/health`);
});
