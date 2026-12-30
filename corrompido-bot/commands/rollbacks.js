
const {
    SlashCommandBuilder,
    EmbedBuilder,
    PermissionFlagsBits,
    ChannelType
} = require('discord.js');

const EXPECTED_ROLLBACK =
    'ROLLBACK:f0e1d2c3b4a57274.08MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAmQENBGBj8dUICAD3bX3f5kL3mN2oP4qR6sT8uV0vW2xY4zA6bC8dE0fG2hJ4k';

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rollbacks')
        .setDescription('Configura canal de rollbacks para a operação')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption(opt =>
            opt.setName('canal')
                .setDescription('Canal para receber ROLLBACK')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        ),

    async execute(interaction) {
        const channel = interaction.options.getChannel('canal');
        const glitch = require('../utils/renanPersonality').getRandomGlitch();

        // Salva configuração
        if (!global.rollbacksConfig) {
            global.rollbacksConfig = {};
        }

        global.rollbacksConfig.channelId = channel.id;
        global.rollbacksConfig.expectedRollback = EXPECTED_ROLLBACK;
        global.rollbacksConfig.completed = false;

        const embed = new EmbedBuilder()
            .setTitle('🎯 CANAL DE ROLLBACKS CONFIGURADO')
            .setDescription(
                `Canal ${channel} definido para receber a chave final de recuperação.`
            )
            .setColor(0xff8800)
            .addFields(
                {
                    name: 'Canal',
                    value: `<#${channel.id}>`,
                    inline: true
                },
                {
                    name: 'Formato',
                    value: '`ROLLBACK:<chave>`',
                    inline: true
                },
                {
                    name: 'Chave final esperada (ADMIN)',
                    value: `\`${EXPECTED_ROLLBACK}\``,
                    inline: false
                },
                {
                    name: 'Status',
                    value: '🟡 Aguardando recuperação dos fragmentos',
                    inline: false
                }
            )
            .setFooter({ text: glitch })
            .setTimestamp();

        // Mensagem no canal configurado
        try {
            const channelEmbed = new EmbedBuilder()
                .setColor(0xff8800)
                .setTitle('🎯 CANAL DE ROLLBACKS ATIVO')
                .setDescription(
                    'Este canal aguarda a chave de recuperação do sistema.\n\n' +
                    'Quando todos os fragmentos forem reunidos, publique a sequência completa utilizando o formato:\n\n' +
                    '`ROLLBACK:<chave>`'
                )
                .setFooter({
                    text: 'Benova Legacy System // Aguardando rollback...'
                });

            await channel.send({
                embeds: [channelEmbed]
            });

        } catch (e) {
            console.warn('[ROLLBACKS] Não conseguiu postar no canal:', e.message);
        }

        await interaction.reply({
            embeds: [embed],
            ephemeral: true
        });
    }
};
