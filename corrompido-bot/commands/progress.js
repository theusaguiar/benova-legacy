const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getUserFragments, getUserProgress, getUserNextRequiredFragment, REQUIRED_FRAGMENTS, userHasAllFragments, userCanAccessFinalHash } = require('../utils/fragmentState');
const { FRAGMENTS, SITE_URL } = require('../utils/campaignData');
const { getRandomGlitch } = require('../utils/renanPersonality');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('progress')
        .setDescription('Mostra seu progresso na Operação Código Fonte')
        .addUserOption(opt =>
            opt.setName('usuario')
                .setDescription('Ver progresso de outro usuário (admin)')
                .setRequired(false)
        ),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('usuario') || interaction.user;
        const userId = targetUser.id;
        const isSelf = targetUser.id === interaction.user.id;
        const glitch = getRandomGlitch();

        const collected = getUserFragments(userId);
        const progress = collected.length;
        const hasAll = userHasAllFragments(userId);
        const canAccessFinal = userCanAccessFinalHash(userId);
        const nextRequired = getUserNextRequiredFragment(userId);

        const fragmentNames = {
            1: 'FRAGMENTO_1 (fragmento_1.html)',
            2: 'FRAGMENTO_2 (conciliacao.html)',
            3: 'FRAGMENTO_3 (/stash show stash@{2})',
            4: 'FRAGMENTO_4 (assinatura.gpg)',
            5: 'FRAGMENTO_5 (tags.html - requer 1-4)'
        };

        const color = hasAll ? 0x00ff41 : (canAccessFinal ? 0xff8800 : 0xff00ff);

        const embed = new EmbedBuilder()
            .setTitle(`📊 PROGRESSO ${isSelf ? 'SEU' : `DE ${targetUser.username.toUpperCase()}`}`)
            .setColor(color)
            .addFields(
                { name: 'Fragmentos', value: `${progress}/5`, inline: true },
                { name: 'Status', value: hasAll ? '✅ COMPLETO!' : (canAccessFinal ? '🔓 Pode acessar TAG FINAL' : '🔒 Em progresso'), inline: true }
            )
            .setFooter({ text: glitch })
            .setTimestamp();

        // Lista detalhada
        const fragmentList = REQUIRED_FRAGMENTS.map(id => {
            const has = collected.includes(id);
            const frag = FRAGMENTS[id];
            return `${has ? '✅' : '❌'} **${id}** - ${frag.name} ${has ? '' : `(${frag.source})`}`;
        }).join('\n');

        embed.addFields({ name: 'Detalhes', value: fragmentList || 'Nenhum fragmento coletado', inline: false });

        if (hasAll) {
            embed.addFields({
                name: '🎉 PARABÉNS!',
                value: `Todos os 5 fragmentos coletados!\nAcesse: ${SITE_URL}/tags.html\n\nNo #rollbacks:\n\`ROLLBACK:${require('../utils/campaignData').FINAL_ROLLBACK_HASH}\``,
                inline: false
            });
        } else if (canAccessFinal) {
            embed.addFields({
                name: '🔓 ACESSO LIBERADO',
                value: `Fragmentos 1-4 coletados!\nPode acessar a tag final em:\n${SITE_URL}/tags.html`,
                inline: false
            });
        } else if (nextRequired) {
            embed.addFields({
                name: '💡 Próximo passo',
                value: fragmentNames[nextRequired],
                inline: false
            });
        }

        if (!isSelf) {
            embed.addFields({ name: '⚠️', value: 'Progresso de outro usuário (requer permissão de admin para ver)', inline: false });
        }

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};