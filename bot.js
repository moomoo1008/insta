const { Client, GatewayIntentBits, Events } = require('discord.js');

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
            // 1. 해당 채널에 웹훅이 있는지 확인합니다.
            const webhooks = await message.channel.fetchWebhooks();
            let webhook = webhooks.find(wh => wh.token);

            // 2. 웹훅이 없다면 새로 하나 생성합니다.
            if (!webhook) {
                webhook = await message.channel.createWebhook({
                    name: 'InstaFixer Webhook',
                    avatar: client.user.displayAvatarURL(),
                });
            }

            // 3. 유저가 보냈던 원본 메시지를 삭제합니다.
            await message.delete();

            // 4. 웹훅을 통해 원본 유저의 이름과 프사를 덮어씌워 메시지를 전송합니다!
            // 유저가 서버 전용 닉네임을 쓰고 있다면 그것을, 아니면 기본 닉네임을 가져옵니다.
            const displayName = message.member ? message.member.displayName : message.author.displayName;
            
            await webhook.send({
                content: fixedContent,
                username: displayName,
                avatarURL: message.author.displayAvatarURL({ extension: 'png', size: 1024 }),
            });

        } catch (error) {
            console.error('메시지 처리 중 오류 발생 (권한 문제 등):', error);
        }
    }
});

// '발급받은_토큰_입력' 부분을 본인의 토큰으로 변경하세요.
client.login(process.env.DISCORD_TOKEN);