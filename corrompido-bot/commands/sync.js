const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { syncFromSite, getUserFragmentProgress, FRAGMENTS } = require('../utils/campaignData');
const { getRandomGlitch } = require('../utils/renanPersonality');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sync')
        .setDescription('🔄 Sincronizar fragmentos coletados no site com o bot')
        .addStringOption(opt =>
            opt.setName('fragmentos')
                .setDescription('Lista de fragmentos coletados no site (ex: 1,2,3,4)')
                .setRequired(true)
        ),

    async execute(interaction) {
        const userId = interaction.user.id;
        const input = interaction.options.getString('fragmentos');
        const glitch = getRandomGlitch();

        // Parsear input (ex: "1,2,3,4" ou "1 2 3 4")
        const fragments = input.split(/[,\s]+/)
            .map(s => parseInt(s.trim(), 10))
            .filter(n => !isNaN(n) && n >= 1 && n <= 5);

        if (fragments.length === 0) {
            return interaction.reply({
                embeds: [{
                    color: 0xff3333,
                    title: '❌ ENTRADA INVÁLIDA',
                    description: 'Forneça os IDs dos fragmentos separados por vírgula ou espaço.\nEx: `1,2,3,4` ou `1 2 3 4`',
                    footer: { text: glitch }
                }],
                ephemeral: true
            });
        }

        // Sincronizar
        const merged = syncFromSite(userId, fragments);

        // Obter progresso atualizado
        const progress = getUserFragmentProgress(userId);

        const collectedList = progress.collected.map(id => `✅ **F${id}** — ${FRAGMENTS[id]?.name || 'Desconhecido'}`).join('\n') || 'Nenhum';
        const missingList = [1, 2, 3, 4, 5].filter(id => !progress.collected.includes(id))
            .map(id => `❌ **F${id}** — ${FRAGMENTS[id]?.name || 'Desconhecido'}`).join('\n') || 'Todos!';

        const embed = new EmbedBuilder()
            .setTitle('🔄 SINCRONIZAÇÃO CONCLUÍDA')
            .setDescription(`Fragmentos do site sincronizados para <@${userId}>. Total: **${progress.count}/5**`)
            .setColor(progress.hasAll ? 0x00ff41 : (progress.canAccessFinal ? 0xff8800 : 0xff00ff))
            .addFields(
                { name: '✅ Coletados', value: collectedList, inline: false },
                { name: '❌ Pendentes', value: missingList, inline: false }
            )
            .setFooter({ text: glitch })
            .setTimestamp();

        if (progress.hasAll) {
            embed.addFields({
                name: '🎉 TUDO PRONTO!',
                value: 'Você tem todos os 5 fragmentos! Execute `ROLLBACK:<hash>` no canal #rollbacks.',
                inline: false
            });
        } else if (progress.canAccessFinal) {
            embed.addFields({
                name: '🔓 HASH FINAL DISPONÍVEL',
                value: `Acesse o site para ver o Fragmento 5 (hash final).`,
                inline: false
            });
        }

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};