/**
 * BENOVA LEGACY SYSTEM — Terminal Interativo
 * Carrega commits.json, renderiza log, detecta commit órfão
 */

(async function() {
    'use strict';

    // ========== CONFIG ==========
    const COMMITS_URL = 'commits.json';
    const ORPHAN_HASH = 'f0e1d2c3b4a5'; // Hash do commit órfão
    const FRAGMENT_1_URL = 'fragmento_1.html';

    // ========== DOM ELEMENTS ==========
    const terminalBody = document.getElementById('terminal-body');
    const loadingLine = document.getElementById('loading-line');
    const timestampEl = document.getElementById('timestamp');
    const orphanHint = document.getElementById('orphan-hint');

    // ========== STATE ==========
    let commits = [];
    let orphanCommit = null;

    // ========== INIT ==========
    function init() {
        startClock();
        loadCommits();
        setupOrphanHint();
        setupKeyboardShortcuts();
    }

    // ========== CLOCK ==========
    function startClock() {
        function update() {
            const now = new Date();
            timestampEl.textContent = now.toLocaleTimeString('pt-BR', { hour12: false });
        }
        update();
        setInterval(update, 1000);
    }

    // ========== LOAD COMMITS ==========
    async function loadCommits() {
        try {
            const response = await fetch(COMMITS_URL);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            commits = await response.json();

            // Encontrar commit órfão (sem parent ou com flag especial)
            orphanCommit = commits.find(c => c.hash === ORPHAN_HASH || c.orphan === true);

            // Simular carregamento
            await sleep(800);
            renderCommits();
        } catch (err) {
            showError(`Falha ao carregar commits: ${err.message}`);
        }
    }

    // ========== RENDER COMMITS ==========
    function renderCommits() {
        // Remover loading
        loadingLine.remove();

        // Ordenar por data (mais recente primeiro)
        const sorted = [...commits].sort((a, b) => new Date(b.date) - new Date(a.date));

        sorted.forEach((commit, index) => {
            const isOrphan = commit.hash === ORPHAN_HASH || commit.orphan === true;
            const line = createCommitLine(commit, isOrphan, index);
            terminalBody.appendChild(line);

            // Stagger animation
            line.style.animationDelay = `${index * 50}ms`;
        });

        // Atualizar dica do órfão
        if (orphanCommit) {
            orphanHint.style.opacity = '0.6';
            orphanHint.title = `Hash: ${ORPHAN_HASH} — Acesse fragmento_1.txt`;
        }
    }

    // ========== CREATE COMMIT LINE ==========
    function createCommitLine(commit, isOrphan, index) {
        const line = document.createElement('div');
        line.className = `output-line commit-line${isOrphan ? ' orphan' : ''}`;
        line.dataset.hash = commit.hash;

        // Graph visualization simplificado
        const graphChars = isOrphan ? '◆ ' : (index === 0 ? '● ' : '│ ');

        line.innerHTML = `
            <span class="prompt">benova-legacy@main:~$</span>
            <span class="cmd">
                <span class="commit-graph">${graphChars}</span>
                <span class="commit-hash">${commit.hash}</span>
                <span class="commit-msg">${escapeHtml(commit.msg)}</span>
                <span class="commit-author">${escapeHtml(commit.author)}</span>
                <span class="commit-date">${commit.date}</span>
                ${commit.ref ? `<span class="commit-ref">(${escapeHtml(commit.ref)})</span>` : ''}
                ${isOrphan ? '<span class="orphan-badge">ÓRFÃO</span>' : ''}
            </span>
        `;

        // Click para ver detalhes
        line.addEventListener('click', () => showCommitModal(commit, isOrphan));
        line.style.cursor = 'pointer';

        return line;
    }

    // ========== COMMIT MODAL ==========
    function showCommitModal(commit, isOrphan) {
        // Remover modal anterior se existir
        const existing = document.querySelector('.modal-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay active';
        overlay.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3 class="modal-title">DETALHES DO COMMIT ${isOrphan ? '<span class="orphan-badge">ÓRFÃO</span>' : ''}</h3>
                    <button class="modal-close" aria-label="Fechar">FECHAR</button>
                </div>
                <div class="modal-body">
                    <div class="commit-detail">
                        <div class="detail-row">
                            <span class="detail-label">Hash:</span>
                            <span class="detail-value hash">${commit.hash}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Mensagem:</span>
                            <span class="detail-value msg">${escapeHtml(commit.msg)}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Autor:</span>
                            <span class="detail-value author">${escapeHtml(commit.author)}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Data:</span>
                            <span class="detail-value">${commit.date}</span>
                        </div>
                        ${commit.ref ? `
                        <div class="detail-row">
                            <span class="detail-label">Ref:</span>
                            <span class="detail-value ref">${escapeHtml(commit.ref)}</span>
                        </div>
                        ` : ''}
                        ${isOrphan ? `
                        <div class="fragment-reveal">
                            <h4>⚠️ COMMIT ÓRFÃO DETECTADO</h4>
                            <div class="fragment-content">Este commit não possui parent no histórico.
A mensagem sugere um fragmento oculto:
"${escapeHtml(commit.msg)}"

Acesse: <a href="${FRAGMENT_1_URL}" style="color: var(--accent-magenta); text-decoration: underline;">fragmento_1.txt</a></div>
                        </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;

        // Fechar modal
        overlay.querySelector('.modal-close').addEventListener('click', () => overlay.remove());
        overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

        document.body.appendChild(overlay);

        // Trap focus
        const closeBtn = overlay.querySelector('.modal-close');
        closeBtn.focus();
    }

    // ========== ORPHAN HINT ==========
    function setupOrphanHint() {
        orphanHint.addEventListener('click', (e) => {
            e.preventDefault();
            if (orphanCommit) {
                showCommitModal(orphanCommit, true);
            }
        });
    }

    // ========== KEYBOARD SHORTCUTS ==========
    function setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // F2 - Commits raw
            if (e.key === 'F2') {
                e.preventDefault();
                window.open('commits.json', '_blank');
            }
            // F3 - Tags (protegido - precisa de fragmentos 1-4)
            if (e.key === 'F3') {
                e.preventDefault();
                if (window.FragmentTracker && window.FragmentTracker.canAccessFinalHash()) {
                    window.location.href = 'tags.html';
                } else {
                    const progress = window.FragmentTracker ? window.FragmentTracker.getProgress() : 0;
                    const nextRequired = window.FragmentTracker ? window.FragmentTracker.getNextRequiredFragment() : 1;
                    const fragmentNames = {
                        1: 'FRAGMENTO_1 (fragmento_1.txt)',
                        2: 'FRAGMENTO_2 (conciliacao_legado.xlsx)',
                        3: 'FRAGMENTO_3 (/stash show stash@{2} no bot)',
                        4: 'FRAGMENTO_4 (assinatura.gpg)'
                    };
                    alert(`🔒 ACESSO RESTRITO — F3 BLOQUEADO\n\n` +
                        `Você precisa coletar os 4 primeiros fragmentos para acessar as tags.\n\n` +
                        `Progresso: ${progress}/5\n` +
                        `Próximo: ${fragmentNames[nextRequired] || 'Desconhecido'}\n\n` +
                        `Dica: Use F2 para ver commits.json, F4 para assinaturas GPG.`);
                }
            }
            // F4 - Assinaturas GPG
            if (e.key === 'F4') {
                e.preventDefault();
                window.location.href = 'assinatura.gpg';
            }
            // Escape - fechar modais
            if (e.key === 'Escape') {
                const modal = document.querySelector('.modal-overlay');
                if (modal) modal.remove();
            }
        });
    }

    // ========== UTILS ==========
    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function showError(msg) {
        loadingLine.innerHTML = `
            <span class="prompt">benova-legacy@main:~$</span>
            <span class="cmd" style="color: var(--accent-red);">ERRO: ${escapeHtml(msg)}</span>
        `;
    }

    // ========== TAGS ACCESS CHECK ==========
    function checkTagsAccess(event) {
        if (window.FragmentTracker && window.FragmentTracker.canAccessFinalHash()) {
            return true; // Permitir navegação
        }

        event.preventDefault();
        const progress = window.FragmentTracker ? window.FragmentTracker.getProgress() : 0;
        const nextRequired = window.FragmentTracker ? window.FragmentTracker.getNextRequiredFragment() : 1;
        const fragmentNames = {
            1: 'FRAGMENTO_1 (fragmento_1.txt)',
            2: 'FRAGMENTO_2 (conciliacao_legado.xlsx)',
            3: 'FRAGMENTO_3 (/stash show stash@{2} no bot)',
            4: 'FRAGMENTO_4 (assinatura.gpg)'
        };
        alert(`🔒 ACESSO RESTRITO — TAGS BLOQUEADAS\n\n` +
            `Você precisa coletar os 4 primeiros fragmentos para acessar as tags.\n\n` +
            `Progresso: ${progress}/5\n` +
            `Próximo: ${fragmentNames[nextRequired] || 'Desconhecido'}\n\n` +
            `Dica: Use F2 para ver commits.json, F4 para assinaturas GPG.`);
        return false;
    }

    // ========== START ==========
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();