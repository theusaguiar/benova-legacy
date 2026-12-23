/**
 * Dados da campanha Operação Código Fonte
 * Centraliza hashes, fragmentos, validações
 */

const { userHasAllFragments, userCanAccessFinalHash, getUserFragments, collectFragmentForUser, canUserAttemptRollback, recordRollbackAttempt, isRollbackTriggered, setRollbackTriggered } = require('./fragmentState');

// Hash do commit órfão (etapa 1)
const ORPHAN_COMMIT_HASH = 'f0e1d2c3b4a5';

// Valor da conciliação (etapa 2)
const CONCILIACAO_SOMA = '7274.08';

// Hash final do ROLLBACK (concatenação dos fragmentos 1-3)
const FINAL_ROLLBACK_HASH = 'f0e1d2c3b4a57274.08MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAmQENBGBj8dUICAD3bX3f5kL3mN2oP4qR6sT8uV0vW2xY4zA6bC8dE0fG2hJ4k';

// Fragmentos da campanha
const FRAGMENTS = {
    1: {
        id: 1,
        name: 'FRAGMENTO_1',
        source: 'commit órfão',
        content: `-----BEGIN ORIGINAL SIGNATURE-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAwJENcKd4tQJF3hK7X9m2R
vY8nH4pG5sP1qL6wF8aB3cD2eE7fG9hJ4kK6mL1nM8oP3qR5sT7uV2vW4xY6zA8b
C1dE3fG5hJ7kL9mN2oP4qR6sT8uV0vW2xY4zA6bC8dE0fG2hJ4k6lM8nO1pQ3rS
5tU7vW9xY1zA3bC5dE7fG9hJ1kL3mN5oP7qR9sT1uV3vW5xY7zA9bC1dE3fG5hJ
7kL9mN2oP4qR6sT8uVwIDAQAB
-----END ORIGINAL SIGNATURE-----`,
        hint: 'O que mudou na conciliação de junho 2019 que ninguém notou? Três diferenças absolutas somam 7274.08'
    },
    2: {
        id: 2,
        name: 'FRAGMENTO_2',
        source: 'conciliação financeira',
        content: `VALOR_CHAVE: ${CONCILIACAO_SOMA}`,
        hint: 'Some os valores absolutos das 3 linhas alteradas: 2718.28 + 1414.21 + 3141.59 = 7274.08'
    },
    3: {
        id: 3,
        name: 'FRAGMENTO_3',
        source: 'stash@{2}',
        content: `-----BEGIN ORIGINAL SIGNATURE-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...
-----END ORIGINAL SIGNATURE-----`,
        hint: 'A assinatura do Renan original está em /assinatura.gpg. Mas qual das 3 chaves valida?'
    },
    4: {
        id: 4,
        name: 'FRAGMENTO_4',
        source: 'verificação GPG (chave C)',
        content: `-----BEGIN ORIGINAL SIGNATURE-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...
-----END ORIGINAL SIGNATURE-----`,
        hint: 'A tag v0.0.1-original contém o hash final. Acesse /tags.html'
    },
    5: {
        id: 5,
        name: 'FRAGMENTO_5',
        source: 'tag v0.0.1-original (não pushada)',
        content: `HASH_FINAL: ${FINAL_ROLLBACK_HASH}`,
        hint: 'Use ROLLBACK:<hash> no canal #rollbacks'
    }
};

// Chaves GPG (para referência)
const GPG_KEYS = {
    A: {
        id: 'A',
        name: 'Renan Corrompido',
        keyId: '0x7A3B5C9D',
        valid: false,
        description: 'Chave corrompida - NÃO verifica fragmento_1'
    },
    B: {
        id: 'B',
        name: 'Benova Corporate',
        keyId: '0x3B5D7E9F',
        valid: false,
        description: 'Chave da empresa - VÁLIDA mas não assina fragmento_1'
    },
    C: {
        id: 'C',
        name: 'Renan Original',
        keyId: '0x1A2B3C4D',
        valid: true,
        description: 'Chave original - VERIFICA fragmento_1.txt ✓'
    }
};

// URLs do site Vercel
const SITE_URL = 'https://benova-legacy-lnpntg0aq-theus23.vercel.app';

// Validação do ROLLBACK - agora verifica fragmentos coletados + rate limiting
function validateRollbackHash(input, userId) {
    const match = input.match(/ROLLBACK:([a-f0-9]{40,})/i);
    if (!match) return { valid: false, reason: 'Formato inválido. Use: ROLLBACK:<hash>' };

    const hash = match[1].toLowerCase();
    const expected = FINAL_ROLLBACK_HASH.toLowerCase();

    // Verificar rate limiting
    const rateLimit = canUserAttemptRollback(userId);
    if (!rateLimit.allowed) {
        const minutes = Math.ceil(rateLimit.cooldownRemaining / 60000);
        return { valid: false, reason: `Muitas tentativas. Aguarde ${minutes} minuto(s) antes de tentar novamente.`, rateLimited: true };
    }

    // Verificar se já foi executado
    if (isRollbackTriggered()) {
        return { valid: false, reason: 'ROLLBACK já foi executado. O sistema foi restaurado.', alreadyTriggered: true };
    }

    // Verificar se usuário tem todos os 5 fragmentos
    if (!userHasAllFragments(userId)) {
        const progress = getUserFragments(userId).length;
        const nextRequired = [1,2,3,4,5].find(id => !getUserFragments(userId).includes(id));
        const fragmentNames = {
            1: 'FRAGMENTO_1 (commit órfão)',
            2: 'FRAGMENTO_2 (conciliação)',
            3: 'FRAGMENTO_3 (stash@{2})',
            4: 'FRAGMENTO_4 (GPG Chave C)',
            5: 'FRAGMENTO_5 (hash final)'
        };
        return { valid: false, reason: `Você tem ${progress}/5 fragmentos. Falta: ${fragmentNames[nextRequired] || 'fragmentos'}. Colete todos antes de tentar o ROLLBACK.`, missingFragments: true };
    }

    // Verificar hash
    if (hash === expected) {
        return { valid: true, hash };
    }

    // Registrar tentativa falha
    recordRollbackAttempt(userId, false);

    return { valid: false, reason: 'Hash incorreto. Verifique a tag v0.0.1-original em /tags.html' };
}

// Validação simples de hash (sem verificação de fragmentos - para uso interno)
function validateRollbackHashOnly(input) {
    const match = input.match(/ROLLBACK:([a-f0-9]{40,})/i);
    if (!match) return { valid: false, reason: 'Formato inválido. Use: ROLLBACK:<hash>' };

    const hash = match[1].toLowerCase();
    const expected = FINAL_ROLLBACK_HASH.toLowerCase();

    if (hash === expected) {
        return { valid: true, hash };
    }

    return { valid: false, reason: 'Hash incorreto' };
}

// Marcar fragmento como coletado via bot
function collectFragment(userId, fragmentId) {
    return collectFragmentForUser(userId, fragmentId);
}

// Verificar fragmentos do usuário
function checkFragmentsCollected(userId) {
    return userHasAllFragments(userId);
}

// Obter progresso do usuário
function getUserFragmentProgress(userId) {
    return {
        collected: getUserFragments(userId),
        count: getUserFragments(userId).length,
        hasAll: userHasAllFragments(userId),
        canAccessFinal: userCanAccessFinalHash(userId),
        nextRequired: [1,2,3,4,5].find(id => !getUserFragments(userId).includes(id))
    };
}

module.exports = {
    ORPHAN_COMMIT_HASH,
    CONCILIACAO_SOMA,
    FINAL_ROLLBACK_HASH,
    FRAGMENTS,
    GPG_KEYS,
    SITE_URL,
    validateRollbackHash,
    validateRollbackHashOnly,
    collectFragment,
    checkFragmentsCollected,
    getUserFragmentProgress,
    userHasAllFragments,
    userCanAccessFinalHash
};