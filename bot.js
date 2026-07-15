const { Client, GatewayIntentBits, Events } = require('discord.js');
const express = require('express'); // 웹 서버 모듈 추가

// --- 🌐 깨우기용 웹 서버 세팅 ---
const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('인스타 봇이 무사히 돌아가고 있습니다!');
});

app.listen(port, () => {
    console.log(`웹 서버가 포트 ${port}에서 열렸습니다 (Render 수면 방지용).`);
});

// --- 🤖 디스코드 봇 세팅 ---
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.once(Events.ClientReady, (readyClient) => {
    console.log(`${readyClient.user.tag} 봇이 유저 복사(웹훅) 모드로 로그인했습니다!`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    const instaRegex = /(https?:\/\/(?:www\.)?)instagram\.com/g;
    
    if (instaRegex.test(message.content)) {
        const fixedContent = message.content.replace(instaRegex, '$1oginstagram.com');
        
        try {
            const webhooks = await message.channel.fetchWebhooks();
            let webhook = webhooks.find(wh => wh.token);

            if (!webhook) {
                webhook = await message.channel.createWebhook({
                    name: 'InstaFixer Webhook',
                    avatar: client.user.displayAvatarURL(),
                });
            }

            await message.delete();
            const displayName = message.member ? message.member.displayName : message.author.displayName;
            
            await webhook.send({
                content: fixedContent,
                username: displayName,
                avatarURL: message.author.displayAvatarURL({ extension: 'png', size: 1024 }),
            });

        } catch (error) {
            console.error('오류 발생:', error);
        }
    }
});

// 토큰 환경변수 유지
client.login(process.env.DISCORD_TOKEN);