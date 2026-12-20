// Confusion Button — App Controller, Routing, Events & Simulation Loop

(function () {
  const appEl = document.getElementById('app-root');
  const modalEl = document.getElementById('modal-root');
  const toastEl = document.getElementById('toast-root');

  let studentFeedbackState = { active: false, status: null, time: '' };
  let studentFeedbackTimer = null;
  let simTimer = null;
  let toastTimer = null;
  let modalState = { open: false, mode: 'add' };

  function showToast(message, tone = 'slate') {
    const toneClasses = {
      slate: 'bg-slate-900 text-white',
      emerald: 'bg-emerald-600 text-white',
      amber: 'bg-amber-500 text-amber-950',
      rose: 'bg-rose-600 text-white',
      indigo: 'bg-indigo-600 text-white'
    };
    toastEl.innerHTML = `
      <div class="pointer-events-auto rounded-2xl px-4 py-2.5 text-xs font-semibold shadow-lg flex items-center gap-2 ${toneClasses[tone] || toneClasses.slate}">
        <span>${message}</span>
      </div>
    `;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
  }

  function updateNavHighlight(activeView) {
    document.querySelectorAll('[data-nav-view]').forEach((btn) => {
      const isMatch = btn.dataset.navView === activeView;
      if (btn.dataset.navStyle === 'desktop') {
        btn.className = isMatch
          ? 'rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200/80 px-3.5 py-2 text-xs font-bold transition-all inline-flex items-center gap-1.5 shadow-sm'
          : 'rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent px-3.5 py-2 text-xs font-semibold transition-all inline-flex items-center gap-1.5';
      } else {
        btn.className = isMatch
          ? 'flex flex-1 flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-bold text-indigo-600'
          : 'flex flex-1 flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-800';
      }
    });

    // Update top header active subject badge
    const subj = window.CB_STORE.getActiveSubject();
    const badge = document.getElementById('nav-active-subject');
    if (badge) {
      badge.textContent = `${subj.code} · ${subj.counts.gotIt + subj.counts.unsure + subj.counts.confused} live`;
    }
    const alertBadge = document.getElementById('nav-teacher-alert-dot');
    if (alertBadge) {
      const isAlert = subj.counts.confused >= subj.threshold;
      alertBadge.classList.toggle('hidden', !isAlert);
    }
  }

  function render() {
    const state = window.CB_STORE.getState();
    updateNavHighlight(state.activeView);

    if (state.activeView === 'student') {
      appEl.innerHTML = window.CB_VIEWS.renderStudentView(state, studentFeedbackState);
    } else if (state.activeView === 'teacher') {
      appEl.innerHTML = window.CB_VIEWS.renderTeacherView(state);
      window.CB_CHARTS.bindChartTooltip();
    } else {
      appEl.innerHTML = window.CB_VIEWS.renderPortfolioView(state);
    }

    modalEl.innerHTML = window.CB_VIEWS.renderSubjectModal(modalState);
  }

  function triggerStudentFeedback(status, source = 'web') {
    window.CB_STORE.recordFeedback(status, { source });
    const now = new Date();
    const hh = String(now.getHours() % 12 || 12);
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    const ampm = now.getHours() >= 12 ? 'PM' : 'AM';

    studentFeedbackState = {
      active: true,
      status,
      time: `${hh}:${mm}:${ss} ${ampm}`
    };
    render();

    clearTimeout(studentFeedbackTimer);
    studentFeedbackTimer = setTimeout(() => {
      studentFeedbackState = { active: false, status: null, time: '' };
      if (window.CB_STORE.getState().activeView === 'student') {
        render();
      }
    }, 2400);
  }

  function pulseSequence(nodeIds, setter) {
    nodeIds.forEach((id, idx) => {
      setTimeout(() => {
        setter(id);
        render();
        const el = document.getElementById(`diag-node-${id}`);
        if (el) {
          el.classList.add('diagram-node-pulse');
        }
      }, idx * 420);
    });
  }

  function toggleSimulation() {
    const state = window.CB_STORE.getState();
    state.autoSimulate = !state.autoSimulate;
    if (state.autoSimulate) {
      showToast('Live class simulation started', 'indigo');
      simTimer = setInterval(() => {
        const r = Math.random();
        const status = r < 0.56 ? 'gotIt' : r < 0.8 ? 'unsure' : 'confused';
        const source = Math.random() < 0.35 ? 'esp32' : 'web';
        window.CB_STORE.recordFeedback(status, { source });
      }, 2200);
    } else {
      clearInterval(simTimer);
      simTimer = null;
      showToast('Live class simulation paused', 'slate');
    }
    render();
  }

  function syncRouteFromHash() {
    const hash = (window.location.hash || '').replace('#', '').toLowerCase();
    if (hash === 'teacher' || hash === 'student' || hash === 'portfolio') {
      window.CB_STORE.setView(hash);
    }
  }

  // Global delegated click handler
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action], [data-nav-view]');
    if (!target) return;

    // Navigation buttons
    if (target.dataset.navView) {
      const view = target.dataset.navView;
      window.location.hash = view;
      window.CB_STORE.setView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const action = target.dataset.action;

    switch (action) {
      case 'switch-view': {
        const v = target.dataset.view;
        window.location.hash = v;
        window.CB_STORE.setView(v);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      }

      case 'student-feedback': {
        triggerStudentFeedback(target.dataset.status, 'web');
        break;
      }

      case 'quick-click': {
        const status = target.dataset.status;
        window.CB_STORE.recordFeedback(status, { source: 'web' });
        const labels = { gotIt: '+1 Got it recorded', unsure: '+1 Unsure recorded', confused: '+1 Confused recorded' };
        const tones = { gotIt: 'emerald', unsure: 'amber', confused: 'rose' };
        showToast(labels[status], tones[status]);
        break;
      }

      case 'toggle-sim':
        toggleSimulation();
        break;

      case 'export-csv':
        window.CB_STORE.exportCsv();
        showToast('Exported CSV report for active subject', 'emerald');
        break;

      case 'reset-subject':
        if (simTimer) {
          clearInterval(simTimer);
          simTimer = null;
          window.CB_STORE.getState().autoSimulate = false;
        }
        window.CB_STORE.resetActiveSubject();
        showToast('Active subject restored to baseline data', 'slate');
        break;

      case 'dismiss-alert':
        window.CB_STORE.dismissAlertForActive();
        showToast('High confusion alert marked as reviewed', 'emerald');
        break;

      case 'chart-mode':
        window.CB_STORE.setChartMode(target.dataset.mode);
        break;

      case 'toggle-series':
        window.CB_STORE.toggleSeries(target.dataset.series);
        break;

      case 'select-spike':
        window.CB_STORE.setSelectedSpike(parseInt(target.dataset.index, 10));
        break;

      case 'open-add-subject':
        modalState = { open: true, mode: 'add' };
        render();
        break;

      case 'open-edit-subject':
        modalState = { open: true, mode: 'edit' };
        render();
        break;

      case 'close-modal':
        modalState = { open: false, mode: 'add' };
        render();
        break;

      case 'close-modal-backdrop':
        if (e.target === target) {
          modalState = { open: false, mode: 'add' };
          render();
        }
        break;

      case 'delete-subject': {
        const id = target.dataset.subjectId;
        if (window.CB_STORE.deleteSubject(id)) {
          modalState = { open: false, mode: 'add' };
          showToast('Subject removed', 'slate');
          render();
        }
        break;
      }

      case 'select-flow-node':
        window.CB_STORE.setFlowNode(target.dataset.id);
        break;

      case 'animate-flow':
        pulseSequence(['flow-click', 'flow-db', 'flow-dash'], (id) => window.CB_STORE.setFlowNode(id));
        showToast('Simulating anonymous click → DB → dashboard', 'indigo');
        break;

      case 'select-hw-node':
        window.CB_STORE.setHardwareNode(target.dataset.id);
        break;

      case 'hw-press': {
        const status = target.dataset.status;
        window.CB_STORE.recordFeedback(status, { source: 'esp32' });
        pulseSequence(
          ['hw-buttons', 'hw-esp32', 'hw-wifi', 'hw-server', 'hw-dash'],
          (id) => window.CB_STORE.setHardwareNode(id)
        );
        const label = status === 'gotIt' ? 'Green (Got it)' : status === 'unsure' ? 'Yellow (Unsure)' : 'Red (Confused)';
        const tone = status === 'gotIt' ? 'emerald' : status === 'unsure' ? 'amber' : 'rose';
        showToast(`ESP32 sent ${label} → live dashboard updated`, tone);
        break;
      }
    }
  });

  // Delegated change handler for selects & threshold input
  document.addEventListener('change', (e) => {
    const action = e.target.dataset && e.target.dataset.action;
    if (!action) return;

    if (action === 'change-subject') {
      window.CB_STORE.setActiveSubject(e.target.value);
      const subj = window.CB_STORE.getActiveSubject();
      showToast(`Switched to ${subj.code} — ${subj.name}`, 'indigo');
    } else if (action === 'change-topic') {
      window.CB_STORE.setCurrentTopic(e.target.value);
      showToast(`Active topic set to "${e.target.value}"`, 'slate');
    } else if (action === 'change-threshold') {
      window.CB_STORE.setThreshold(e.target.value);
    }
  });

  // Subject Add / Edit Form Submit
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'subject-form') return;
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    const payload = {
      code: fd.get('code'),
      name: fd.get('name'),
      instructor: fd.get('instructor'),
      room: fd.get('room'),
      threshold: fd.get('threshold'),
      enrolled: fd.get('enrolled'),
      currentTopic: fd.get('currentTopic'),
      topics: fd.get('topics')
    };

    if (form.dataset.mode === 'edit' && form.dataset.subjectId) {
      window.CB_STORE.updateSubject(form.dataset.subjectId, payload);
      showToast(`Updated ${payload.code.toUpperCase()} settings`, 'emerald');
    } else {
      const created = window.CB_STORE.addSubject(payload);
      showToast(`Created & switched to ${created.code} — ${created.name}`, 'emerald');
    }
    modalState = { open: false, mode: 'add' };
    render();
  });

  // Keyboard shortcuts (1, 2, 3 on Student view; Escape to close modal)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalState.open) {
      modalState = { open: false, mode: 'add' };
      render();
      return;
    }
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || modalState.open) return;

    if (window.CB_STORE.getState().activeView === 'student') {
      if (e.key === '1') triggerStudentFeedback('gotIt', 'web');
      if (e.key === '2') triggerStudentFeedback('unsure', 'web');
      if (e.key === '3') triggerStudentFeedback('confused', 'web');
    }
  });

  // Cross-tab storage fallback
  window.addEventListener('storage', (e) => {
    if (e.key === 'confusion_button_state_v2') {
      render();
    }
  });

  window.addEventListener('hashchange', syncRouteFromHash);

  // Subscribe & initial render
  window.CB_STORE.subscribe(render);
  syncRouteFromHash();
  render();
})();
