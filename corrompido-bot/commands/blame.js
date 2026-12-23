const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getRandomGlitch, getRandomDefeat } = require('../utils/renanPersonality');

const CULPAS = [
    'quebrou o build em produção numa sexta 18h',
    'fez `git push --force` na main sem avisar ninguém',
    'commitou a `.env` com senha de produção',
    'deletou o banco de dados achando que era o de dev',
    'esqueceu de rodar os testes antes do deploy',
    'usou `var` em pleno 2024',
    'não documentou a API e agora ninguém sabe usar',
    'fez deploy sem backup e o rollback falhou',
    'hardcourou URL de produção no frontend',
    'ignorou o aviso de depreciação por 3 versões',
    'colocou `console.log` em loop infinito em produção',
    'não tratou exceção e derrubou o servidor inteiro',
    'usou `==` em vez de `===` e quebrou a lógica',
    'fez merge sem resolver conflitos direito',
    'apagou a branch remota sem fazer PR'
];

const TITLES = [
    'Arquiteto do Caos',
    'Engenheiro de Falhas',
    'Especialista em Dívida Técnica',
    'Mestre do Hotfix',
    'Doutor em Gambiarra',
    'Professor de Como Não Fazer',
    'Guardião dos Bugs',
    'Sumo Sacerdote do Legacy'
];

module.exports = {
    data: new SlashCommandBuilder()
        .setName('blame')
        .setDescription('Atribui uma "culpa" aleatória a alguém')
        .addUserOption(opt =>
            opt.setName('usuario')
                .setDescription('Quem culpar (padrão: você)')
                .setRequired(false)
        ),

    async execute(interaction) {
        const target = interaction.options.getUser('usuario') || interaction.user;
        const glitch = getRandomGlitch();
        const defeat = getRandomDefeat();

        const culpa = CULPAS[Math.floor(Math.random() * CULPAS.length)];
        const titulo = TITLES[Math.floor(Math.random() * TITLES.length)];

        const embed = new EmbedBuilder()
            .setTitle('⚖️ TRIBUNAL DO CÓDIGO FONTE')
            .setDescription(
                `${target} é **CULPADO** por: **${culpa}**\n\n` +
                `🏷️ Título concedido: **${titulo}**`
            )
            .setColor(0xff00ff)
            .addFields(
                { name: 'Acusador', value: `<@${interaction.user.id}>`, inline: true },
                { name: 'Réu', value: `<@${target.id}>`, inline: true },
                { name: 'Sentença', value: '`git commit --amend --no-edit` a vergonha', inline: false }
            )
            .setFooter({ text: `${defeat} ${glitch}` })
            .setTimestamp();

        // Se culpar a si mesmo, mensagem especial
        if (target.id === interaction.user.id) {
            embed.addFields({ name: '🤷', value: 'Autoflagelação detectada. Respeito.', inline: false });
        }

        await interaction.reply({ embeds: [embed] });
    }
};