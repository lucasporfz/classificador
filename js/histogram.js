function histogramFromArray(values) {
  const hist = {};
  for (const v of values || []) {
    const key = Math.max(0, Math.round(v || 0));
    hist[key] = (hist[key] || 0) + 1;
  }
  return hist;
}

function histTotal(hist) {
  let total = 0;
  for (const k in (hist || {})) total += hist[k] || 0;
  return total;
}

function histCenterStats(values) {
  const raw = (values || []).map(v => +v || 0);
  if (!raw.length) return null;
  const sorted = raw.map(v => Math.max(0, Math.round(v))).sort((a, b) => a - b);
  const rank = q => sorted[Math.max(0, Math.ceil(q * sorted.length) - 1)];
  return {
    mean: raw.reduce((t, v) => t + v, 0) / raw.length,
    median: rank(0.5),
    flat: sorted[0] === sorted[sorted.length - 1],
    min: sorted[0]
  };
}

function histNumberLocale() {
  return document.documentElement.lang === 'en' ? 'en-US' : 'pt-BR';
}

const histCenterPlugin = {
  id: 'histCenter',
  afterDatasetsDraw(chart, _, o) {
    if (!o || !o.stats || o.stats.flat) return;
    const { ctx, chartArea: a, scales: { x } } = chart;
    const s = o.stats;
    const tag = (px, y, text, bg, fg) => {
      ctx.font = '600 10px system-ui, sans-serif';
      const w = ctx.measureText(text).width + 8;
      const left = Math.min(Math.max(px - w / 2, a.left), a.right - w);
      ctx.fillStyle = bg;
      ctx.fillRect(left, y, w, 14);
      ctx.fillStyle = fg;
      ctx.textBaseline = 'middle';
      ctx.fillText(text, left + 4, y + 7);
    };
    ctx.save();
    const mx = x.getPixelForValue(s.mean);
    ctx.strokeStyle = '#DDE6F3';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(mx, a.top);
    ctx.lineTo(mx, a.bottom);
    ctx.stroke();
    ctx.setLineDash([]);
    const bar = chart.getDatasetMeta(0).data[s.median];
    if (bar) tag(bar.x, Math.max(a.top + 16, bar.y - 18), t('cls_hist_median') + ' ' + s.median, o.color, '#0B1220');
    const mean = s.mean.toLocaleString(histNumberLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    tag(mx, a.top, t('cls_hist_mean') + ' ' + mean, '#DDE6F3', '#0B1220');
    ctx.restore();
  }
};

function renderSmallComponentHistogram(canvasId, assignChart, realValues, simHist, title, note, color = '#3B82F6', extraOptions) {
  const canvas = $(canvasId);
  if (!canvas || typeof Chart === 'undefined') return;
  const toRgba = (hex, a) => {
    const [r, g, b] = [hex.slice(1,3), hex.slice(3,5), hex.slice(5,7)].map(h => parseInt(h, 16));
    return `rgba(${r},${g},${b},${a})`;
  };
  const realHist = histogramFromArray(realValues || []);
  const realTotal = histTotal(realHist);
  const simTotal = histTotal(simHist);
  const center = histCenterStats(realValues);
  const marked = center && !center.flat;
  const flatNote = center && center.flat
    ? t(center.min === 1 ? 'cls_hist_always_one' : 'cls_hist_always').replace('{n}', center.min)
    : '';
  let maxHit = 0;
  for (const k in realHist) maxHit = Math.max(maxHit, +k);
  for (const k in (simHist || {})) maxHit = Math.max(maxHit, +k);
  const labels = [];
  const realData = [];
  const simData = [];
  for (let i = 0; i <= Math.max(1, maxHit + 1); i++) {
    labels.push(i);
    realData.push(realTotal ? +((realHist[i] || 0) / realTotal * 100).toFixed(2) : 0);
    simData.push(simTotal ? +((simHist[i] || 0) / simTotal * 100).toFixed(2) : 0);
  }
  const isMedian = i => marked && i === center.median;
  const datasets = [
    {
      type: 'bar',
      label: t('val_rp_component_real'),
      data: realData,
      backgroundColor: marked ? labels.map(i => toRgba(color, isMedian(i) ? 0.9 : 0.25)) : toRgba(color, 0.45),
      borderColor: marked ? labels.map(i => isMedian(i) ? color : toRgba(color, 0.5)) : color,
      borderWidth: 2,
      order: 2
    }
  ];
  if (simTotal > 0) {
    datasets.push({
      type: 'line',
      label: t('val_rp_component_sim'),
      data: simData,
      borderColor: color,
      backgroundColor: toRgba(color, 0.08),
      borderWidth: 2,
      pointRadius: 0,
      tension: 0.3,
      fill: true,
      order: 1
    });
  }
  const titleNote = [note, flatNote].filter(Boolean).join(' · ');
  assignChart(new Chart(canvas, {
    type: 'bar',
    data: { labels, datasets },
    plugins: [histCenterPlugin],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      layout: { padding: { top: marked ? 6 : 0 } },
      ...(extraOptions || {}),
      plugins: {
        legend: { display: simTotal > 0, labels: { color: '#8BA4C2', font: { size: 10 }, boxWidth: 10 } },
        title: { display: true, text: title + ' · n=' + realTotal + (titleNote ? ' · ' + titleNote : ''), color: '#DDE6F3', font: { size: 12, weight: '500' } },
        tooltip: { callbacks: { label: ctx => ' ' + ctx.dataset.label + ': ' + ctx.parsed.y.toFixed(1) + '%' } },
        histCenter: { stats: center, color }
      },
      scales: {
        x: { grid: { color: 'rgba(139,164,194,0.1)' }, ticks: { color: '#8BA4C2', font: { size: 10 } } },
        y: { beginAtZero: true, grace: marked ? '15%' : 0, grid: { color: 'rgba(139,164,194,0.1)' }, ticks: { color: '#8BA4C2', font: { size: 10 }, callback: v => v + '%' } }
      }
    }
  }));
}
