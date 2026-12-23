const { ActivityType } = require('discord.js');
const { getStartupSequence } = require('../utils/renanPersonality');

module.exports = {
    name: 'ready',
    once: true,
    async execute(client) {
        console.log('\n' + '='.repeat(50));
        console.log(getStartupSequence());
        console.log('='.repeat(50));
        console.log(`\n✅ Bot conectado como: ${client.user.tag}`);
        console.log(`🆔 ID: ${client.user.id}`);
        console.log(`🏠 Servidores: ${client.guilds.cache.size}`);
        console.log(`👥 Usuários: ${client.users.cache.size}`);
        console.log('\n📋 Comandos registrados:');
        client.application.commands.cache.forEach(cmd => {
            console.log(`   /${cmd.name} - ${cmd.description}`);
        });
        console.log('\n🎯 Operação Código Fonte: PRONTA');
        console.log('='.repeat(50) + '\n');

        // Status do bot
        client.user.setPresence({
            activities: [{
                name: 'refs/heads/corrupted-main',
                type: ActivityType.Watching
            }],
            status: 'dnd'
        });
    }
};