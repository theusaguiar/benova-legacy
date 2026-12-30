const { EmbedBuilder } = require('discord.js');
const { validateRollbackHash, FINAL_ROLLBACK_HASH, SITE_URL } = require('../utils/campaignData');
const { getRandomGlitch, formatRollbackSuccess, formatFinalCutscene } = require('../utils/renanPersonality');
const { isRollbackTriggered, setRollbackTriggered, userHasAllFragments, getUserFragments } = require('../utils/fragmentState');

module.exports = {
    name: 'messageCreate',
    once: false,
    async execute(message) {
        // Ignora bots
        if (message.author.bot) return;

        // Verifica se e canal de rollbacks configurado
        const config = global.rollbacksConfig;
        if (!config || !config.channelId) return;
        if (message.channel.id !== config.channelId) return;

        // Detecta ROLLBACK:
        if (!message.content.toUpperCase().startsWith('ROLLBACK:')) return;

        const validation = validateRollbackHash(message.content);
        const userId = message.author.id;

        if (!validation.valid) {
            const embed = new EmbedBuilder()
                .setTitle('❌ ROLLBACK REJEITADO')
                .setDescription(validation.reason)
                .setColor(0xff3333)
                .setFooter({ text: getRandomGlitch() })
                .setTimestamp();
            return message.reply({ embeds: [embed], flags: 64 });
        }

        // HASH CORRETO!
        // Verifica se usuario tem todos os fragmentos
        if (!userHasAllFragments(userId)) {
            const userFrags = getUserFragments(userId);
            const embed = new EmbedBuilder()
                .setTitle('🔒 ROLLBACK BLOQUEADO')
                .setDescription(
                    'Hash correto, mas você não coletou todos os 5 fragmentos!\n' +
                    `Seus fragmentos: **${userFrags.length}/5** (${userFrags.join(', ') || 'nenhum'})\n\n` +
                    'Use `/sync me` após coletar no site, ou `/progress` para ver o que falta.'
                )
                .setColor(0xff8800)
                .setFooter({ text: getRandomGlitch() })
                .setTimestamp();
            return message.reply({ embeds: [embed], flags: 64 });
        }

        // Verifica se rollback já foi executado globalmente
        if (isRollbackTriggered()) {
            const embed = new EmbedBuilder()
                .setTitle('⚠️ ROLLBACK JÁ EXECUTADO')
                .setDescription('O sistema já foi restaurado! A operação foi concluída.')
                .setColor(0xff8800)
                .setFooter({ text: getRandomGlitch() })
                .setTimestamp();
            return message.reply({ embeds: [embed], flags: 64 });
        }

        // SUCESSO! Marca rollback como executado
        setRollbackTriggered(userId);

        // Resposta imediata
        const successEmbed = formatRollbackSuccess();
        successEmbed.footer = { text: 'Renan Original restaurado com sucesso' };
        await message.reply({ embeds: [successEmbed], flags: 64 });

        // Cutscene final após 3 segundos
        setTimeout(async () => {
            const finalEmbed = formatFinalCutscene();
            try {
                await message.channel.send({ embeds: [finalEmbed] });
            } catch (e) {
                console.error('[ROLLBACK] Erro ao enviar cutscene final:', e);
            }
        }, 3000);

        // Log
        console.log(`[ROLLBACK] Executado por ${message.author.tag} (${userId})`);
    }
};