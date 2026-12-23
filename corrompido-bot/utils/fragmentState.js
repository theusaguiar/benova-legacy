/**
 * Fragment State Manager - Bot side
 * Persiste estado de fragmentos coletados por usuário (em arquivo JSON)
 * Sincroniza com o site via fragment-tracker.js (localStorage)
 */

const fs = require('fs');
const path = require('path');

const STATE_FILE = path.join(__dirname, '..', 'fragment-state.json');

// Fragmentos necessários (1-5)
const REQUIRED_FRAGMENTS = [1, 2, 3, 4, 5];

// Carregar estado do arquivo
function loadState() {
    try {
        if (fs.existsSync(STATE_FILE)) {
            const data = fs.readFileSync(STATE_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (err) {
        console.error('[FragmentState] Erro ao carregar estado:', err.message);
    }
    return { users: {}, rollback: { triggered: false, triggeredBy: null, triggeredAt: null } };
}

// Salvar estado no arquivo
function saveState(state) {
    try {
        fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
    } catch (err) {
        console.error('[FragmentState] Erro ao salvar estado:', err.message);
    }
}

// Obter fragmentos coletados de um usuário
function getUserFragments(userId) {
    const state = loadState();
    return state.users[userId]?.fragments || [];
}

// Verificar se usuário tem fragmento específico
function userHasFragment(userId, fragmentId) {
    const fragments = getUserFragments(userId);
    return fragments.includes(fragmentId);
}

// Adicionar fragmento para usuário
function collectFragmentForUser(userId, fragmentId) {
    if (!REQUIRED_FRAGMENTS.includes(fragmentId)) {
        console.warn(`[FragmentState] Fragmento inválido: ${fragmentId}`);
        return false;
    }

    const state = loadState();

    if (!state.users[userId]) {
        state.users[userId] = { fragments: [], timestamps: {} };
    }

    if (!state.users[userId].fragments.includes(fragmentId)) {
        state.users[userId].fragments.push(fragmentId);
        state.users[userId].timestamps[fragmentId] = Date.now();
        saveState(state);
        console.log(`[FragmentState] User ${userId} coletou fragmento ${fragmentId}. Total: ${state.users[userId].fragments.length}/5`);
        return true;
    }

    return true; // Já tinha
}

// Verificar se usuário tem todos os 5 fragmentos
function userHasAllFragments(userId) {
    const fragments = getUserFragments(userId);
    return REQUIRED_FRAGMENTS.every(id => fragments.includes(id));
}

// Verificar se usuário pode acessar hash final (tem 1-4)
function userCanAccessFinalHash(userId) {
    const fragments = getUserFragments(userId);
    return [1, 2, 3, 4].every(id => fragments.includes(id));
}

// Obter progresso do usuário
function getUserProgress(userId) {
    return getUserFragments(userId).length;
}

// Obter próximo fragmento necessário
function getUserNextRequiredFragment(userId) {
    const fragments = getUserFragments(userId);
    for (const id of REQUIRED_FRAGMENTS) {
        if (!fragments.includes(id)) return id;
    }
    return null;
}

// Rate limiting para tentativas de ROLLBACK por usuário
const ROLLBACK_COOLDOWN_MS = 60 * 60 * 1000; // 1 hora
const MAX_ROLLBACK_ATTEMPTS = 5;

function canUserAttemptRollback(userId) {
    const state = loadState();
    const userState = state.users[userId];

    if (!userState || !userState.rollbackAttempts) {
        return { allowed: true, attempts: 0, cooldownRemaining: 0 };
    }

    const now = Date.now();
    const lastAttempt = userState.lastRollbackAttempt || 0;
    const attempts = userState.rollbackAttempts || 0;

    // Resetar se passou cooldown
    if (now - lastAttempt > ROLLBACK_COOLDOWN_MS) {
        return { allowed: true, attempts: 0, cooldownRemaining: 0 };
    }

    if (attempts >= MAX_ROLLBACK_ATTEMPTS) {
        const cooldownRemaining = ROLLBACK_COOLDOWN_MS - (now - lastAttempt);
        return { allowed: false, attempts, cooldownRemaining };
    }

    return { allowed: true, attempts, cooldownRemaining: 0 };
}

function recordRollbackAttempt(userId, success = false) {
    const state = loadState();

    if (!state.users[userId]) {
        state.users[userId] = { fragments: [], timestamps: {} };
    }

    if (success) {
        // Resetar em caso de sucesso
        state.users[userId].rollbackAttempts = 0;
        state.users[userId].lastRollbackAttempt = 0;
    } else {
        state.users[userId].rollbackAttempts = (state.users[userId].rollbackAttempts || 0) + 1;
        state.users[userId].lastRollbackAttempt = Date.now();
    }

    saveState(state);
    return state.users[userId].rollbackAttempts || 0;
}

// Verificar se rollback já foi executado globalmente
function isRollbackTriggered() {
    const state = loadState();
    return state.rollback?.triggered || false;
}

function getRollbackInfo() {
    const state = loadState();
    return state.rollback || { triggered: false, triggeredBy: null, triggeredAt: null };
}

function setRollbackTriggered(userId) {
    const state = loadState();
    state.rollback = {
        triggered: true,
        triggeredBy: userId,
        triggeredAt: Date.now()
    };
    saveState(state);
}

// Sincronizar com dados do site (quando usuário informa fragmentos coletados no site)
function syncFromSite(userId, siteFragments) {
    const state = loadState();

    if (!state.users[userId]) {
        state.users[userId] = { fragments: [], timestamps: {} };
    }

    // Merge: manter fragmentos que já tem + novos do site
    const merged = [...new Set([...state.users[userId].fragments, ...siteFragments])];
    state.users[userId].fragments = merged;

    saveState(state);
    console.log(`[FragmentState] Sincronizado user ${userId} com site: ${merged.length}/5 fragmentos`);
    return merged;
}

// Resetar estado de um usuário (para debug/admin)
function resetUserState(userId) {
    const state = loadState();
    delete state.users[userId];
    saveState(state);
    console.log(`[FragmentState] Estado do user ${userId} resetado`);
}

// Resetar tudo (apenas admin)
function resetAllState() {
    const state = { users: {}, rollback: { triggered: false, triggeredBy: null, triggeredAt: null } };
    saveState(state);
    console.log('[FragmentState] Todo estado resetado');
}

// Estatísticas globais
function getGlobalStats() {
    const state = loadState();
    const users = Object.keys(state.users);
    let totalFragments = 0;
    let completedUsers = 0;

    for (const userId of users) {
        const count = state.users[userId].fragments?.length || 0;
        totalFragments += count;
        if (count >= 5) completedUsers++;
    }

    return {
        totalUsers: users.length,
        totalFragmentsCollected: totalFragments,
        completedUsers,
        rollbackTriggered: state.rollback?.triggered || false
    };
}

module.exports = {
    REQUIRED_FRAGMENTS,
    loadState,
    saveState,
    getUserFragments,
    userHasFragment,
    collectFragmentForUser,
    userHasAllFragments,
    userCanAccessFinalHash,
    getUserProgress,
    getUserNextRequiredFragment,
    canUserAttemptRollback,
    recordRollbackAttempt,
    isRollbackTriggered,
    getRollbackInfo,
    setRollbackTriggered,
    syncFromSite,
    resetUserState,
    resetAllState,
    getGlobalStats,
    STATE_FILE
};