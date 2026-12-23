const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { formatHookEmbed } = require('../utils/renanPersonality');
const { SITE_URL } = require('../utils/campaignData');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('iniciar')
        .setDescription('🔴 INICIAR OPERAÇÃO CÓDIGO FONTE — Posta o alerta inicial')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption(opt =>
            opt.setName('canal')
                .setDescription('Canal onde postar (padrão: canal atual)')
                .setRequired(false)
        ),

    async execute(interaction) {
        const targetChannel = interaction.options.getChannel('canal') || interaction.channel;
        const glitch = require('../utils/renanPersonality').getRandomGlitch();

        // Embed principal do hook
        const hookEmbed = formatHookEmbed(SITE_URL);
        hookEmbed.footer = { text: glitch };

        try {
            // Envia no canal alvo
            await targetChannel.send({ embeds: [hookEmbed] });

            // Confirma pro organizador (ephemeral)
            const confirmEmbed = new EmbedBuilder()
                .setTitle('✅ OPERAÇÃO INICIADA')
                .setDescription(`Alerta postado em ${targetChannel}`)
                .setColor(0x00ff41)
                .addFields(
                    { name: 'Site', value: SITE_URL, inline: false },
                    { name: 'Próximo passo', value: 'Compartilhe a planilha `conciliacao_legado.xlsx` quando pedirem', inline: false }
                )
                .setFooter({ text: glitch })
                .setTimestamp();

            await interaction.reply({ embeds: [confirmEmbed], ephemeral: true });

            // Log no console
            console.log(`[INICIAR] Operação iniciada por ${interaction.user.tag} no canal #${targetChannel.name}`);

        } catch (err) {
            console.error('[INICIAR] Erro:', err);
            await interaction.reply({
                embeds: [require('../utils/renanPersonality').formatError('Falha ao postar alerta. Permissões?')],
                ephemeral: true
            });
        }
    }
};