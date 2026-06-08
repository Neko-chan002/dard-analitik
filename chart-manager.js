/**
 * Neko-Chan - ApexCharts Wrapper
 * Mengelola pembuatan grafik dinamis: Line, Bar, Area, Donut, dan Pie.
 * Mendukung pembatasan sumbu tunggal untuk grafik bulat dan kustomisasi tema warna.
 */

export class ChartManager {
  constructor() {
    this.chartInstance = null;
    
    // Palet warna premium dasbor
    this.palettes = {
      'cyberpunk': ['#6366f1', '#ec4899', '#10b981', '#fbbf24', '#a855f7', '#06b6d4'],
      'sunset': ['#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#3b82f6', '#10b981'],
      'mint': ['#10b981', '#06b6d4', '#6366f1', '#fbbf24', '#a855f7', '#34d399'],
      'monochrome': ['#9ca3af', '#6b7280', '#e5e7eb', '#4b5563', '#d1d5db', '#374151']
    };
  }

  /**
   * Merender grafik baru atau memperbarui grafik yang ada dengan data baru.
   * @param {HTMLElement} container - Wadah tempat grafik akan di-render
   * @param {object} params - Parameter konfigurasi grafik
   * @param {object[]} params.data - Baris data terurai
   * @param {string} params.xAxisCol - Nama kolom untuk sumbu X
   * @param {string[]} params.yAxisCols - Kolom-kolom numerik untuk sumbu Y (bisa lebih dari satu!)
   * @param {string} params.chartType - Jenis grafik ('bar' | 'line' | 'area' | 'donut' | 'pie')
   * @param {string} params.aggregateType - Metode agregasi ('none' | 'sum' | 'avg')
   * @param {string} params.themePalette - Palet warna grafik ('cyberpunk' | 'sunset' | 'mint' | 'monochrome')
   */
  renderChart(container, { data, xAxisCol, yAxisCols, chartType, aggregateType = 'none', themePalette = 'cyberpunk' }) {
    // Hancurkan grafik sebelumnya jika ada
    if (this.chartInstance) {
      this.chartInstance.destroy();
      this.chartInstance = null;
    }
    
    if (!data || data.length === 0 || !xAxisCol || !yAxisCols || yAxisCols.length === 0) {
      container.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-gray-500 py-12">
          <svg class="w-12 h-12 stroke-current mb-3 opacity-60" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"/></svg>
          <p class="text-sm font-medium">Pilih Sumbu X dan minimal satu Sumbu Y untuk membuat grafik.</p>
        </div>
      `;
      return;
    }

    // Tentukan apakah grafik saat ini berjenis bulat/lingkaran (circular)
    const isCircular = chartType === 'donut' || chartType === 'pie';

    // 1. PROSES & AGREGASI DATA
    let processedData = [];
    
    if (aggregateType === 'none') {
      processedData = data.map(row => {
        const item = { x: String(row[xAxisCol] || 'Empty') };
        yAxisCols.forEach(col => {
          const rawVal = String(row[col]).replace(/[^0-9.-]/g, '').trim();
          item[col] = isNaN(Number(rawVal)) || rawVal === '' ? 0 : Number(rawVal);
        });
        return item;
      });
    } else {
      const groups = {};
      data.forEach(row => {
        const xVal = String(row[xAxisCol] || 'Empty');
        if (!groups[xVal]) {
          groups[xVal] = { count: 0 };
          yAxisCols.forEach(col => groups[xVal][col] = 0);
        }
        groups[xVal].count++;
        yAxisCols.forEach(col => {
          const rawVal = String(row[col]).replace(/[^0-9.-]/g, '').trim();
          groups[xVal][col] += isNaN(Number(rawVal)) || rawVal === '' ? 0 : Number(rawVal);
        });
      });
      
      processedData = Object.keys(groups).map(key => {
        const item = { x: key };
        yAxisCols.forEach(col => {
          if (aggregateType === 'avg') {
            item[col] = parseFloat((groups[key][col] / groups[key].count).toFixed(2));
          } else {
            item[col] = parseFloat(groups[key][col].toFixed(2));
          }
        });
        return item;
      });
    }

    // 2. SUSUN SERIES UNTUK APEXCHARTS
    const categories = processedData.map(item => item.x);
    const series = yAxisCols.map(col => {
      return {
        name: col,
        data: processedData.map(item => item[col])
      };
    });

    // Pilih palet warna
    const colors = this.palettes[themePalette] || this.palettes['cyberpunk'];

    // 3. KONFIGURASI SPESIFIK APEXCHARTS
    const options = {
      series: isCircular ? series[0].data : series,
      chart: {
        type: isCircular ? (chartType === 'donut' ? 'donut' : 'pie') : chartType,
        height: '100%',
        fontFamily: 'Outfit, sans-serif',
        background: 'transparent',
        toolbar: {
          show: true,
          tools: {
            download: true,
            selection: false,
            zoom: !isCircular,
            zoomin: !isCircular,
            zoomout: !isCircular,
            pan: !isCircular,
            reset: !isCircular
          }
        },
        animations: {
          enabled: true,
          easing: 'easeinout',
          speed: 600,
          animateGradually: {
            enabled: true,
            delay: 150
          },
          dynamicAnimation: {
            enabled: true,
            speed: 350
          }
        }
      },
      theme: {
        mode: 'light'
      },
      colors: colors,
      stroke: {
        show: true,
        curve: 'smooth',
        width: chartType === 'line' || chartType === 'area' ? 3 : 1,
        lineCap: 'round'
      },
      markers: {
        size: chartType === 'line' ? 4 : 0,
        hover: {
          size: 6
        }
      },
      dataLabels: {
        enabled: isCircular || chartType === 'bar' && data.length < 15,
        style: {
          fontSize: '11px',
          fontWeight: 500
        }
      },
      grid: {
        borderColor: 'rgba(0, 0, 0, 0.06)',
        strokeDashArray: 4,
        padding: {
          right: 20,
          left: 10
        }
      },
      legend: {
        position: 'bottom',
        fontSize: '12px',
        labels: {
          colors: '#475569'
        },
        markers: {
          radius: 12
        }
      },
      tooltip: {
        theme: 'light',
        x: {
          show: true
        },
        y: {
          formatter: function (val) {
            return val.toLocaleString();
          }
        }
      }
    };

    // Tambahkan sumbu jika bukan bulat
    if (!isCircular) {
      options.xaxis = {
        categories: categories,
        labels: {
          style: {
            colors: '#475569',
            fontSize: '11px'
          }
        },
        axisBorder: {
          show: false
        },
        axisTicks: {
          show: false
        }
      };

      options.yaxis = {
        labels: {
          style: {
            colors: '#475569',
            fontSize: '11px'
          },
          formatter: function (val) {
            if (val >= 1000000) {
              return (val / 1000000).toFixed(1) + 'M';
            }
            if (val >= 1000) {
              return (val / 1000).toFixed(1) + 'K';
            }
            return val;
          }
        }
      };
      
      if (chartType === 'area') {
        options.fill = {
          type: 'gradient',
          gradient: {
            shadeIntensity: 1,
            opacityFrom: 0.45,
            opacityTo: 0.05,
            stops: [0, 90, 100]
          }
        };
      }
    } else {
      // Opsi spesifik Donut / Pie
      options.labels = categories;
      options.plotOptions = {
        pie: {
          donut: {
            size: '70%',
            background: 'transparent',
            labels: {
              show: chartType === 'donut',
              name: {
                show: true,
                fontSize: '14px',
                color: '#475569'
              },
              value: {
                show: true,
                fontSize: '20px',
                color: '#1e293b',
                formatter: function (val) {
                  return Number(val).toLocaleString();
                }
              },
              total: {
                show: true,
                label: 'Total',
                color: '#475569',
                formatter: function (w) {
                  return w.globals.seriesTotals.reduce((a, b) => a + b, 0).toLocaleString();
                }
              }
            }
          }
        }
      };
    }

    // Inisialisasi & Render
    container.innerHTML = '';
    const chartDiv = document.createElement('div');
    chartDiv.className = 'w-full h-full';
    container.appendChild(chartDiv);

    this.chartInstance = new window.ApexCharts(chartDiv, options);
    this.chartInstance.render();
  }

  /**
   * Mengekspor grafik saat ini menjadi PNG
   */
  exportChart() {
    if (this.chartInstance) {
      this.chartInstance.dataURI().then(({ imgURI }) => {
        const downloadLink = document.createElement('a');
        downloadLink.href = imgURI;
        downloadLink.download = `nekochan-chart-${Date.now()}.png`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      });
    }
  }
}
