/**
 * Neko-Chan - Application Orchestrator
 * Menghubungkan parser data, pengelola grafik, pengelola peta Leaflet, 
 * tabel data interaktif, dan manajemen state dasbor secara real-time.
 */

import { demoDatasets } from './data.js';
import { FileParser } from './parser.js';
import { ChartManager } from './chart-manager.js';
import { MapManager } from './map-manager.js';

class DataDashboard {
  constructor() {
    this.chartManager = new ChartManager();
    this.mapManager = new MapManager();
    
    // Dasbor State
    this.activeData = null;
    this.columns = [];
    this.columnTypes = {};
    this.fileName = '';
    
    // Variabel grafik/peta aktif
    this.selectedX = '';
    this.selectedYs = [];
    this.chartType = 'bar';
    this.aggregateType = 'none';
    this.themePalette = 'cyberpunk';
    this.activeTab = 'chart'; // 'chart' | 'map'
    
    // State Tabel Data
    this.tableSearchQuery = '';
    this.tableSortCol = '';
    this.tableSortDir = 'asc'; // 'asc' | 'desc'
    this.tableCurrentPage = 1;
    this.tableRowsPerPage = 10;
  }

  init() {
    this.cacheDOM();
    this.bindEvents();
    console.log('%cNeko-Chan Dashboard Initialized!', 'color: #6366f1; font-size: 16px; font-weight: bold;');
  }

  cacheDOM() {
    // Unggah File & Demo
    this.dropzone = document.getElementById('file-dropzone');
    this.fileInput = document.getElementById('file-input');
    this.demoSelect = document.getElementById('demo-dataset-select');
    this.fileInfoContainer = document.getElementById('file-info-container');
    this.fileInfoName = document.getElementById('file-info-name');
    this.fileInfoSize = document.getElementById('file-info-size');
    
    // Panel Kontrol
    this.controlsPanel = document.getElementById('controls-panel');
    this.xAxisSelect = document.getElementById('x-axis-select');
    this.yAxisChecklist = document.getElementById('y-axis-checkbox-list');
    this.chartTypeSelect = document.getElementById('chart-type-select');
    this.aggTypeSelect = document.getElementById('agg-type-select');
    this.chartPaletteSelect = document.getElementById('chart-palette-select');
    
    // Panel Tab Visualisasi
    this.tabBtnChart = document.getElementById('tab-btn-chart');
    this.tabBtnMap = document.getElementById('tab-btn-map');
    this.chartViewContent = document.getElementById('chart-view-content');
    this.mapViewContent = document.getElementById('map-view-content');
    
    // Geocoding status overlay elements
    this.geocodingStatus = document.getElementById('geocoding-status');
    this.geocodingStatusText = document.getElementById('geocoding-status-text');
    this.geocodingProgressBar = document.getElementById('geocoding-progress-bar');
    this.mapOverlayWarning = document.getElementById('map-overlay-warning');
    
    // Panel Grafik
    this.chartContainer = document.getElementById('chart-container');
    this.exportChartBtn = document.getElementById('export-chart-btn');
    
    // Panel Statistik
    this.statsPanel = document.getElementById('stats-panel');
    this.statTotalRows = document.getElementById('stat-total-rows');
    this.statTotalCols = document.getElementById('stat-total-cols');
    this.statsColDetail = document.getElementById('stats-column-detail');
    
    // Panel Tabel
    this.tablePanel = document.getElementById('table-panel');
    this.tableSearch = document.getElementById('table-search');
    this.tableHeaders = document.getElementById('table-headers');
    this.tableRows = document.getElementById('table-rows');
    this.paginationInfo = document.getElementById('table-pagination-info');
    this.prevPageBtn = document.getElementById('prev-page-btn');
    this.nextPageBtn = document.getElementById('next-page-btn');
    this.exportCsvBtn = document.getElementById('export-csv-btn');
  }

  bindEvents() {
    // Event listener untuk Drag & Drop File
    this.dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.dropzone.classList.add('dragover');
    });

    this.dropzone.addEventListener('dragleave', () => {
      this.dropzone.classList.remove('dragover');
    });

    this.dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      this.dropzone.classList.remove('dragover');
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        this.handleFileUpload(files[0]);
      }
    });

    this.dropzone.addEventListener('click', () => {
      this.fileInput.click();
    });

    this.fileInput.addEventListener('change', (e) => {
      const files = e.target.files;
      if (files.length > 0) {
        this.handleFileUpload(files[0]);
      }
    });

    // Pemuatan Dataset Demo
    this.demoSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val) {
        this.loadDemoDataset(val);
      }
    });

    // Kontrol Tab Visualisasi
    this.tabBtnChart.addEventListener('click', () => this.switchTab('chart'));
    this.tabBtnMap.addEventListener('click', () => this.switchTab('map'));

    // Perubahan Kontrol Pemetaan Grafik & Peta
    this.xAxisSelect.addEventListener('change', (e) => {
      this.selectedX = e.target.value;
      this.updateVisualizations();
    });

    this.chartTypeSelect.addEventListener('change', (e) => {
      this.chartType = e.target.value;
      
      // Jika bertipe grafik bulat (Pie/Donut), batasi sumbu Y hanya satu
      const isCircular = this.chartType === 'donut' || this.chartType === 'pie';
      if (isCircular && this.selectedYs.length > 1) {
        this.selectedYs = [this.selectedYs[0]];
      }
      
      // Redraw dropdown controls checkbox status
      const numCols = this.columns.filter(col => this.columnTypes[col] === 'numeric');
      this.populateControls(numCols);
      
      this.updateVisualizations();
    });

    this.aggTypeSelect.addEventListener('change', (e) => {
      this.aggregateType = e.target.value;
      this.updateVisualizations();
    });

    this.chartPaletteSelect.addEventListener('change', (e) => {
      this.themePalette = e.target.value;
      this.updateVisualizations();
    });

    // Ekspor Grafik & Tabel
    this.exportChartBtn.addEventListener('click', () => {
      this.chartManager.exportChart();
    });

    this.exportCsvBtn.addEventListener('click', () => {
      this.exportFilteredDataCSV();
    });

    // Kontrol Pencarian & Paginasi Tabel
    this.tableSearch.addEventListener('input', (e) => {
      this.tableSearchQuery = e.target.value.toLowerCase().trim();
      this.tableCurrentPage = 1;
      this.renderTable();
    });

    this.prevPageBtn.addEventListener('click', () => {
      if (this.tableCurrentPage > 1) {
        this.tableCurrentPage--;
        this.renderTable();
      }
    });

    this.nextPageBtn.addEventListener('click', () => {
      const maxPage = Math.ceil(this.getFilteredData().length / this.tableRowsPerPage);
      if (this.tableCurrentPage < maxPage) {
        this.tableCurrentPage++;
        this.renderTable();
      }
    });
  }

  // --- TRANSISI TAB ---

  switchTab(tabName) {
    if (this.activeTab === tabName) return;
    
    this.activeTab = tabName;
    
    const isChart = tabName === 'chart';
    this.tabBtnChart.classList.toggle('bg-white/15', isChart);
    this.tabBtnChart.classList.toggle('text-white', isChart);
    this.tabBtnChart.classList.toggle('text-gray-400', !isChart);
    
    this.tabBtnMap.classList.toggle('bg-white/15', !isChart);
    this.tabBtnMap.classList.toggle('text-white', !isChart);
    this.tabBtnMap.classList.toggle('text-gray-400', isChart);
    
    this.chartViewContent.classList.toggle('hidden', !isChart);
    this.mapViewContent.classList.toggle('hidden', isChart);
    this.exportChartBtn.classList.toggle('hidden', !isChart);

    if (tabName === 'map' && this.activeData) {
      this.mapManager.initMap('leaflet-map');
      this.mapManager.invalidateSize();
      this.updateMap();
    }
  }

  // --- HANDLER FILE & DATA ---

  handleFileUpload(file) {
    this.fileName = file.name;
    const sizeKb = (file.size / 1024).toFixed(1);
    
    this.fileInfoName.textContent = file.name;
    this.fileInfoSize.textContent = `${sizeKb} KB`;
    this.fileInfoContainer.classList.remove('hidden');
    this.fileInfoContainer.classList.add('flex');
    
    FileParser.parseFile(file)
      .then(result => {
        this.loadNewData(result.columns, result.data, result.columnTypes);
        this.demoSelect.value = '';
      })
      .catch(error => {
        console.error(error);
        alert(`Gagal memuat file: ${error.message}`);
      });
  }

  loadDemoDataset(datasetId) {
    const dataset = demoDatasets.find(d => d.id === datasetId);
    if (!dataset) return;
    
    this.fileName = `Demo: ${dataset.name}`;
    this.fileInfoContainer.classList.add('hidden');
    this.fileInfoContainer.classList.remove('flex');
    
    const types = FileParser.detectColumnTypes(dataset.columns, dataset.data);
    this.loadNewData(dataset.columns, dataset.data, types);
  }

  loadNewData(columns, data, columnTypes) {
    this.activeData = data;
    this.columns = columns;
    this.columnTypes = columnTypes;
    
    this.selectedYs = [];
    this.tableSearchQuery = '';
    this.tableSortCol = '';
    this.tableCurrentPage = 1;
    this.tableSearch.value = '';
    
    const catCols = columns.filter(col => columnTypes[col] === 'categorical');
    this.selectedX = catCols.length > 0 ? catCols[0] : columns[0];
    
    const numCols = columns.filter(col => columnTypes[col] === 'numeric');
    if (numCols.length > 0) {
      this.selectedYs = [numCols[0]];
    } else {
      this.selectedYs = [columns[0]];
    }

    this.revealPanels();
    this.populateControls(numCols);
    
    if (this.activeTab === 'map') {
      this.mapManager.initMap('leaflet-map');
      this.mapManager.invalidateSize();
    }

    this.updateVisualizations();
    this.renderStats();
    this.renderTable();
  }

  revealPanels() {
    const panels = [this.controlsPanel, this.statsPanel, this.tablePanel];
    if (this.activeTab === 'chart') {
      panels.push(this.exportChartBtn);
    }
    
    panels.forEach(panel => {
      panel.classList.remove('hidden');
      setTimeout(() => {
        panel.classList.add('opacity-100');
        panel.classList.remove('opacity-0');
      }, 50);
    });
  }

  populateControls(numericColumns) {
    // 1. Dropdown Sumbu X
    this.xAxisSelect.innerHTML = '';
    this.columns.forEach(col => {
      const option = document.createElement('option');
      option.value = col;
      option.textContent = `${col} (${this.columnTypes[col] === 'numeric' ? '#' : 'abc'})`;
      if (col === this.selectedX) {
        option.selected = true;
      }
      this.xAxisSelect.appendChild(option);
    });

    // Cek apakah jenis grafik bertipe bulat (Pie / Donut)
    const isCircular = this.chartType === 'donut' || this.chartType === 'pie';

    // 2. Checklist Sumbu Y
    this.yAxisChecklist.innerHTML = '';
    this.columns.forEach(col => {
      const isNumeric = this.columnTypes[col] === 'numeric';
      const isChecked = this.selectedYs.includes(col);
      
      // Jika grafik melingkar, kunci checkbox sumbu Y lain (selain sumbu Y pertama yang aktif)
      const isDisabled = isCircular && !isChecked;

      const div = document.createElement('div');
      div.className = `flex items-center gap-3 py-1 transition-all ${
        isDisabled ? 'checkbox-disabled' : ''
      }`;
      
      div.innerHTML = `
        <input type="checkbox" id="y-axis-${col}" value="${col}" ${isChecked ? 'checked' : ''} ${isDisabled ? 'disabled' : ''} class="w-4 h-4 rounded text-brand-indigo focus:ring-brand-indigo/30 bg-white border-slate-300 cursor-pointer disabled:opacity-50">
        <label for="y-axis-${col}" class="text-xs ${isNumeric ? 'text-slate-700 font-medium' : 'text-slate-400 font-normal'} cursor-pointer select-none">
          ${col} ${isNumeric ? '<span class="text-[9px] px-1 py-0.2 bg-emerald-500/10 text-emerald-600 border border-emerald-500/15 rounded">#</span>' : '<span class="text-[9px] px-1 py-0.2 bg-slate-200 text-slate-500 rounded">abc</span>'}
        </label>
      `;
      
      if (!isDisabled) {
        div.querySelector('input').addEventListener('change', (e) => {
          const val = e.target.value;
          if (e.target.checked) {
            if (isCircular) {
              // Jika melingkar, uncheck semua sebelumnya, hanya izinkan 1 pilihan
              this.selectedYs = [val];
              this.populateControls(numericColumns); // Redraw checklist status
            } else {
              if (!this.selectedYs.includes(val)) {
                this.selectedYs.push(val);
              }
            }
          } else {
            // Hanya izinkan uncheck jika masih ada minimal 1 sumbu Y terpilih
            if (this.selectedYs.length > 1) {
              this.selectedYs = this.selectedYs.filter(y => y !== val);
            } else {
              e.target.checked = true; // Force check kembali
              alert('Minimal satu sumbu Y harus tetap dipilih!');
            }
          }
          this.updateVisualizations();
          this.renderStats();
        });
      }
      
      this.yAxisChecklist.appendChild(div);
    });
  }

  // --- RENDERING VISUALISASI ---

  updateVisualizations() {
    this.updateChart();
    this.updateMap();
  }

  updateChart() {
    this.chartManager.renderChart(this.chartContainer, {
      data: this.activeData,
      xAxisCol: this.selectedX,
      yAxisCols: this.selectedYs,
      chartType: this.chartType,
      aggregateType: this.aggregateType,
      themePalette: this.themePalette
    });
  }

  updateMap() {
    if (this.activeTab === 'map' && this.activeData) {
      const activeY = this.selectedYs.length > 0 ? this.selectedYs[0] : null;
      this.mapManager.renderMap(
        this.activeData, 
        this.columns, 
        this.selectedX, 
        activeY, 
        this.mapOverlayWarning,
        this.geocodingStatus,
        this.geocodingStatusText,
        this.geocodingProgressBar,
        this.themePalette
      );
    }
  }

  // --- RENDERING RINGKASAN STATISTIK ---

  renderStats() {
    if (!this.activeData) return;
    
    this.statTotalRows.textContent = this.activeData.length.toLocaleString();
    this.statTotalCols.textContent = this.columns.length;
    this.statsColDetail.innerHTML = '';
    
    if (this.selectedYs.length > 0) {
      const activeY = this.selectedYs[0];
      const isNumeric = this.columnTypes[activeY] === 'numeric';
      
      if (isNumeric) {
        const stats = FileParser.getSummaryStats(activeY, this.activeData);
        if (stats) {
          this.statsColDetail.innerHTML = `
            <div class="text-xs font-semibold text-brand-pink mb-2">Statistik Utama: ${activeY}</div>
            <div class="grid grid-cols-2 gap-2 text-xs">
              <div class="p-2.5 rounded-lg bg-black/5 border border-slate-200/60 flex flex-col">
                <span class="text-[9px] text-slate-500 uppercase">Jumlah (Sum)</span>
                <span class="font-bold text-slate-800">${stats.sum.toLocaleString()}</span>
              </div>
              <div class="p-2.5 rounded-lg bg-black/5 border border-slate-200/60 flex flex-col">
                <span class="text-[9px] text-slate-500 uppercase">Rata-rata (Avg)</span>
                <span class="font-bold text-slate-800">${stats.mean.toLocaleString()}</span>
              </div>
              <div class="p-2.5 rounded-lg bg-black/5 border border-slate-200/60 flex flex-col">
                <span class="text-[9px] text-slate-500 uppercase">Nilai Tengah (Median)</span>
                <span class="font-bold text-slate-800">${stats.median.toLocaleString()}</span>
              </div>
              <div class="p-2.5 rounded-lg bg-black/5 border border-slate-200/60 flex flex-col">
                <span class="text-[9px] text-slate-500 uppercase">Maksimum (Max)</span>
                <span class="font-bold text-slate-800">${stats.max.toLocaleString()}</span>
              </div>
            </div>
          `;
        }
      } else {
        this.statsColDetail.innerHTML = `
          <div class="text-xs text-slate-500 leading-normal">
            Kolom <strong>${activeY}</strong> adalah tipe kategori/teks. Pilih kolom berangka untuk melihat ringkasan perhitungan matematika.
          </div>
        `;
      }
    }
  }

  // --- RENDERING TABEL INTERAKTIF ---

  getFilteredData() {
    if (!this.activeData) return [];
    
    let filtered = [...this.activeData];
    
    if (this.tableSearchQuery) {
      filtered = filtered.filter(row => {
        return this.columns.some(col => {
          const val = String(row[col] || '').toLowerCase();
          return val.includes(this.tableSearchQuery);
        });
      });
    }
    
    if (this.tableSortCol) {
      const isNumeric = this.columnTypes[this.tableSortCol] === 'numeric';
      filtered.sort((a, b) => {
        let valA = a[this.tableSortCol];
        let valB = b[this.tableSortCol];
        
        if (isNumeric) {
          valA = Number(String(valA).replace(/[^0-9.-]/g, '').trim()) || 0;
          valB = Number(String(valB).replace(/[^0-9.-]/g, '').trim()) || 0;
          return this.tableSortDir === 'asc' ? valA - valB : valB - valA;
        } else {
          valA = String(valA).toLowerCase();
          valB = String(valB).toLowerCase();
          return this.tableSortDir === 'asc' 
            ? valA.localeCompare(valB) 
            : valB.localeCompare(valA);
        }
      });
    }
    
    return filtered;
  }

  renderTable() {
    if (!this.activeData) return;
    
    const filtered = this.getFilteredData();
    const totalRows = filtered.length;
    
    const maxPage = Math.ceil(totalRows / this.tableRowsPerPage) || 1;
    if (this.tableCurrentPage > maxPage) this.tableCurrentPage = maxPage;
    
    const startIdx = (this.tableCurrentPage - 1) * this.tableRowsPerPage;
    const endIdx = Math.min(startIdx + this.tableRowsPerPage, totalRows);
    
    const pageRows = filtered.slice(startIdx, endIdx);
    
    this.tableHeaders.innerHTML = '';
    this.columns.forEach(col => {
      const th = document.createElement('th');
      th.className = 'px-4 py-3 text-xs font-semibold text-slate-600 cursor-pointer hover:bg-black/5 hover:text-slate-800 select-none transition';
      
      let sortIcon = '';
      if (this.tableSortCol === col) {
        sortIcon = this.tableSortDir === 'asc' ? ' 🔼' : ' 🔽';
      }
      
      th.innerHTML = `<span class="flex items-center gap-1">${col}${sortIcon}</span>`;
      
      th.addEventListener('click', () => {
        if (this.tableSortCol === col) {
          this.tableSortDir = this.tableSortDir === 'asc' ? 'desc' : 'asc';
        } else {
          this.tableSortCol = col;
          this.tableSortDir = 'asc';
        }
        this.renderTable();
      });
      
      this.tableHeaders.appendChild(th);
    });

    this.tableRows.innerHTML = '';
    if (pageRows.length === 0) {
      this.tableRows.innerHTML = `
        <tr>
          <td colspan="${this.columns.length}" class="px-4 py-8 text-center text-gray-500 text-xs">
            Tidak ada baris data yang cocok dengan pencarian Anda.
          </td>
        </tr>
      `;
    } else {
      pageRows.forEach(row => {
        const tr = document.createElement('tr');
        this.columns.forEach(col => {
          const td = document.createElement('td');
          td.className = 'px-4 py-2.5 text-xs text-slate-600';
          
          const val = row[col];
          if (this.columnTypes[col] === 'numeric' && !isNaN(Number(String(val).replace(/[^0-9.-]/g, '').trim())) && val !== '') {
            const numVal = Number(String(val).replace(/[^0-9.-]/g, '').trim());
            td.textContent = numVal.toLocaleString();
          } else {
            td.textContent = val !== undefined && val !== null ? val : '';
          }
          
          tr.appendChild(td);
        });
        this.tableRows.appendChild(tr);
      });
    }

    this.paginationInfo.textContent = totalRows > 0 
      ? `Menampilkan ${startIdx + 1} - ${endIdx} dari ${totalRows.toLocaleString()} baris` 
      : 'Menampilkan 0 - 0 dari 0 baris';
      
    this.prevPageBtn.disabled = this.tableCurrentPage === 1;
    this.nextPageBtn.disabled = this.tableCurrentPage === maxPage;
  }

  // --- EKSPOR DATA KE CSV ---

  exportFilteredDataCSV() {
    const filtered = this.getFilteredData();
    if (filtered.length === 0) return;
    
    let csvContent = '\uFEFF'; 
    csvContent += this.columns.map(col => `"${col.replace(/"/g, '""')}"`).join(',') + '\n';
    
    filtered.forEach(row => {
      const line = this.columns.map(col => {
        const val = String(row[col] !== undefined ? row[col] : '');
        return `"${val.replace(/"/g, '""')}"`;
      }).join(',');
      csvContent += line + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement('a');
    
    downloadLink.href = url;
    downloadLink.download = `nekochan-export-${Date.now()}.csv`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(url);
  }
}

// Inisialisasi setelah DOM selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
  const dashboard = new DataDashboard();
  dashboard.init();
});
