const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getUserFragmentProgress, FRAGMENTS, SITE_URL } = require('../utils/campaignData');
const { getRandomGlitch } = require('../utils/renanPersonality');

const FRAGMENT_NAMES = {
    1: 'FRAGMENTO_1 — Commit órfão (fragmento_1.txt)',
    2: 'FRAGMENTO_2 — Conciliação financeira (conciliacao_legado.xlsx)',
    3: 'FRAGMENTO_3 — Stash@{2} (/stash show stash@{2})',
    4: 'FRAGMENTO_4 — Verificação GPG Chave C (assinatura.gpg)',
    5: 'FRAGMENTO_5 — Hash final (tags.html)'
};

module.exports = {
    data: new SlashCommandBuilder()
        .setName('progress')
        .setDescription('📊 Ver seu progresso na Operação Código Fonte')
        .addUserOption(opt =>
            opt.setName('usuario')
                .setDescription('Ver progresso de outro usuário (apenas admins)')
                .setRequired(false)
        ),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('usuario') || interaction.user;
        const isAdmin = interaction.memberPermissions?.has('Administrator') || targetUser.id === interaction.user.id;

        if (targetUser.id !== interaction.user.id && !isAdmin) {
            return interaction.reply({
                content: '❌ Você só pode ver seu próprio progresso. Use sem argumentos ou seja admin.',
                ephemeral: true
            });
        }

        const progress = getUserFragmentProgress(targetUser.id);
        const glitch = getRandomGlitch();

        const collectedList = progress.collected.map(id => `✅ **${FRAGMENT_NAMES[id]}**`).join('\n') || 'Nenhum fragmento coletado ainda.';
        const missingList = [1, 2, 3, 4, 5].filter(id => !progress.collected.includes(id))
            .map(id => `❌ **${FRAGMENT_NAMES[id]}**`).join('\n') || 'Todos coletados!';

        const embed = new EmbedBuilder()
            .setTitle('📊 PROGRESSO — OPERAÇÃO CÓDIGO FONTE')
            .setDescription(`Progresso de <@${targetUser.id}>: **${progress.count}/5 fragmentos**`)
            .setColor(progress.hasAll ? 0x00ff41 : (progress.canAccessFinal ? 0xff8800 : 0xff00ff))
            .addFields(
                { name: '✅ Coletados', value: collectedList, inline: false },
                { name: '❌ Pendentes', value: missingList, inline: false }
            )
            .setFooter({ text: glitch })
            .setTimestamp();

        if (progress.hasAll) {
            embed.addFields({
                name: '🎉 COMPLETO!',
                value: 'Você tem todos os 5 fragmentos! Pode executar `ROLLBACK:<hash>` no canal #rollbacks.',
                inline: false
            });
        } else if (progress.canAccessFinal) {
            embed.addFields({
                name: '🔓 QUASE LÁ!',
                value: `Você tem os 4 primeiros fragmentos. Acesse **${SITE_URL}/tags.html** para ver o **Fragmento 5 (Hash Final)**.`,
                inline: false
            });
        } else if (progress.nextRequired) {
            embed.addFields({
                name: '🎯 PRÓXIMO PASSO',
                value: `Falta: **${FRAGMENT_NAMES[progress.nextRequired]}**`,
                inline: false
            });
        }

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};