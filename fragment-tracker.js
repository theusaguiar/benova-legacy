/**
 * Fragment Tracker - Sistema de rastreamento de fragmentos coletados
 * Compartilhado entre site (localStorage) e bot (memória/arquivo)
 *
 * Fragmentos:
 * 1. FRAGMENTO_1 - Commit órfão (fragmento_1.txt)
 * 2. FRAGMENTO_2 - Conciliação financeira (conciliacao_legado.xlsx)
 * 3. FRAGMENTO_3 - Stash@{2} (/stash show stash@{2} no bot)
 * 4. FRAGMENTO_4 - Verificação GPG Chave C (/assinatura.gpg)
 * 5. FRAGMENTO_5 - Tag v0.0.1-original (/tags.html) - HASH FINAL
 */

// Chaves do localStorage
const STORAGE_KEYS = {
    FRAGMENTS_COLLECTED: 'benegados_fragments_collected',
    FRAGMENT_TIMESTAMPS: 'benegados_fragment_timestamps',
    USER_ID: 'benegados_user_id',
    ROLLBACK_ATTEMPTS: 'benegados_rollback_attempts',
    LAST_ROLLBACK_ATTEMPT: 'benegados_last_rollback_attempt'
};

// IDs dos fragmentos (1-5)
const FRAGMENT_IDS = [1, 2, 3, 4, 5];

// Gerar ID único do usuário (persistido)
function getUserId() {
    let userId = localStorage.getItem(STORAGE_KEYS.USER_ID);
    if (!userId) {
        userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem(STORAGE_KEYS.USER_ID, userId);
    }
    return userId;
}

// Obter fragmentos coletados
function getCollectedFragments() {
    const stored = localStorage.getItem(STORAGE_KEYS.FRAGMENTS_COLLECTED);
    if (!stored) return [];
    try {
        return JSON.parse(stored);
    } catch {
        return [];
    }
}

// Verificar se fragmento específico foi coletado
function hasFragment(fragmentId) {
    const collected = getCollectedFragments();
    return collected.includes(fragmentId);
}

// Coletar fragmento
function collectFragment(fragmentId) {
    if (!FRAGMENT_IDS.includes(fragmentId)) {
        console.warn(`[FragmentTracker] Fragmento inválido: ${fragmentId}`);
        return false;
    }

    const collected = getCollectedFragments();
    if (collected.includes(fragmentId)) {
        return true; // Já coletado
    }

    collected.push(fragmentId);
    localStorage.setItem(STORAGE_KEYS.FRAGMENTS_COLLECTED, JSON.stringify(collected));

    // Registrar timestamp
    const timestamps = getFragmentTimestamps();
    timestamps[fragmentId] = Date.now();
    localStorage.setItem(STORAGE_KEYS.FRAGMENT_TIMESTAMPS, JSON.stringify(timestamps));

    console.log(`[FragmentTracker] Fragmento ${fragmentId} coletado! Total: ${collected.length}/5`);
    dispatchFragmentEvent('fragmentCollected', { fragmentId, totalCollected: collected.length });
    return true;
}

// Obter timestamps dos fragmentos
function getFragmentTimestamps() {
    const stored = localStorage.getItem(STORAGE_KEYS.FRAGMENT_TIMESTAMPS);
    if (!stored) return {};
    try {
        return JSON.parse(stored);
    } catch {
        return {};
    }
}

// Verificar se todos os 5 fragmentos foram coletados
function hasAllFragments() {
    const collected = getCollectedFragments();
    return FRAGMENT_IDS.every(id => collected.includes(id));
}

// Verificar se pode acessar o hash final (fragmento 5)
function canAccessFinalHash() {
    // Precisa ter coletado fragmentos 1-4
    const collected = getCollectedFragments();
    return [1, 2, 3, 4].every(id => collected.includes(id));
}

// Obter progresso (0-5)
function getProgress() {
    return getCollectedFragments().length;
}

// Obter próximo fragmento necessário
function getNextRequiredFragment() {
    const collected = getCollectedFragments();
    for (const id of FRAGMENT_IDS) {
        if (!collected.includes(id)) return id;
    }
    return null; // Todos coletados
}

// Rate limiting para tentativas de ROLLBACK
function canAttemptRollback() {
    const attempts = getRollbackAttempts();
    const lastAttempt = getLastRollbackAttempt();
    const now = Date.now();

    // Resetar contagem se passou mais de 1 hora
    if (now - lastAttempt > 60 * 60 * 1000) {
        resetRollbackAttempts();
        return { allowed: true, attempts: 0, cooldownRemaining: 0 };
    }

    // Máximo 5 tentativas por hora
    if (attempts >= 5) {
        const cooldownRemaining = 60 * 60 * 1000 - (now - lastAttempt);
        return { allowed: false, attempts, cooldownRemaining };
    }

    return { allowed: true, attempts, cooldownRemaining: 0 };
}

function recordRollbackAttempt(success = false) {
    const attempts = getRollbackAttempts() + 1;
    localStorage.setItem(STORAGE_KEYS.ROLLBACK_ATTEMPTS, attempts.toString());
    localStorage.setItem(STORAGE_KEYS.LAST_ROLLBACK_ATTEMPT, Date.now().toString());

    if (success) {
        // Resetar em caso de sucesso
        resetRollbackAttempts();
    }

    return getRollbackAttempts();
}

function getRollbackAttempts() {
    const stored = localStorage.getItem(STORAGE_KEYS.ROLLBACK_ATTEMPTS);
    return stored ? parseInt(stored, 10) : 0;
}

function getLastRollbackAttempt() {
    const stored = localStorage.getItem(STORAGE_KEYS.LAST_ROLLBACK_ATTEMPT);
    return stored ? parseInt(stored, 10) : 0;
}

function resetRollbackAttempts() {
    localStorage.setItem(STORAGE_KEYS.ROLLBACK_ATTEMPTS, '0');
    localStorage.setItem(STORAGE_KEYS.LAST_ROLLBACK_ATTEMPT, '0');
}

// Event system para reagir a coletas
const eventListeners = {};

function dispatchFragmentEvent(eventName, detail) {
    const event = new CustomEvent(`benegados:${eventName}`, { detail });
    window.dispatchEvent(event);

    if (eventListeners[eventName]) {
        eventListeners[eventName].forEach(cb => cb(detail));
    }
}

function onFragmentEvent(eventName, callback) {
    if (!eventListeners[eventName]) eventListeners[eventName] = [];
    eventListeners[eventName].push(callback);
}

// Reset completo (para debug/teste)
function resetAll() {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
    console.log('[FragmentTracker] Todos os dados resetados');
}

// Auto-coletar fragmentos baseado em ações do usuário no site
function setupAutoCollection() {
    // Fragmento 1: Acessou fragmento_1.txt
    if (window.location.pathname.includes('fragmento_1.txt') ||
        window.location.pathname.includes('fragmento_1')) {
        collectFragment(1);
    }

    // Fragmento 2: Acessou conciliacao_legado.xlsx
    if (window.location.pathname.includes('conciliacao_legado')) {
        collectFragment(2);
    }

    // Fragmento 4: Acessou assinatura.gpg
    if (window.location.pathname.includes('assinatura.gpg')) {
        collectFragment(4);
    }

    // Fragmento 5: Acessou tags.html (mas só libera se tiver 1-4)
    if (window.location.pathname.includes('tags.html')) {
        // Não auto-coletar aqui - só verifica permissão
    }
}

// Expor globalmente
window.FragmentTracker = {
    getUserId,
    getCollectedFragments,
    hasFragment,
    collectFragment,
    getFragmentTimestamps,
    hasAllFragments,
    canAccessFinalHash,
    getProgress,
    getNextRequiredFragment,
    canAttemptRollback,
    recordRollbackAttempt,
    getRollbackAttempts,
    resetRollbackAttempts,
    resetAll,
    setupAutoCollection,
    onFragmentEvent,
    FRAGMENT_IDS,
    STORAGE_KEYS
};

// Auto-inicializar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setupAutoCollection();
        console.log('[FragmentTracker] Inicializado - User:', getUserId(), 'Progress:', getProgress(), '/5');
    });
} else {
    setupAutoCollection();
    console.log('[FragmentTracker] Inicializado - User:', getUserId(), 'Progress:', getProgress(), '/5');
}