/**
 * Fragment Tracker - Sistema de rastreamento de fragmentos coletados
 *
 * LOGICA:
 * 1. Usuario coleta fragmentos 1-5 no site (auto-coleta ao visitar paginas)
 * 2. Site mostra progresso e permite copiar lista para sincronizar no Discord
 * 3. No Discord: `/sync me 1 2 3 4 5` ou `/sync me` (auto-sync via localStorage)
 * 4. Bot verifica se tem todos os fragmentos
 * 5. Se sim, aceita ROLLBACK:<hash_final> no canal #rollbacks
 */

// Chaves do localStorage
const STORAGE_KEYS = {
    FRAGMENTS_COLLECTED: 'benegados_fragments_collected',
    USER_ID: 'benegados_user_id',
    SYNC_TOKEN: 'benegados_sync_token',
    LAST_SYNC: 'benegados_last_sync'
};

// Fragmentos necessarios (1-5)
const FRAGMENT_IDS = [1, 2, 3, 4, 5];

// Nomes dos fragmentos para exibição
const FRAGMENT_NAMES = {
    1: 'FRAGMENTO_1 (fragmento_1.html)',
    2: 'FRAGMENTO_2 (conciliacao.html)',
    3: 'FRAGMENTO_3 (/stash show stash@{2})',
    4: 'FRAGMENTO_4 (assinatura.gpg)',
    5: 'FRAGMENTO_5 (tags.html - requer 1-4)'
};

// Gerar ID unico do usuario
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

// Coletar fragmento especifico
function collectFragment(fragmentId) {
    if (!FRAGMENT_IDS.includes(fragmentId)) return false;

    const collected = getCollectedFragments();
    if (collected.includes(fragmentId)) return true;

    collected.push(fragmentId);
    localStorage.setItem(STORAGE_KEYS.FRAGMENTS_COLLECTED, JSON.stringify(collected));

    console.log('[FragmentTracker] Fragmento ' + fragmentId + ' coletado! Total: ' + collected.length + '/5');
    updateProgressUI();
    return true;
}

// Verificar se tem todos os fragmentos
function hasAllFragments() {
    const collected = getCollectedFragments();
    return FRAGMENT_IDS.every(id => collected.includes(id));
}

// Verificar se pode ver a tag final (precisa 1-4 primeiro)
function canViewFinalTag() {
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
    return null;
}

// Auto-coletar baseado em pagina
function setupAutoCollection() {
    const path = window.location.pathname;

    if (path.includes('fragmento_1')) collectFragment(1);
    if (path.includes('conciliacao')) collectFragment(2);
    if (path.includes('assinatura.gpg')) collectFragment(4);
}

// Gerar comando de sync para o Discord
function generateSyncCommand() {
    const collected = getCollectedFragments();
    if (collected.length === 0) return null;
    return '/sync me ' + collected.sort((a, b) => a - b).join(' ');
}

// Gerar token de sync (para validar no bot se quiser)
function generateSyncToken() {
    const userId = getUserId();
    const fragments = getCollectedFragments().sort((a, b) => a - b);
    const timestamp = Date.now();
    const token = btoa(JSON.stringify({ userId, fragments, timestamp }));
    localStorage.setItem(STORAGE_KEYS.SYNC_TOKEN, token);
    localStorage.setItem(STORAGE_KEYS.LAST_SYNC, timestamp.toString());
    return token;
}

// Obter token de sync salvo
function getSyncToken() {
    return localStorage.getItem(STORAGE_KEYS.SYNC_TOKEN);
}

// Atualizar UI de progresso (se existir elementos na página)
function updateProgressUI() {
    const progressEl = document.getElementById('fragment-progress');
    const nextEl = document.getElementById('fragment-next');
    const syncCmdEl = document.getElementById('sync-command');
    const syncTokenEl = document.getElementById('sync-token');
    const finalTagEl = document.getElementById('final-tag-section');
    const loginRequiredEl = document.getElementById('login-required');

    const collected = getCollectedFragments();
    const progress = collected.length;
    const hasAll = hasAllFragments();
    const canAccessFinal = canViewFinalTag();
    const nextRequired = getNextRequiredFragment();

    if (progressEl) {
        progressEl.textContent = progress + '/5';
        progressEl.style.color = hasAll ? '#00ff41' : (canAccessFinal ? '#ff8800' : '#ff00ff');
    }

    if (nextEl && nextRequired) {
        nextEl.textContent = FRAGMENT_NAMES[nextRequired] || 'Desconhecido';
    }

    if (syncCmdEl) {
        const cmd = generateSyncCommand();
        if (cmd) {
            syncCmdEl.textContent = cmd;
            syncCmdEl.style.display = 'inline';
        } else {
            syncCmdEl.style.display = 'none';
        }
    }

    if (syncTokenEl) {
        const token = getSyncToken() || generateSyncToken();
        syncTokenEl.textContent = token;
    }

    // Mostrar/esconder tag final
    if (finalTagEl && loginRequiredEl) {
        if (hasAll) {
            finalTagEl.style.display = 'block';
            loginRequiredEl.style.display = 'none';
        } else {
            finalTagEl.style.display = 'none';
            loginRequiredEl.style.display = 'block';
        }
    }
}

// Copiar comando de sync para clipboard
async function copySyncCommand() {
    const cmd = generateSyncCommand();
    if (!cmd) {
        alert('Nenhum fragmento coletado ainda!');
        return;
    }
    try {
        await navigator.clipboard.writeText(cmd);
        const btn = document.getElementById('copy-sync-btn');
        if (btn) {
            const original = btn.textContent;
            btn.textContent = '✅ Copiado!';
            setTimeout(() => { btn.textContent = original; }, 2000);
        }
    } catch (err) {
        console.error('[FragmentTracker] Erro ao copiar:', err);
        // Fallback: mostrar para copiar manual
        prompt('Copie este comando para o Discord:', cmd);
    }
}

// Expor globalmente
window.FragmentTracker = {
    getUserId,
    getCollectedFragments,
    collectFragment,
    hasAllFragments,
    getProgress,
    canViewFinalTag,
    getNextRequiredFragment,
    getSyncToken: () => localStorage.getItem(STORAGE_KEYS.SYNC_TOKEN),
    saveSyncToken: (token) => localStorage.setItem(STORAGE_KEYS.SYNC_TOKEN, token),
    generateSyncCommand,
    generateSyncToken,
    copySyncCommand,
    updateProgressUI,
    FRAGMENT_NAMES
};

// Inicializar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setupAutoCollection();
        updateProgressUI();
    });
} else {
    setupAutoCollection();
    updateProgressUI();
}

// Atualizar UI quando storage mudar (outra aba)
window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEYS.FRAGMENTS_COLLECTED) {
        updateProgressUI();
    }
});