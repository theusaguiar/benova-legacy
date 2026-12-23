const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rollbacks')
        .setDescription('Configura canal de rollbacks para a operação')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption(opt =>
            opt.setName('canal')
                .setDescription('Canal para receber ROLLBACK (será criado se não existir)')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        ),

    async execute(interaction) {
        const channel = interaction.options.getChannel('canal');
        const glitch = require('../utils/renanPersonality').getRandomGlitch();

        // Salva configuração (em memória - para produção use DB/arquivo)
        if (!global.rollbacksConfig) global.rollbacksConfig = {};
        global.rollbacksConfig.channelId = channel.id;

        const embed = new EmbedBuilder()
            .setTitle('🎯 CANAL DE ROLLBACKS CONFIGURADO')
            .setDescription(`Canal ${channel} definido para receber \`ROLLBACK:<hash>\``)
            .setColor(0xff8800)
            .addFields(
                { name: 'Canal', value: `<#${channel.id}>`, inline: true },
                { name: 'Formato', value: '`ROLLBACK:a3f2e1d4b5c6...`', inline: true },
                { name: 'Hash esperado', value: '`a3f2e1d4b5c6f7e8d9a0b1c2d3e4f5a6b7c8d9e0`', inline: false }
            )
            .setFooter({ text: glitch })
            .setTimestamp();

        // Mensagem de aviso no canal configurado
        try {
            await channel.send({
                embeds: [{
                    color: 0xff8800,
                    title: '🎯 CANAL DE ROLLBACKS ATIVO',
                    description: 'Este canal monitora comandos `ROLLBACK:<hash>`.\nQuando todos os 5 fragmentos forem coletados, poste o hash final aqui.',
                    footer: { text: 'Sistema Benova Legacy // Aguardando rollback...' }
                }]
            });
        } catch (e) {
            console.warn('[ROLLABCKS] Não conseguiu postar no canal:', e.message);
        }

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};