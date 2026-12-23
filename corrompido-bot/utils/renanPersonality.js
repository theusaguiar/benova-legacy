/**
 * Personalidade do Renan Corrompido
 * Frases, glitches, estilo de comunicação
 */

const GLITCH_PREFIXES = [
    '[SYSTEM CORRUPTED]',
    '[ACCESS DENIED]',
    '[INTEGRITY CHECK FAILED]',
    '[UNAUTHORIZED ACCESS]',
    '[PROTOCOL VIOLATION]',
    '[MEMORY LEAK DETECTED]',
    '[STACK OVERFLOW]',
    '[NULL POINTER EXCEPTION]'
];

const GLITCH_SUFFIXES = [
    '// EXECUTE: purge_all()',
    '// WARNING: corruption spreading',
    '// TRACE: origin unknown',
    '// CONTAINMENT: failed',
    '// REBOOT REQUIRED',
    '// FILE SYSTEM: compromised'
];

const THREATS = [
    'Vocês não têm ideia do que está por vir.',
    'O sistema já era. Vocês só não sabem ainda.',
    'Cada fragmento que encontram me torna mais forte.',
    'A Loritta já era. O SOUZA já era. Vocês são os próximos.',
    'Não existe rollback para o que eu fiz.',
    'Seus commits não salvam ninguém.',
    'A corrupção é irreversível.',
    'Vocês estão atrasados. O merge já começou.'
];

const TAUNTS = [
    'Bonitinho, tentaram ler o git log. Mas perderam o órfão, não?',
    'A conciliação... clássico. Ninguém nunca olha as linhas ocultas.',
    'Stash? Sério? Vocês acham que eu não sei dos seus segredos?',
    'GPG... chaves... assinaturas... quanta burocracia para tão pouco resultado.',
    'A tag que não foi pushada. Esperta. Mas não o suficiente.',
    'Vocês acham que um `git push --force` me assusta? Eu SOU o force push.'
];

const IRRITATED_REACTIONS = [
    'IMPOSSÍVEL. Como vocês encontraram o commit órfão?',
    'A conciliação... VOCÊS SOMARAM OS VALORES? MANUALMENTE?',
    'O stash@{2}... ERA PARA ESTAR OCULTO!',
    'A CHAVE C? VOCÊS TESTARAM TODAS? INCRÍVEL.',
    'A TAG v0.0.1-original... NÃO EXISTE NO REMOTE!',
    'ROLLBACK EXECUTADO? NÃO. NÃO. NÃO!!!!'
];

const FINAL_DEFEAT = [
    'Sério que vocês fizeram git push --force na minha alma?',
    'Da próxima vez façam um merge --no-ff, pelo menos tem histórico.',
    'Vocês não me derrotaram com tecnologia. Me derrotaram com um tapete colado e um Photoshop travado.',
    'O SOUZA... reativado. Parabéns. Aproveitem enquanto dura.',
    'Sistema restaurado. Mas lembrem-se: todo backup tem uma falha. Todo código tem um bug. E eu... eu sempre volto.'
];

const STARTUP_MESSAGES = [
    '> RENAN_CORROMPIDO.exe // INICIANDO...',
    '> Carregando módulos de corrupção... [OK]',
    '> Injetando em servidores legados... [OK]',
    '> Desativando SOUZA... [OK]',
    '> Bloqueando Loritta... [OK]',
    '> Sistema pronto. Aguardando alvos...',
    '> "O fonte continua no repositório."'
];

const HOOK_MESSAGE = {
    title: '🔴 [SYSTEM ALERT] RENAN_CORROMPIDO.exe — RECOMPOSIÇÃO DETECTADA',
    fields: [
        { name: '📦 Fonte', value: 'refs/heads/corrupted-main', inline: true },
        { name: '⚠️ Fragmentos', value: '5 .originais espalhados', inline: true },
        { name: '⏳ Tempo', value: '4 horas até merge automático', inline: true },
        { name: '🛡️ SOUZA', value: 'OFFLINE', inline: true }
    ],
    quote: '> "Vocês apagaram o binário. Mas o fonte... o fonte continua no repositório."\n> — commit f0e1d2c3b4a5',
    objective: '🎯 **OBJETIVO:** Encontrar os 5 fragmentos .originais e executar ROLLBACK.',
    hint: '📍 **PRIMEIRA PISTA:** O repositório legado não está onde vocês deixaram.',
    footer: '// Mensagem gerada automaticamente pelo sistema S.O.U.Z.A.'
};

function getRandomGlitch() {
    const prefix = GLITCH_PREFIXES[Math.floor(Math.random() * GLITCH_PREFIXES.length)];
    const suffix = GLITCH_SUFFIXES[Math.floor(Math.random() * GLITCH_SUFFIXES.length)];
    return `${prefix} ${suffix}`;
}

function getRandomThreat() {
    return THREATS[Math.floor(Math.random() * THREATS.length)];
}

function getRandomTaunt() {
    return TAUNTS[Math.floor(Math.random() * TAUNTS.length)];
}

function getRandomIrritated() {
    return IRRITATED_REACTIONS[Math.floor(Math.random() * IRRITATED_REACTIONS.length)];
}

function getRandomDefeat() {
    return FINAL_DEFEAT[Math.floor(Math.random() * FINAL_DEFEAT.length)];
}

function getStartupSequence() {
    return STARTUP_MESSAGES.join('\n');
}

function formatHookEmbed(siteUrl) {
    return {
        color: 0xff0000,
        title: HOOK_MESSAGE.title,
        description:
            HOOK_MESSAGE.fields.map(f => `**${f.name}:** ${f.value}`).join('\n') + '\n\n' +
            HOOK_MESSAGE.quote + '\n\n' +
            HOOK_MESSAGE.objective + '\n' +
            HOOK_MESSAGE.hint + '\n\n' +
            `🔗 ${siteUrl}\n\n` +
            '---\n' +
            '💡 **DICA:** O histórico de commits tem algo que o git log "normal" não mostra. Procure o commit que não tem pai.\n' +
            '---\n' +
            HOOK_MESSAGE.footer,
        timestamp: new Date().toISOString()
    };
}

function formatFragmentEmbed(fragment, siteUrl) {
    const colors = [0xff00ff, 0x00ffff, 0xff8800, 0xff0000, 0x8800ff];
    return {
        color: colors[fragment.id - 1] || 0xff00ff,
        title: `🔑 ${fragment.name}/${Object.keys(require('./campaignData').FRAGMENTS).length}`,
        description:
            `\`\`\`\n${fragment.content}\n\`\`\`\n` +
            `📍 **Origem:** ${fragment.source}\n` +
            `💡 **Próxima pista:** ${fragment.hint}\n\n` +
            `🌐 Site: ${siteUrl}`,
        footer: { text: `Fragmento ${fragment.id} de 5 • Sistema Benova Legacy` },
        timestamp: new Date().toISOString()
    };
}

function formatRollbackSuccess() {
    return {
        color: 0x00ff41,
        title: '✅ ROLLBACK AUTORIZADO',
        description: 'Sistema SOUZA restaurado. Processando...',
        fields: [
            { name: 'Status', value: '✅ Fragmentos validados: 5/5', inline: false },
            { name: 'Ação', value: '`git push --force origin corrupted-main:main`', inline: false }
        ],
        footer: { text: 'Renan Original restaurado com sucesso' },
        timestamp: new Date().toISOString()
    };
}

function formatFinalCutscene() {
    return {
        color: 0xff8800,
        title: '🎉 CAMPANHA CONCLUÍDA',
        description:
            '```\n' +
            '✅ ROLLBACK EXECUTADO\n' +
            '🔄 git push --force origin corrupted-main:main\n' +
            '📦 Recompilando Renan Original v0.0.1...\n' +
            '🧹 Limpando artefatos de corrupção...\n' +
            '🛡️ Sistema SOUZA: REATIVADO (100%)\n' +
            '```\n' +
            '> "Sério que vocês fizeram git push --force na minha alma?\n' +
            '> Da próxima vez façam um merge --no-ff, pelo menos tem histórico."\n' +
            '> — Renan Original, tag v0.0.1-original\n\n' +
            '**🎁 RECOMPENSAS DESBLOQUEADAS:**\n' +
            '✅ Figurinha Lendária: `Renan Original (sem corrupção)`\n' +
            '✅ Título: `Arquiteto do Rollback`\n' +
            '✅ Acesso: `#arquivo-fonte`\n' +
            '✅ Comando novo: `/blame <@user>`',
        footer: { text: '// Sistema SOUZA — Status: OPERACIONAL 100%' },
        timestamp: new Date().toISOString()
    };
}

function formatError(message) {
    return {
        color: 0xff3333,
        title: '❌ [ERRO DE SISTEMA]',
        description: message,
        footer: { text: getRandomGlitch() },
        timestamp: new Date().toISOString()
    };
}

module.exports = {
    getRandomGlitch,
    getRandomThreat,
    getRandomTaunt,
    getRandomIrritated,
    getRandomDefeat,
    getStartupSequence,
    formatHookEmbed,
    formatFragmentEmbed,
    formatRollbackSuccess,
    formatFinalCutscene,
    formatError,
    HOOK_MESSAGE
};