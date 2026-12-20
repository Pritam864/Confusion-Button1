// Confusion Button — Interactive SVG Confusion Timeline Chart
// Supports Line & Bar views, hover crosshair tooltips, series filtering, and clickable spike markers

(function () {
  const SERIES = [
    { key: 'gotIt', label: 'Got it', color: '#10b981', fill: 'rgba(16, 185, 129, 0.14)' },
    { key: 'unsure', label: 'Unsure', color: '#f59e0b', fill: 'rgba(245, 158, 11, 0.14)' },
    { key: 'confused', label: 'Confused', color: '#ef4444', fill: 'rgba(239, 68, 68, 0.16)' }
  ];

  function buildSmoothPath(points) {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i - 1] || points[i];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderTimelineChart({ timeline, threshold, chartMode, seriesVisible, selectedSpikeIndex }) {
    const data = timeline && timeline.length ? timeline : [];
    if (data.length === 0) {
      return `
        <div class="flex flex-col items-center justify-center py-16 text-center text-slate-400">
          <svg class="w-10 h-10 mb-2 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M3 17l6-6 4 4 8-8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <p class="text-sm font-medium">No feedback recorded yet for this subject.</p>
          <p class="text-xs mt-1">Click a button in the Student Interface to start plotting live data.</p>
        </div>
      `;
    }

    const W = 760;
    const H = 300;
    const pad = { top: 38, right: 26, bottom: 42, left: 42 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const activeSeries = SERIES.filter((s) => seriesVisible[s.key]);
    let rawMax = Math.max(threshold + 2, 10);
    data.forEach((pt) => {
      activeSeries.forEach((s) => {
        if ((pt[s.key] || 0) > rawMax) rawMax = pt[s.key];
      });
    });
    const yMax = Math.ceil(rawMax / 5) * 5;
    const ticks = 4;

    const xFor = (i) => {
      if (data.length === 1) return pad.left + plotW / 2;
      if (chartMode === 'bar') {
        const slot = plotW / data.length;
        return pad.left + slot * i + slot / 2;
      }
      return pad.left + (plotW * i) / (data.length - 1);
    };
    const yFor = (val) => pad.top + plotH - (val / yMax) * plotH;

    // Horizontal grid lines & Y axis labels
    let gridSvg = '';
    for (let t = 0; t <= ticks; t++) {
      const val = Math.round((yMax / ticks) * t);
      const y = yFor(val);
      gridSvg += `
        <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}"
              stroke="#e2e8f0" stroke-width="1" stroke-dasharray="${t === 0 ? '' : '3 4'}" />
        <text x="${pad.left - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end"
              fill="#64748b" font-size="11" class="tabular-nums">${val}</text>
      `;
    }

    // Threshold dashed guide line
    const threshY = yFor(Math.min(threshold, yMax));
    const thresholdLineSvg = seriesVisible.confused ? `
      <g>
        <line x1="${pad.left}" y1="${threshY.toFixed(1)}" x2="${W - pad.right}" y2="${threshY.toFixed(1)}"
              stroke="#ef4444" stroke-width="1.25" stroke-dasharray="5 5" opacity="0.55" />
        <rect x="${W - pad.right - 98}" y="${(threshY - 17).toFixed(1)}" width="98" height="15" rx="4"
              fill="#fef2f2" stroke="#fecaca" stroke-width="0.75" />
        <text x="${W - pad.right - 49}" y="${(threshY - 6).toFixed(1)}" text-anchor="middle"
              fill="#b91c1c" font-size="9.5" font-weight="600">Alert Threshold (${threshold})</text>
      </g>
    ` : '';

    // Data visuals: Line or Grouped Bar
    let seriesSvg = '';
    if (chartMode === 'line') {
      // Soft gradient defs
      const defs = activeSeries.map((s) => `
        <linearGradient id="grad-${s.key}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${s.color}" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="${s.color}" stop-opacity="0.01"/>
        </linearGradient>
      `).join('');

      seriesSvg += `<defs>${defs}</defs>`;

      activeSeries.forEach((s) => {
        const pts = data.map((pt, i) => ({ x: xFor(i), y: yFor(pt[s.key] || 0), val: pt[s.key] || 0 }));
        const linePath = buildSmoothPath(pts);
        const areaPath = data.length > 1
          ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
          : '';

        if (areaPath && s.key === 'confused') {
          seriesSvg += `<path d="${areaPath}" fill="url(#grad-${s.key})" />`;
        } else if (areaPath && activeSeries.length <= 2) {
          seriesSvg += `<path d="${areaPath}" fill="url(#grad-${s.key})" />`;
        }

        seriesSvg += `<path d="${linePath}" fill="none" stroke="${s.color}" stroke-width="${s.key === 'confused' ? '2.8' : '2.25'}" stroke-linecap="round" stroke-linejoin="round" />`;
        pts.forEach((p, idx) => {
          const isSpikePt = s.key === 'confused' && !!data[idx].spike;
          seriesSvg += `
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isSpikePt ? 5.2 : 3.6}"
                    fill="#ffffff" stroke="${s.color}" stroke-width="${isSpikePt ? 2.6 : 2}" />
          `;
        });
      });
    } else {
      const slotW = plotW / data.length;
      const groupW = Math.min(slotW * 0.72, 46);
      const gap = 3;
      const barW = Math.max(4, (groupW - gap * (activeSeries.length - 1)) / activeSeries.length);

      data.forEach((pt, i) => {
        const center = xFor(i);
        const startX = center - groupW / 2;
        activeSeries.forEach((s, si) => {
          const val = pt[s.key] || 0;
          const bh = Math.max(2, (val / yMax) * plotH);
          const bx = startX + si * (barW + gap);
          const by = pad.top + plotH - bh;
          seriesSvg += `
            <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}"
                  rx="3.5" fill="${s.color}" opacity="${s.key === 'confused' && pt.spike ? '1' : '0.88'}" />
          `;
        });
      });
    }

    // Spike markers (vertical subtle highlight + pin button)
    let spikeMarkersSvg = '';
    data.forEach((pt, i) => {
      if (!pt.spike) return;
      const x = xFor(i);
      const isSelected = selectedSpikeIndex === i;
      const topY = pad.top - 12;
      spikeMarkersSvg += `
        <g class="cursor-pointer spike-marker" data-action="select-spike" data-index="${i}">
          <line x1="${x.toFixed(1)}" y1="${topY + 12}" x2="${x.toFixed(1)}" y2="${pad.top + plotH}"
                stroke="#ef4444" stroke-width="${isSelected ? 1.8 : 1}" stroke-dasharray="2 3" opacity="${isSelected ? 0.75 : 0.35}" />
          <circle cx="${x.toFixed(1)}" cy="${topY + 4}" r="${isSelected ? 10 : 8}"
                  fill="${isSelected ? '#dc2626' : '#ef4444'}" stroke="#ffffff" stroke-width="2" />
          <text x="${x.toFixed(1)}" y="${topY + 7.5}" text-anchor="middle"
                fill="#ffffff" font-size="10" font-weight="800">!</text>
        </g>
      `;
    });

    // X axis labels
    let xLabelsSvg = '';
    data.forEach((pt, i) => {
      const x = xFor(i);
      const isSpike = !!pt.spike;
      xLabelsSvg += `
        <text x="${x.toFixed(1)}" y="${H - 16}" text-anchor="middle"
              fill="${isSpike ? '#b91c1c' : '#64748b'}" font-size="11" font-weight="${isSpike ? '700' : '500'}"
              class="tabular-nums">${escapeHtml(pt.time)}</text>
      `;
    });

    // Invisible hover zones for crisp crosshair & tooltip
    const zoneW = data.length === 1 ? plotW : plotW / data.length;
    let hoverZonesSvg = '';
    data.forEach((pt, i) => {
      const cx = xFor(i);
      const zx = data.length === 1 ? pad.left : cx - zoneW / 2;
      hoverZonesSvg += `
        <rect x="${Math.max(pad.left, zx).toFixed(1)}" y="${pad.top}" width="${zoneW.toFixed(1)}" height="${plotH}"
              fill="transparent" class="chart-hover-zone cursor-crosshair"
              data-idx="${i}"
              data-x="${cx.toFixed(1)}"
              data-time="${escapeHtml(pt.time)}"
              data-topic="${escapeHtml(pt.topic || '')}"
              data-got="${pt.gotIt}"
              data-uns="${pt.unsure}"
              data-con="${pt.confused}"
              data-spike="${escapeHtml(pt.spike || '')}" />
      `;
    });

    // Selected spike callout bar below chart
    const selectedPt = selectedSpikeIndex !== null ? data[selectedSpikeIndex] : null;
    const spikeCallout = selectedPt && selectedPt.spike ? `
      <div class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900">
        <div class="flex items-start gap-2">
          <span class="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">!</span>
          <div>
            <span class="font-semibold">${escapeHtml(window.CB_STORE.format12Hour(selectedPt.time))} · ${escapeHtml(selectedPt.topic)}</span>
            <span class="mx-1.5 text-rose-300">|</span>
            <span>${escapeHtml(selectedPt.spike)}</span>
            <span class="ml-2 font-medium text-rose-700 tabular-nums">(Got it: ${selectedPt.gotIt} · Unsure: ${selectedPt.unsure} · Confused: ${selectedPt.confused})</span>
          </div>
        </div>
        <button data-action="select-spike" data-index="${selectedSpikeIndex}" class="text-rose-600 hover:text-rose-800 font-medium underline underline-offset-2">Close</button>
      </div>
    ` : `
      <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
        <span class="inline-flex items-center gap-1.5">
          <span class="inline-flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">!</span>
          Click any red marker pin on the timeline to inspect why student confusion spiked.
        </span>
        <span class="ml-auto hidden sm:inline">Hover chart for exact minute-by-minute counts</span>
      </div>
    `;

    return `
      <div class="relative w-full" id="timeline-chart-wrap">
        <div class="w-full overflow-x-auto custom-scroll">
          <svg id="confusion-timeline-svg" viewBox="0 0 ${W} ${H}" class="w-full min-w-[540px] h-auto select-none" role="img" aria-label="Confusion Timeline interactive chart">
            ${gridSvg}
            ${thresholdLineSvg}
            <line id="chart-crosshair" x1="0" y1="${pad.top}" x2="0" y2="${pad.top + plotH}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3" opacity="0" />
            ${seriesSvg}
            ${spikeMarkersSvg}
            ${xLabelsSvg}
            ${hoverZonesSvg}
          </svg>
        </div>

        <!-- Interactive Floating Tooltip -->
        <div id="chart-tooltip" class="chart-tooltip absolute top-4 left-4 hidden z-20 w-56 rounded-xl border border-slate-200 bg-white/95 backdrop-blur-sm p-3 shadow-lg text-xs">
          <div class="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5 mb-2">
            <span id="tt-time" class="font-bold text-slate-900 tabular-nums">10:21</span>
            <span id="tt-topic" class="truncate text-[11px] font-medium text-indigo-600">Tools for design thinking</span>
          </div>
          <div class="space-y-1.5 tabular-nums">
            <div class="flex items-center justify-between"><span class="inline-flex items-center gap-1.5 text-slate-600"><span class="h-2 w-2 rounded-full bg-emerald-500"></span>Got it</span><span id="tt-got" class="font-semibold text-slate-900">0</span></div>
            <div class="flex items-center justify-between"><span class="inline-flex items-center gap-1.5 text-slate-600"><span class="h-2 w-2 rounded-full bg-amber-500"></span>Unsure</span><span id="tt-uns" class="font-semibold text-slate-900">0</span></div>
            <div class="flex items-center justify-between"><span class="inline-flex items-center gap-1.5 text-slate-600"><span class="h-2 w-2 rounded-full bg-rose-500"></span>Confused</span><span id="tt-con" class="font-semibold text-rose-600">0</span></div>
          </div>
          <div id="tt-spike" class="hidden mt-2 pt-2 border-t border-rose-100 text-[10.5px] font-medium text-rose-700 leading-snug"></div>
        </div>

        ${spikeCallout}
      </div>
    `;
  }

  function bindChartTooltip() {
    const wrap = document.getElementById('timeline-chart-wrap');
    const svg = document.getElementById('confusion-timeline-svg');
    const tooltip = document.getElementById('chart-tooltip');
    const crosshair = document.getElementById('chart-crosshair');
    if (!wrap || !svg || !tooltip || !crosshair) return;

    const zones = svg.querySelectorAll('.chart-hover-zone');
    zones.forEach((zone) => {
      zone.addEventListener('mouseenter', () => {
        const idx = parseInt(zone.dataset.idx, 10);
        const xSvg = parseFloat(zone.dataset.x);
        crosshair.setAttribute('x1', xSvg);
        crosshair.setAttribute('x2', xSvg);
        crosshair.setAttribute('opacity', '0.9');

        document.getElementById('tt-time').textContent = window.CB_STORE.format12Hour(zone.dataset.time);
        document.getElementById('tt-topic').textContent = zone.dataset.topic || 'General';
        document.getElementById('tt-got').textContent = zone.dataset.got;
        document.getElementById('tt-uns').textContent = zone.dataset.uns;
        document.getElementById('tt-con').textContent = zone.dataset.con;

        const spikeEl = document.getElementById('tt-spike');
        if (zone.dataset.spike) {
          spikeEl.textContent = '⚠ ' + zone.dataset.spike;
          spikeEl.classList.remove('hidden');
        } else {
          spikeEl.classList.add('hidden');
        }

        const wrapRect = wrap.getBoundingClientRect();
        const svgRect = svg.getBoundingClientRect();
        const xRatio = xSvg / 760;
        const pxX = (svgRect.left - wrapRect.left) + xRatio * svgRect.width;
        const placeLeft = pxX > wrapRect.width - 245;

        tooltip.style.left = placeLeft ? `${Math.max(8, pxX - 236)}px` : `${Math.min(wrapRect.width - 232, pxX + 14)}px`;
        tooltip.style.top = '18px';
        tooltip.classList.remove('hidden');

        // Highlight subtle index attribute
        tooltip.dataset.activeIdx = String(idx);
      });

      zone.addEventListener('click', () => {
        if (zone.dataset.spike) {
          window.CB_STORE.setSelectedSpike(parseInt(zone.dataset.idx, 10));
        }
      });
    });

    svg.addEventListener('mouseleave', () => {
      tooltip.classList.add('hidden');
      crosshair.setAttribute('opacity', '0');
    });
  }

  window.CB_CHARTS = {
    renderTimelineChart,
    bindChartTooltip
  };
})();
