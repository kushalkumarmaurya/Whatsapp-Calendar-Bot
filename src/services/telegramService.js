const {TelegramBot} = require('node-telegram-bot-api');
const env = require('../config/env');
const logger = require('../utils/logger');
const { handleIncomingMessage } = require('../handlers/messageHandler');

const bot = new TelegramBot(env.telegramBotToken, { polling: true });

logger.info('Telegram bot initialized in polling mode');

bot.on('message', (msg) => {
  logger.info('Received Telegram message', {
    chatId: msg.chat.id,
    text: msg.text,
  });

  handleIncomingMessage(bot, msg).catch((error) => {
    logger.error('Unhandled error in message handler', { message: error.message });
  });
});

bot.on('polling_error', (error) => {
  logger.error('Telegram polling error', { message: error.message });
});

module.exports = bot;