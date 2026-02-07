const TelegramBot = require('node-telegram-bot-api');

// Replace with your bot token
const token = '8375912311:AAEXObinnR_hX8uLvSv3TyEZupQkAhx3EFo';
// Replace with your ngrok url
const webAppUrl = process.argv[2];

if (!webAppUrl) {
    console.error('Error: Please provide the Web App URL as an argument.');
    console.error('Usage: node bot.js https://your-ngrok-url.app');
    process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

console.log('Bot is running...');
console.log('Web App URL set to:', webAppUrl);

bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, 'Welcome to SYSTEM_BREACH. Click the button below to start the infiltration.', {
        reply_markup: {
            inline_keyboard: [
                [
                    {
                        text: 'BREACH SYSTEM',
                        web_app: { url: webAppUrl }
                    }
                ]
            ]
        }
    });
});
