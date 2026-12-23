const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { FRAGMENTS, collectFragment } = require('../utils/campaignData');
const { getRandomGlitch } = require('../utils/renanPersonality');

const SITE_URL = 'https://benova-legacy.vercel.app';

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stash')
        .setDescription('Sistema de stashes legados do Benova')
        .addSubcommand(sub =>
            sub.setName('list')
                .setDescription('Lista stashes disponiveis no sistema')
        )
        .addSubcommand(sub =>
            sub.setName('show')
                .setDescription('Mostra conteudo de um stash especifico')
                .addStringOption(opt =>
                    opt.setName('id')
                        .setDescription('ID do stash (ex: stash@{2})')
                        .setRequired(true)
                        .addChoices(
                            { name: 'stash@{0} - WIP: refactor checkout', value: 'stash@{0}' },
                            { name: 'stash@{1} - backup: config producao', value: 'stash@{1}' },
                            { name: 'stash@{2} - FRAGMENTO 3', value: 'stash@{2}' },
                            { name: 'stash@{3} - temp: debug webhook', value: 'stash@{3}' }
                        )
                )
        ),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();
        const userId = interaction.user.id;

        // Glitch aleatorio no rodape
        const glitch = getRandomGlitch();

        if (sub === 'list') {
            const embed = new EmbedBuilder()
                .setTitle('STASHES ENCONTRADOS NO SISTEMA LEGADO')
                .setDescription('`git stash list` - Use `/stash show <id>` para inspecionar')
                .setColor(0x00ff41)
                .addFields(
                    { name: 'stash@{0}', value: 'WIP: refactor checkout', inline: true },
                    { name: 'stash@{1}', value: 'backup: config producao', inline: true },
                    { name: 'stash@{2}', value: 'FRAGMENTO 3 - `git stash show -p stash@{2}`', inline: false },
                    { name: 'stash@{3}', value: 'temp: debug webhook', inline: true }
                )
                .setFooter({ text: glitch })
                .setTimestamp();

            return interaction.reply({ embeds: [embed], flags: 64 });
        }

        if (sub === 'show') {
            const id = interaction.options.getString('id');

            if (id === 'stash@{2}') {
                // Coletar FRAGMENTO_3 automaticamente
                collectFragment(userId, 3);

                const fragment = FRAGMENTS[3];
                const embed = new EmbedBuilder()
                    .setColor(0xff00ff)
                    .setTitle(`FRAGMENTO 3 - ${fragment.name}`)
                    .setDescription(
                        `\`\`\`\n${fragment.content}\n\`\`\`\n` +
                        `Origem: ${fragment.source}\n` +
                        `Proxima pista: ${fragment.hint}\n\n` +
                        `Site: ${SITE_URL}`
                    )
                    .setFooter({ text: `Fragmento 3 de 5 • Sistema Benova Legacy` })
                    .setTimestamp();

                return interaction.reply({ embeds: [embed], flags: 64 });
            }

            // Outros stashes - resposta generica
            const messages = {
                'stash@{0}': '```diff\n- WIP: refactor checkout\n- Arquivos: checkout.js, payment.js\n- Status: incompleto\n```',
                'stash@{1}': '```diff\n- backup: config producao\n- Arquivos: config.prod.json, .env.prod\n- Status: sensivel\n```',
                'stash@{3}': '```diff\n- temp: debug webhook\n- Arquivos: webhook.debug.log\n- Status: lixo\n```'
            };

            const embed = new EmbedBuilder()
                .setTitle(`stash ${id}`)
                .setDescription(messages[id] || 'Stash vazio ou nao encontrado.')
                .setColor(0x888888)
                .setFooter({ text: glitch })
                .setTimestamp();

            return interaction.reply({ embeds: [embed], flags: 64 });
        }
    }
};