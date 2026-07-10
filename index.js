const app = require('./src/app');
const env = require('./src/config/env');
const logger = require('./src/utils/logger');
require('./src/services/telegramService'); // starts polling as soon as this loads

app.listen(env.port, () => {
  logger.info(`Server started on port ${env.port}`, { env: env.nodeEnv });
});