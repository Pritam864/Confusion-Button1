// Confusion Button — Reactive Client-Side State Store
// Supports localStorage persistence + cross-tab live sync via BroadcastChannel

(function () {
  const STORAGE_KEY = 'confusion_button_state_v2';
  const CHANNEL_NAME = 'confusion_button_sync_v1';

  const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

  function formatNowTime() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function format12Hour(time24) {
    if (!time24 || !time24.includes(':')) return time24 || '—';
    const [hStr, mStr] = time24.split(':');
    let h = parseInt(hStr, 10);
    if (Number.isNaN(h)) return time24;
    const suffix = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${mStr} ${suffix}`;
  }

  function computeAnalytics(subject) {
    // If unmodified baseline snapshot exists on HU103, preserve default values
    if (subject.baselinePostClass && !subject._dirtySinceSeed) {
      return {
        mostConfusingSection: subject.baselinePostClass.mostConfusingSection,
        peakConfusionTime: subject.baselinePostClass.peakConfusionTime,
        studentsAffectedPct: subject.baselinePostClass.studentsAffectedPct,
        breakdown: subject.sectionBreakdown && subject.sectionBreakdown.length
          ? subject.sectionBreakdown
          : buildSectionBreakdown(subject)
      };
    }

    const timeline = subject.timeline || [];
    let peakPoint = timeline[0] || { time: formatNowTime(), topic: subject.currentTopic, gotIt: 0, unsure: 0, confused: 0 };
    let peakScore = -1;

    timeline.forEach((pt) => {
      const score = pt.confused * 2 + pt.unsure;
      if (score >= peakScore) {
        peakScore = score;
        peakPoint = pt;
      }
    });

    const breakdown = buildSectionBreakdown(subject);
    const topSection = breakdown[0];
    const peakTotal = peakPoint.gotIt + peakPoint.unsure + peakPoint.confused;
    const peakAffectedPct = peakTotal > 0
      ? Math.round(((peakPoint.confused + peakPoint.unsure) / peakTotal) * 100)
      : 0;

    return {
      mostConfusingSection: topSection ? topSection.topic : subject.currentTopic,
      peakConfusionTime: format12Hour(peakPoint.time),
      studentsAffectedPct: Math.min(100, peakAffectedPct),
      breakdown
    };
  }

  function buildSectionBreakdown(subject) {
    const map = {};
    (subject.timeline || []).forEach((pt) => {
      const key = pt.topic || subject.currentTopic;
      if (!map[key]) {
        map[key] = { topic: key, gotIt: 0, unsure: 0, confused: 0, samples: 0 };
      }
      map[key].gotIt += pt.gotIt;
      map[key].unsure += pt.unsure;
      map[key].confused += pt.confused;
      map[key].samples += 1;
    });

    return Object.values(map)
      .map((entry) => {
        const avgGot = Math.round(entry.gotIt / entry.samples);
        const avgUns = Math.round(entry.unsure / entry.samples);
        const avgCon = Math.round(entry.confused / entry.samples);
        const total = avgGot + avgUns + avgCon;
        const affectedPct = total > 0 ? Math.round(((avgUns + avgCon) / total) * 100) : 0;
        return {
          topic: entry.topic,
          gotIt: avgGot,
          unsure: avgUns,
          confused: avgCon,
          affectedPct
        };
      })
      .sort((a, b) => (b.confused * 2 + b.unsure) - (a.confused * 2 + a.unsure) || b.affectedPct - a.affectedPct);
  }

  function createInitialState() {
    return {
      activeView: 'student', // 'student' | 'teacher' | 'portfolio'
      activeSubjectId: window.CB_DATA.subjects[0].id,
      subjects: deepClone(window.CB_DATA.subjects),
      chartMode: 'line', // 'line' | 'bar'
      seriesVisible: { gotIt: true, unsure: true, confused: true },
      selectedSpikeIndex: null,
      dismissedAlertSubjectIds: [],
      autoSimulate: false,
      recentEvents: [
        { id: 'ev-seed-1', subjectId: 'hu103-design-thinking', status: 'confused', topic: 'Tools for design thinking', time: '10:35', source: 'web' },
        { id: 'ev-seed-2', subjectId: 'hu103-design-thinking', status: 'unsure', topic: 'Tools for design thinking', time: '10:34', source: 'esp32' },
        { id: 'ev-seed-3', subjectId: 'hu103-design-thinking', status: 'gotIt', topic: 'Tools for design thinking', time: '10:33', source: 'web' }
      ],
      selectedFlowNodeId: 'flow-click',
      selectedHardwareNodeId: 'hw-buttons',
      lastUpdatedAt: Date.now(),
      lastBumpStatus: null
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.subjects) || parsed.subjects.length === 0) {
        return createInitialState();
      }
      const fallback = createInitialState();
      return {
        ...fallback,
        ...parsed,
        seriesVisible: { ...fallback.seriesVisible, ...(parsed.seriesVisible || {}) },
        autoSimulate: false // Never auto-start simulation silently on reload
      };
    } catch {
      return createInitialState();
    }
  }

  let state = loadState();
  const listeners = new Set();
  let channel = null;

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (e) => {
        if (e.data && e.data.type === 'STATE_SYNC' && e.data.payload) {
          state = { ...state, ...e.data.payload, activeView: state.activeView };
          notify(false);
        }
      };
    }
  } catch {
    channel = null;
  }

  function persist(broadcast = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        activeSubjectId: state.activeSubjectId,
        subjects: state.subjects,
        chartMode: state.chartMode,
        seriesVisible: state.seriesVisible,
        dismissedAlertSubjectIds: state.dismissedAlertSubjectIds,
        recentEvents: state.recentEvents.slice(0, 20),
        lastUpdatedAt: state.lastUpdatedAt
      }));
      if (broadcast && channel) {
        channel.postMessage({
          type: 'STATE_SYNC',
          payload: {
            activeSubjectId: state.activeSubjectId,
            subjects: state.subjects,
            recentEvents: state.recentEvents.slice(0, 20),
            dismissedAlertSubjectIds: state.dismissedAlertSubjectIds,
            lastUpdatedAt: state.lastUpdatedAt
          }
        });
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  function notify(shouldPersist = true) {
    if (shouldPersist) persist(true);
    listeners.forEach((fn) => fn(state));
  }

  window.CB_STORE = {
    getState: () => state,
    getActiveSubject: () =>
      state.subjects.find((s) => s.id === state.activeSubjectId) || state.subjects[0],
    getPostClassAnalytics: (subject) => computeAnalytics(subject || window.CB_STORE.getActiveSubject()),
    format12Hour,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    setView(view) {
      if (['student', 'teacher', 'portfolio'].includes(view) && state.activeView !== view) {
        state.activeView = view;
        notify(false);
      }
    },

    setActiveSubject(subjectId) {
      const exists = state.subjects.some((s) => s.id === subjectId);
      if (!exists) return;
      state.activeSubjectId = subjectId;
      state.selectedSpikeIndex = null;
      state.lastUpdatedAt = Date.now();
      notify(true);
    },

    setCurrentTopic(topic) {
      const subj = window.CB_STORE.getActiveSubject();
      if (!subj || !topic) return;
      subj.currentTopic = topic;
      if (!subj.topics.includes(topic)) {
        subj.topics.push(topic);
      }
      // Update latest timeline label if it's fresh
      if (subj.timeline.length > 0) {
        const last = subj.timeline[subj.timeline.length - 1];
        if (!last.spike) {
          last.topic = topic;
        }
      }
      state.dismissedAlertSubjectIds = state.dismissedAlertSubjectIds.filter((id) => id !== subj.id);
      state.lastUpdatedAt = Date.now();
      notify(true);
    },

    setThreshold(newThreshold) {
      const subj = window.CB_STORE.getActiveSubject();
      const val = Math.max(1, Math.min(50, parseInt(newThreshold, 10) || 5));
      subj.threshold = val;
      if (subj.counts.confused >= val) {
        state.dismissedAlertSubjectIds = state.dismissedAlertSubjectIds.filter((id) => id !== subj.id);
      }
      notify(true);
    },

    dismissAlertForActive() {
      const subj = window.CB_STORE.getActiveSubject();
      if (!state.dismissedAlertSubjectIds.includes(subj.id)) {
        state.dismissedAlertSubjectIds.push(subj.id);
      }
      notify(true);
    },

    recordFeedback(status, options = {}) {
      if (!['gotIt', 'unsure', 'confused'].includes(status)) return;
      const subj = options.subjectId
        ? state.subjects.find((s) => s.id === options.subjectId) || window.CB_STORE.getActiveSubject()
        : window.CB_STORE.getActiveSubject();

      const source = options.source || 'web';
      const nowTime = options.time || formatNowTime();

      subj.counts[status] += 1;
      subj._dirtySinceSeed = true;

      // Update or append the latest timeline point
      const tl = subj.timeline;
      if (tl.length === 0) {
        tl.push({
          time: nowTime,
          topic: subj.currentTopic,
          gotIt: subj.counts.gotIt,
          unsure: subj.counts.unsure,
          confused: subj.counts.confused,
          spike: null
        });
      } else {
        const last = tl[tl.length - 1];
        if (options.newBucket) {
          tl.push({
            time: nowTime,
            topic: subj.currentTopic,
            gotIt: subj.counts.gotIt,
            unsure: subj.counts.unsure,
            confused: subj.counts.confused,
            spike: subj.counts.confused >= subj.threshold && status === 'confused'
              ? `Live confusion spike during ${subj.currentTopic}`
              : null
          });
          if (tl.length > 14) tl.shift();
        } else {
          last.gotIt = subj.counts.gotIt;
          last.unsure = subj.counts.unsure;
          last.confused = subj.counts.confused;
          last.topic = subj.currentTopic;
          if (
            status === 'confused' &&
            subj.counts.confused >= subj.threshold &&
            !last.spike
          ) {
            last.spike = `Alert crossed (${subj.counts.confused} confused): ${subj.currentTopic}`;
          }
        }
      }

      // Re-open alert banner if confusion crosses threshold on a new confused click
      if (status === 'confused' && subj.counts.confused >= subj.threshold) {
        state.dismissedAlertSubjectIds = state.dismissedAlertSubjectIds.filter((id) => id !== subj.id);
      }

      state.recentEvents.unshift({
        id: 'ev-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        subjectId: subj.id,
        status,
        topic: subj.currentTopic,
        time: nowTime,
        source
      });
      state.recentEvents = state.recentEvents.slice(0, 20);
      state.lastBumpStatus = status;
      state.lastUpdatedAt = Date.now();
      notify(true);
    },

    addSubject(payload) {
      const id = (payload.code || 'SUBJ').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36).slice(-4);
      const topics = (payload.topics || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const finalTopics = topics.length > 0 ? topics : [payload.currentTopic || 'Introduction'];
      const activeTopic = payload.currentTopic || finalTopics[0];
      const nowTime = formatNowTime();

      const newSubject = {
        id,
        code: (payload.code || 'NEW101').trim().toUpperCase(),
        name: (payload.name || 'Untitled Subject').trim(),
        instructor: (payload.instructor || 'Faculty Instructor').trim(),
        room: (payload.room || 'Room TBD').trim(),
        enrolled: Math.max(5, parseInt(payload.enrolled, 10) || 35),
        threshold: Math.max(1, parseInt(payload.threshold, 10) || 5),
        currentTopic: activeTopic,
        topics: finalTopics.includes(activeTopic) ? finalTopics : [activeTopic, ...finalTopics],
        lectureDate: (payload.lectureDate || 'Live Session · Now').trim(),
        counts: { gotIt: 0, unsure: 0, confused: 0 },
        baselinePostClass: null,
        _dirtySinceSeed: true,
        timeline: [
          { time: nowTime, topic: activeTopic, gotIt: 0, unsure: 0, confused: 0, spike: null }
        ],
        sectionBreakdown: []
      };

      state.subjects.push(newSubject);
      state.activeSubjectId = newSubject.id;
      state.selectedSpikeIndex = null;
      state.lastUpdatedAt = Date.now();
      notify(true);
      return newSubject;
    },

    updateSubject(id, payload) {
      const subj = state.subjects.find((s) => s.id === id);
      if (!subj) return null;
      const topics = typeof payload.topics === 'string'
        ? payload.topics.split(',').map((t) => t.trim()).filter(Boolean)
        : subj.topics;

      subj.code = (payload.code || subj.code).trim().toUpperCase();
      subj.name = (payload.name || subj.name).trim();
      subj.instructor = (payload.instructor || subj.instructor).trim();
      subj.room = (payload.room || subj.room).trim();
      subj.enrolled = Math.max(5, parseInt(payload.enrolled, 10) || subj.enrolled);
      subj.threshold = Math.max(1, parseInt(payload.threshold, 10) || subj.threshold);
      subj.lectureDate = (payload.lectureDate || subj.lectureDate).trim();
      if (topics.length > 0) subj.topics = topics;
      if (payload.currentTopic) {
        subj.currentTopic = payload.currentTopic.trim();
        if (!subj.topics.includes(subj.currentTopic)) {
          subj.topics.unshift(subj.currentTopic);
        }
      }
      state.lastUpdatedAt = Date.now();
      notify(true);
      return subj;
    },

    deleteSubject(id) {
      if (state.subjects.length <= 1) return false;
      state.subjects = state.subjects.filter((s) => s.id !== id);
      if (state.activeSubjectId === id) {
        state.activeSubjectId = state.subjects[0].id;
      }
      state.lastUpdatedAt = Date.now();
      notify(true);
      return true;
    },

    resetActiveSubject() {
      const seedMatch = window.CB_DATA.subjects.find((s) => s.id === state.activeSubjectId);
      const idx = state.subjects.findIndex((s) => s.id === state.activeSubjectId);
      if (idx === -1) return;
      if (seedMatch) {
        state.subjects[idx] = deepClone(seedMatch);
      } else {
        const subj = state.subjects[idx];
        subj.counts = { gotIt: 0, unsure: 0, confused: 0 };
        subj.timeline = [{ time: formatNowTime(), topic: subj.currentTopic, gotIt: 0, unsure: 0, confused: 0, spike: null }];
      }
      state.dismissedAlertSubjectIds = state.dismissedAlertSubjectIds.filter((id) => id !== state.activeSubjectId);
      state.selectedSpikeIndex = null;
      state.lastUpdatedAt = Date.now();
      notify(true);
    },

    resetAllData() {
      localStorage.removeItem(STORAGE_KEY);
      state = createInitialState();
      notify(true);
    },

    setChartMode(mode) {
      if (mode === 'line' || mode === 'bar') {
        state.chartMode = mode;
        notify(true);
      }
    },

    toggleSeries(key) {
      if (!(key in state.seriesVisible)) return;
      const activeCount = Object.values(state.seriesVisible).filter(Boolean).length;
      // Keep at least one series visible
      if (state.seriesVisible[key] && activeCount === 1) return;
      state.seriesVisible[key] = !state.seriesVisible[key];
      notify(true);
    },

    setSelectedSpike(index) {
      state.selectedSpikeIndex = state.selectedSpikeIndex === index ? null : index;
      notify(false);
    },

    setFlowNode(id) {
      state.selectedFlowNodeId = id;
      notify(false);
    },

    setHardwareNode(id) {
      state.selectedHardwareNodeId = id;
      notify(false);
    },

    exportCsv() {
      const subj = window.CB_STORE.getActiveSubject();
      const rows = [
        ['Subject Code', 'Subject Name', 'Time', 'Topic', 'Got It', 'Unsure', 'Confused', 'Spike Note']
      ];
      (subj.timeline || []).forEach((pt) => {
        rows.push([
          subj.code,
          `"${subj.name.replace(/"/g, '""')}"`,
          pt.time,
          `"${(pt.topic || '').replace(/"/g, '""')}"`,
          pt.gotIt,
          pt.unsure,
          pt.confused,
          `"${(pt.spike || '').replace(/"/g, '""')}"`
        ]);
      });
      const csv = rows.map((r) => r.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${subj.code.toLowerCase()}-confusion-report.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };
})();
