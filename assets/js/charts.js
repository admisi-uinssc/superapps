window.AdmisiCharts = (function () {
  const instances = {};

  function destroyChart(key) {
    if (instances[key]) {
      instances[key].destroy();
      delete instances[key];
    }
  }

  function renderRkklBarChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;
    destroyChart(canvasId);

    const db = window.AdmisiStore.getDB();
    const labels = db.master_rkkl.map((r) => `${r.kode_akun}`);
    const paguData = db.master_rkkl.map((r) => r.pagu_awal / 1000000);
    const realisasiData = db.master_rkkl.map((r) => {
      const m = window.AdmisiStore.getRkklMetrics(r.id);
      return Number((m.realisasiLpj / 1000000).toFixed(2));
    });

    instances[canvasId] = new Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Pagu Awal (Juta Rp)',
            data: paguData,
            backgroundColor: '#00873E',
            borderRadius: 6,
            barPercentage: 0.65
          },
          {
            label: 'Realisasi LPJ (Juta Rp)',
            data: realisasiData,
            backgroundColor: '#B8862D',
            borderRadius: 6,
            barPercentage: 0.65
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: 'top',
            labels: { usePointStyle: true, boxWidth: 8, font: { family: 'Plus Jakarta Sans', size: 11 } }
          },
          tooltip: {
            callbacks: {
              title: (items) => {
                const idx = items && items[0] ? items[0].dataIndex : -1;
                const r = db.master_rkkl[idx];
                return r ? `${r.kode_akun} — ${r.nama_akun}` : '';
              },
              label: (ctx) => {
                const rp = Math.round((Number(ctx.raw) || 0) * 1000000);
                const cleanLabel = ctx.dataset.label.replace(' (Juta Rp)', '');
                return `${cleanLabel}: ${window.AdmisiUtils.formatRupiah(rp)}`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#f1f5f9' },
            ticks: {
              callback: (val) => `Rp ${val}Jt`,
              font: { size: 11 }
            }
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 11, weight: '600' } }
          }
        }
      }
    });
  }

  function renderVisitorSourceDoughnut(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;
    destroyChart(canvasId);

    const db = window.AdmisiStore.getDB();
    const counts = {};
    db.pengunjung_admisi.forEach((v) => {
      const src = v.sumber_informasi || 'Lainnya';
      counts[src] = (counts[src] || 0) + 1;
    });

    const labels = Object.keys(counts);
    const data = Object.values(counts);
    const palette = ['#00873E', '#B8862D', '#059669', '#d97706', '#042417', '#65a30d'];

    instances[canvasId] = new Chart(canvas.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: labels.map((_, idx) => palette[idx % palette.length]),
            borderWidth: 2,
            borderColor: '#ffffff',
            hoverOffset: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '64%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { usePointStyle: true, boxWidth: 8, padding: 14, font: { family: 'Plus Jakarta Sans', size: 11 } }
          }
        }
      }
    });
  }

  function renderPersuratanMonthlyChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;
    destroyChart(canvasId);

    const db = window.AdmisiStore.getDB();
    const monthNames = ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const monthNums = ['07', '08', '09', '10', '11', '12'];

    const masukCounts = monthNums.map((m) =>
      db.surat_masuk.filter((s) => (s.tanggal_terima || '').slice(5, 7) === m).length
    );
    const keluarCounts = monthNums.map((m) =>
      db.surat_keluar.filter((s) => (s.tanggal_surat || '').slice(5, 7) === m).length
    );

    instances[canvasId] = new Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: monthNames,
        datasets: [
          {
            label: 'Surat Masuk',
            data: masukCounts,
            backgroundColor: '#00873E',
            borderRadius: 6,
            barPercentage: 0.6
          },
          {
            label: 'Surat Keluar',
            data: keluarCounts,
            backgroundColor: '#B8862D',
            borderRadius: 6,
            barPercentage: 0.6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { usePointStyle: true, boxWidth: 8, font: { family: 'Plus Jakarta Sans', size: 11 } }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1, font: { size: 11 } },
            grid: { color: '#f1f5f9' }
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 } }
          }
        }
      }
    });
  }

  function renderRkklTrendLineChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;
    destroyChart(canvasId);

    const db = window.AdmisiStore.getDB();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const pengajuanPerMonth = Array(12).fill(0);
    const cairPerMonth = Array(12).fill(0);

    db.kegiatan_rab.forEach((k) => {
      const mIdx = parseInt((k.tanggal_pelaksanaan || '').slice(5, 7), 10) - 1;
      if (mIdx >= 0 && mIdx < 12) {
        pengajuanPerMonth[mIdx] += (Number(k.nominal_rab) || 0) / 1000000;
        if (k.status_approval === 'Disetujui') {
          cairPerMonth[mIdx] += (Number(k.nominal_realisasi) || 0) / 1000000;
        }
      }
    });

    instances[canvasId] = new Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        labels: months,
        datasets: [
          {
            label: 'Pengajuan (Jt Rp)',
            data: pengajuanPerMonth,
            borderColor: '#00873E',
            backgroundColor: 'rgba(0, 135, 62, 0.08)',
            borderWidth: 2,
            tension: 0.4,
            fill: true,
            pointRadius: 3
          },
          {
            label: 'Anggaran Dicairkan (Jt Rp)',
            data: cairPerMonth,
            borderColor: '#B8862D',
            backgroundColor: 'rgba(184, 134, 45, 0.1)',
            borderWidth: 2,
            tension: 0.4,
            fill: true,
            pointRadius: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: { usePointStyle: true, boxWidth: 7, font: { family: 'Plus Jakarta Sans', size: 11 } }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: Rp ${Number(ctx.raw).toFixed(2)} Jt`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#f1f5f9' },
            ticks: {
              callback: (v) => `Rp ${v}Jt`,
              font: { size: 10 }
            }
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 10 } }
          }
        }
      }
    });
  }

  function renderRkklStatusPieChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;
    destroyChart(canvasId);

    const db = window.AdmisiStore.getDB();
    let menunggu = 0;
    let dalamProses = 0;
    let dicairkan = 0;
    let ditolak = 0;

    db.kegiatan_rab.forEach((k) => {
      if (k.status_approval === 'Menunggu Persetujuan') {
        menunggu += Number(k.nominal_rab) || 0;
      } else if (k.status_approval === 'Revisi / Ditolak') {
        ditolak += Number(k.nominal_rab) || 0;
      } else if (k.status_approval === 'Disetujui') {
        if (Number(k.nominal_realisasi) > 0) {
          dicairkan += Number(k.nominal_realisasi) || 0;
        } else {
          dalamProses += Number(k.nominal_rab) || 0;
        }
      }
    });

    instances[canvasId] = new Chart(canvas.getContext('2d'), {
      type: 'pie',
      data: {
        labels: ['Menunggu', 'Dalam Proses', 'Dicairkan', 'Ditolak'],
        datasets: [{
          data: [menunggu, dalamProses, dicairkan, ditolak],
          backgroundColor: ['#3b82f6', '#22c55e', '#e11d48', '#64748b'],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { usePointStyle: true, boxWidth: 7, padding: 10, font: { family: 'Plus Jakarta Sans', size: 10 } }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const r = db.master_rkkl[ctx.dataIndex];
                const title = r ? `${r.kode_akun} — ${r.nama_akun}` : ctx.label;
                return `${title}: ${window.AdmisiUtils.formatRupiah(ctx.raw)}`;
              }
            }
          }
        }
      }
    });
  }

  function renderRkklAccountDoughnutChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;
    destroyChart(canvasId);

    const db = window.AdmisiStore.getDB();
    const labels = db.master_rkkl.map((r) => r.kode_akun);
    const data = db.master_rkkl.map((r) => Number(r.pagu_awal) || 0);
    const colors = ['#3b82f6', '#e11d48', '#10b981', '#f59e0b', '#8b5cf6', '#0ea5e9'];

    instances[canvasId] = new Chart(canvas.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: labels.map((_, i) => colors[i % colors.length]),
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { usePointStyle: true, boxWidth: 7, padding: 10, font: { family: 'Plus Jakarta Sans', size: 10 } }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const r = db.master_rkkl[ctx.dataIndex];
                const title = r ? `${r.kode_akun} — ${r.nama_akun}` : ctx.label;
                return `${title}: ${window.AdmisiUtils.formatRupiah(ctx.raw)}`;
              }
            }
          }
        }
      }
    });
  }

  return {
    renderRkklBarChart,
    renderVisitorSourceDoughnut,
    renderPersuratanMonthlyChart,
    renderRkklTrendLineChart,
    renderRkklStatusPieChart,
    renderRkklAccountDoughnutChart
  };
})();
