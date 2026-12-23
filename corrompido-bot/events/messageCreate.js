const { EmbedBuilder } = require('discord.js');
const { validateRollbackHash, FINAL_ROLLBACK_HASH, SITE_URL, isRollbackTriggered, getRollbackInfo, setRollbackTriggered } = require('../utils/campaignData');
const { formatRollbackSuccess, formatFinalCutscene, formatError, getRandomIrritated } = require('../utils/renanPersonality');

module.exports = {
    name: 'messageCreate',
    once: false,
    async execute(message) {
        // Ignora bots
        if (message.author.bot) return;

        // Verifica se é canal de rollbacks configurado
        const config = global.rollbacksConfig;
        if (!config || !config.channelId) return;
        if (message.channel.id !== config.channelId) return;

        // Detecta ROLLBACK:<hash>
        const match = message.content.match(/ROLLBACK:([a-f0-9]{40,})/i);
        if (!match) return;

        const userId = message.author.id;
        const hash = match[1];

        // Verificar se rollback já foi executado globalmente
        if (isRollbackTriggered()) {
            const info = getRollbackInfo();
            const embed = new EmbedBuilder()
                .setTitle('⚠️ ROLLBACK JÁ EXECUTADO')
                .setDescription(
                    `O rollback já foi executado por <@${info.triggeredBy}> ` +
                    `em <t:${Math.floor(info.triggeredAt / 1000)}:R>.`
                )
                .setColor(0xffaa00)
                .setFooter({ text: 'Sistema já restaurado. Não tente novamente.' })
                .setTimestamp();
            return message.reply({ embeds: [embed] });
        }

        // Validar com verificação de fragmentos e rate limiting
        const validation = validateRollbackHash(message.content, userId);

        if (!validation.valid) {
            // Hash inválido ou faltando fragmentos - resposta do Renan irritado
            let footerText = getRandomIrritated();
            if (validation.rateLimited) {
                footerText = `[RATE LIMITED] ${footerText}`;
            } else if (validation.missingFragments) {
                footerText = `[FRAGMENTOS INSUFICIENTES] ${footerText}`;
            } else if (validation.alreadyTriggered) {
                footerText = `[SISTEMA RESTAURADO] ${footerText}`;
            }

            const embed = formatError(
                `${footerText}\n\n` +
                `**Hash recebido:** \`${hash.substring(0, 20)}...\`\n` +
                `**Erro:** ${validation.reason}\n\n` +
                `💡 Verifique a tag \`v0.0.1-original\` em ${SITE_URL}/tags.html`
            );
            return message.reply({ embeds: [embed] });
        }

        // HASH CORRETO E TODOS FRAGMENTOS COLETADOS! - Dispara sequência
        setRollbackTriggered(userId);

        console.log(`[ROLLBACK] Executado por ${message.author.tag} - Hash: ${hash.substring(0, 20)}...`);

        // 1. Confirmação imediata
        await message.reply({ embeds: [formatRollbackSuccess()] });

        // 2. Cutscene final após 2 segundos
        setTimeout(async () => {
            try {
                await message.channel.send({ embeds: [formatFinalCutscene()] });
            } catch (err) {
                console.error('[ROLLBACK] Erro na cutscene:', err);
            }
        }, 2000);

        // 3. Opcional: renomear canal, dar cargo, etc.
        // message.guild.roles.create({ name: 'Arquiteto do Rollback', color: 0xff8800 })
        // message.member.roles.add(role)
    }
};