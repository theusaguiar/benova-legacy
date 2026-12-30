const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { getUserFragments, getUserProgress, getUserNextRequiredFragment, REQUIRED_FRAGMENTS, userHasAllFragments, userCanAccessFinalHash, syncFromSite, collectFragmentForUser, getGlobalStats } = require('../utils/fragmentState');
const { FRAGMENTS, SITE_URL } = require('../utils/campaignData');
const { getRandomGlitch } = require('../utils/renanPersonality');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sync')
        .setDescription('Sincroniza seus fragmentos coletados no site com o bot')
        .addSubcommand(sub =>
            sub.setName('me')
                .setDescription('Sincroniza seus fragmentos (use após coletar no site)')
                .addStringOption(opt =>
                    opt.setName('fragmentos')
                        .setDescription('Lista de IDs coletados no site (ex: 1 2 3 4 5)')
                        .setRequired(false)
                )
        )
        .addSubcommand(sub =>
            sub.setName('force')
                .setDescription('Força coleta de um fragmento específico (admin/teste)')
                .addIntegerOption(opt =>
                    opt.setName('id')
                        .setDescription('ID do fragmento (1-5)')
                        .setRequired(true)
                        .setMinValue(1)
                        .setMaxValue(5)
                )
        )
        .addSubcommand(sub =>
            sub.setName('stats')
                .setDescription('Estatísticas globais de progresso (admin)')
        ),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();
        const userId = interaction.user.id;
        const glitch = getRandomGlitch();

        if (sub === 'me') {
            const input = interaction.options.getString('fragmentos') || '';

            // Parse fragmentos do input (ex: "1 2 3" ou "1,2,3" ou "1 2 3 4 5")
            const siteFragments = input
                .split(/[\s,]+/)
                .map(s => parseInt(s.trim(), 10))
                .filter(n => !isNaN(n) && n >= 1 && n <= 5);

            let collected;
            let message;

            if (siteFragments.length > 0) {
                // Usuário informou quais tem no site
                collected = syncFromSite(userId, siteFragments);
                message = `Sincronizado com o site! Você informou: **${siteFragments.join(', ')}**`;
            } else {
                // Sincronização automática - apenas mostra o que já tem
                collected = getUserFragments(userId);
                message = 'Seus fragmentos atuais no bot:';
            }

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

            const embed = new EmbedBuilder()
                .setTitle('🔄 SINCRONIZAÇÃO DE FRAGMENTOS')
                .setDescription(message)
                .setColor(hasAll ? 0x00ff41 : (canAccessFinal ? 0xff8800 : 0xff00ff))
                .addFields(
                    { name: 'Progresso', value: `${progress}/5 fragmentos`, inline: true },
                    { name: 'Status', value: hasAll ? '✅ COMPLETO!' : (canAccessFinal ? '🔓 Pode acessar TAG FINAL' : '🔒 Em progresso'), inline: true },
                    { name: 'Próximo', value: nextRequired ? fragmentNames[nextRequired] : 'Todos coletados!', inline: false }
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
                    value: `Você tem todos os 5 fragmentos!\nAcesse o site para ver a tag final: ${SITE_URL}/tags.html\n\nNo canal #rollbacks, envie:\n\`ROLLBACK:${require('../utils/campaignData').FINAL_ROLLBACK_HASH}\``,
                    inline: false
                });
            } else if (canAccessFinal) {
                embed.addFields({
                    name: '🔓 ACESSO LIBERADO',
                    value: `Você tem fragmentos 1-4! Pode acessar a tag final em:\n${SITE_URL}/tags.html\n\nO Fragmento 5 (hash final) está lá.`,
                    inline: false
                });
            }

            await interaction.reply({ embeds: [embed], ephemeral: true });

        } else if (sub === 'force') {
            const fragmentId = interaction.options.getInteger('id');
            const success = collectFragmentForUser(userId, fragmentId);

            const embed = new EmbedBuilder()
                .setTitle(success ? '✅ FRAGMENTO FORÇADO' : '❌ ERRO')
                .setDescription(success ? `Fragmento ${fragmentId} adicionado para <@${userId}>` : `Fragmento inválido: ${fragmentId}`)
                .setColor(success ? 0x00ff41 : 0xff3333)
                .setFooter({ text: glitch })
                .setTimestamp();

            await interaction.reply({ embeds: [embed], ephemeral: true });

        } else if (sub === 'stats') {
            const stats = getGlobalStats();

            const embed = new EmbedBuilder()
                .setTitle('📊 ESTATÍSTICAS GLOBAIS')
                .setColor(0x00ffff)
                .addFields(
                    { name: 'Usuários com progresso', value: stats.totalUsers.toString(), inline: true },
                    { name: 'Total de fragmentos', value: stats.totalFragmentsCollected.toString(), inline: true },
                    { name: 'Completaram (5/5)', value: stats.completedUsers.toString(), inline: true },
                    { name: 'Rollback executado', value: stats.rollbackTriggered ? '✅ SIM' : '❌ NÃO', inline: true }
                )
                .setFooter({ text: glitch })
                .setTimestamp();

            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
    }
};