/**
 * Dados da campanha Operação Código Fonte
 * Centraliza hashes, fragmentos, validações
 */

// Hash final do ROLLBACK (concatenação dos fragmentos 1-5)
const FINAL_ROLLBACK_HASH = 'f0e1d2c3b4a57274.08MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAmQENBGBj8dUICAD3bX3f5kL3mN2oP4qR6sT8uV0vW2xY4zA6bC8dE0fG2hJ4k';

// Validação simples do ROLLBACK
function validateRollbackHash(input) {
    if (!input || typeof input !== 'string') return { valid: false, reason: 'Entrada invalida' };

    const upperInput = input.toUpperCase();
    if (!upperInput.startsWith('ROLLBACK:')) return { valid: false, reason: 'Formato invalido. Use: ROLLBACK:<hash>' };

    const providedHash = input.substring(9).trim();

    if (providedHash !== FINAL_ROLLBACK_HASH) {
        return { valid: false, reason: 'Hash incorreto. Verifique o hash em tags.html' };
    }

    return { valid: true, hash: providedHash };
}

// Verificar se pode acessar hash final (tem fragmentos 1-4)
function canAccessFinalHash(fragments) {
    const collected = fragments || [];
    return [1, 2, 3, 4].every(id => collected.includes(id));
}

const ORPHAN_COMMIT_HASH = 'f0e1d2c3b4a5';
const CONCILIACAO_SOMA = '7274.08';
const SITE_URL = 'https://benova-legacy.vercel.app';

const FRAGMENTS = {
    1: {
        id: 1,
        name: 'FRAGMENTO_1',
        source: 'commit orfao',
        hint: 'Acesse fragmento_1.html no site',
        content: '-----BEGIN ORIGINAL SIGNATURE-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAwJENcKd4tQJF3hK7X9m2R\nvY8nH4pG5sP1qL6wF8aB3cD2eE7fG9hJ4kK6mL1nM8oP3qR5sT7uV2vW4xY6zA8b\nC1dE3fG5hJ7kL9mN2oP4qR6sT8uV0vW2xY4zA6bC8dE0fG2hJ4k6lM8nO1pQ3rS\n5tU7vW9xY1zA3bC5dE7fG9hJ1kL3mN5oP7qR9sT1uV3vW5xY7zA9bC1dE3fG5hJ\n7kL9mN2oP4qR6sT8uVwIDAQAB\n-----END ORIGINAL SIGNATURE-----'
    },
    2: {
        id: 2,
        name: 'FRAGMENTO_2',
        source: 'conciliacao financeira',
        hint: 'Some os valores absolutos na conciliacao.html',
        content: 'VALOR_CHAVE: 7274.08'
    },
    3: {
        id: 3,
        name: 'FRAGMENTO_3',
        source: 'stash@{2}',
        hint: 'Use /stash show stash@{2} no Discord',
        content: '-----BEGIN ORIGINAL SIGNATURE-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...\n-----END ORIGINAL SIGNATURE-----'
    },
    4: {
        id: 4,
        name: 'FRAGMENTO_4',
        source: 'verificacao GPG (chave C)',
        hint: 'Teste as 3 chaves GPG em assinatura.gpg',
        content: '-----BEGIN ORIGINAL SIGNATURE-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...\n-----END ORIGINAL SIGNATURE-----'
    },
    5: {
        id: 5,
        name: 'FRAGMENTO_5',
        source: 'tag v0.0.1-original',
        hint: 'Acesse tags.html no site (requer 1-4)',
        content: 'HASH_FINAL: ' + FINAL_ROLLBACK_HASH
    }
};

const GPG_KEYS = {
    A: { id: 'A', name: 'Renan Corrompido', keyId: '0x7A3B5C9D', valid: false },
    B: { id: 'B', name: 'Benova Corporate', keyId: '0x3B5D7E9F', valid: false },
    C: { id: 'C', name: 'Renan Original', keyId: '0x1A2B3C4D', valid: true }
};

module.exports = {
    ORPHAN_COMMIT_HASH,
    CONCILIACAO_SOMA,
    FINAL_ROLLBACK_HASH,
    SITE_URL,
    validateRollbackHash,
    canAccessFinalHash,
    FRAGMENTS,
    GPG_KEYS
};