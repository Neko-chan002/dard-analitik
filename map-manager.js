/**
 * Neko-Chan - Leaflet Map Manager & Geocoding Engine
 * Mengelola peta geografis Leaflet, kamus wilayah Jawa Barat, 
 * geocoding online Nominatim, caching, dan visualisasi bubble map spasial berwarna dinamis.
 */

export class MapManager {
  constructor() {
    this.map = null;
    this.markersGroup = null;
    this.geocodingQueue = [];
    this.isGeocoding = false;
    this.currentGeocodeTaskId = 0;
    
    // Membaca cache geocoding dari localStorage
    this.geocodeCache = JSON.parse(localStorage.getItem('nekochan_geocode_cache') || '{}');

    // Pemetaan warna marker spasial agar sinkron dengan grafik
    this.paletteColors = {
      'cyberpunk': { border: '#6366f1', fill: '#ec4899' },
      'sunset': { border: '#ef4444', fill: '#f59e0b' },
      'mint': { border: '#6366f1', fill: '#10b981' },
      'monochrome': { border: '#ffffff', fill: '#6b7280' }
    };

    // Kamus koordinat instan wilayah Jawa Barat (27 Kabupaten/Kota) untuk demo langsung
    this.jawaBaratCoords = {
      'bogor': [-6.6012, 106.8060],
      'sukabumi': [-6.9277, 106.9300],
      'cianjur': [-6.8208, 107.1400],
      'bandung': [-7.0253, 107.5198],
      'garut': [-7.2279, 107.9087],
      'tasikmalaya': [-7.3274, 108.2207],
      'ciamis': [-7.3262, 108.3533],
      'kuningan': [-6.9774, 108.4842],
      'cirebon': [-6.7320, 108.5555],
      'majalengka': [-6.8362, 108.2278],
      'sumedang': [-6.8589, 107.9207],
      'indramayu': [-6.3263, 108.3242],
      'subang': [-6.5714, 107.7594],
      'purwakarta': [-6.5569, 107.4433],
      'karawang': [-6.3007, 107.2882],
      'bekasi': [-6.2383, 106.9756],
      'bandungbarat': [-6.8378, 107.4721],
      'westbandung': [-6.8378, 107.4721],
      'pangandaran': [-7.6804, 108.4908],
      'kotabogor': [-6.5971, 106.8060],
      'bogorcity': [-6.5971, 106.8060],
      'kotasukabumi': [-6.9277, 106.9300],
      'sukabumicity': [-6.9277, 106.9300],
      'kotabandung': [-6.9175, 107.6191],
      'bandungcity': [-6.9175, 107.6191],
      'kotacirebon': [-6.7320, 108.5555],
      'cireboncity': [-6.7320, 108.5555],
      'kotabekasi': [-6.2383, 106.9756],
      'bekasicity': [-6.2383, 106.9756],
      'kotadepok': [-6.4025, 106.7942],
      'depokcity': [-6.4025, 106.7942],
      'kotacimahi': [-6.8741, 107.5450],
      'cimahicity': [-6.8741, 107.5450],
      'kotatasikmalaya': [-7.3274, 108.2207],
      'tasikmalayacity': [-7.3274, 108.2207],
      'kotabanjar': [-7.3719, 108.5367],
      'banjarcity': [-7.3719, 108.5367]
    };

    // Kamus wilayah global demo (East, West, dll)
    this.globalRegionCoords = {
      'east': [40.7128, -74.0060],  // New York (East US)
      'west': [37.7749, -122.4194], // San Francisco (West US)
      'north': [51.5074, -0.1278],   // London (North)
      'south': [-33.8688, 151.2093] // Sydney (South)
    };
  }

  /**
   * Menginisialisasi Leaflet Map
   */
  initMap(elementId) {
    if (this.map) return;

    this.map = L.map(elementId, {
      zoomControl: true,
      attributionControl: false
    }).setView([-2.5489, 118.0149], 5); // Default berpusat di Indonesia

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      minZoom: 1.5
    }).addTo(this.map);

    this.markersGroup = L.featureGroup().addTo(this.map);
  }

  /**
   * Mengatur ulang ukuran peta (resize handler)
   */
  invalidateSize() {
    if (this.map) {
      setTimeout(() => {
        this.map.invalidateSize();
      }, 100);
    }
  }

  /**
   * Menyaring dan membersihkan nama alamat teks untuk pencarian kecocokan lokal
   */
  sanitizeAddressKey(addressStr) {
    if (!addressStr) return '';
    return String(addressStr)
      .toLowerCase()
      .replace(/(regency|city|province|indonesia|west java|kabupaten|kota|provinsi|jawa barat)/g, '')
      .replace(/[^a-z0-9]/g, '')
      .trim();
  }

  /**
   * Memproses data spasial dan geocoding secara asinkron
   */
  async renderMap(data, columns, xAxisCol, yAxisCol, warningOverlay, statusContainer, statusText, statusProgress, themePalette = 'cyberpunk') {
    if (!this.map) return;
    
    // Hentikan tugas geocoding aktif sebelumnya
    this.currentGeocodeTaskId++;
    const taskId = this.currentGeocodeTaskId;
    
    this.markersGroup.clearLayers();
    
    if (!data || data.length === 0 || !yAxisCol) {
      warningOverlay.classList.remove('hidden');
      statusContainer.classList.add('hidden');
      return;
    }

    // 1. CARI KOLOM GEOGRAFIS
    const latCol = columns.find(col => /^(latitude|lat|koordinat_lintang)$/i.test(col));
    const lngCol = columns.find(col => /^(longitude|lng|lon|koordinat_bujur)$/i.test(col));
    
    // Kolom alamat teks biasa (seperti pada gambar: "Alamat")
    const addressCol = columns.find(col => /^(alamat|address|location|lokasi)$/i.test(col)) || xAxisCol;
    
    const isDirectCoords = latCol && lngCol;
    
    // Sembunyikan warning secara default
    warningOverlay.classList.add('hidden');

    // 2. PARSING NILAI Y-AXIS UNTUK RADIUS BUBBLE
    const values = data
      .map(row => {
        const val = String(row[yAxisCol]).replace(/[^0-9.-]/g, '').trim();
        return parseFloat(val);
      })
      .filter(val => !isNaN(val));

    const minVal = values.length > 0 ? Math.min(...values) : 0;
    const maxVal = values.length > 0 ? Math.max(...values) : 100;
    const valRange = maxVal - minVal || 1;

    const getBubbleRadius = (val) => {
      if (isNaN(val)) return 6;
      const scale = (val - minVal) / valRange;
      return 6 + scale * 24; // Radius antara 6px s/d 30px
    };

    // 3. JIKA SUDAH ADA KOORDINAT LANGSUNG
    if (isDirectCoords) {
      statusContainer.classList.add('hidden');
      let validCount = 0;
      
      data.forEach(row => {
        const lat = parseFloat(row[latCol]);
        const lng = parseFloat(row[lngCol]);
        const yValue = parseFloat(String(row[yAxisCol]).replace(/[^0-9.-]/g, '').trim());
        
        if (!isNaN(lat) && !isNaN(lng)) {
          this.drawBubbleMarker(lat, lng, row[xAxisCol] || 'Detail', yAxisCol, yValue, getBubbleRadius(yValue), row, themePalette);
          validCount++;
        }
      });

      if (validCount > 0) {
        this.fitMapBounds();
      } else {
        warningOverlay.classList.remove('hidden');
      }
      return;
    }

    // 4. JIKA HARUS MENGGUNAKAN GEOCADING DARI ALAMAT TEKS
    const uniqueAddresses = [...new Set(data.map(row => String(row[addressCol] || '').trim()))].filter(Boolean);
    const pendingOnlineGeocodes = [];
    const resolvedCoords = {};

    uniqueAddresses.forEach(addr => {
      const sanitizedKey = this.sanitizeAddressKey(addr);
      
      // A. Cek Kamus Lokal Jawa Barat
      if (this.jawaBaratCoords[sanitizedKey]) {
        resolvedCoords[addr] = this.jawaBaratCoords[sanitizedKey];
      }
      // B. Cek Kamus Lokal Global Region
      else if (this.globalRegionCoords[sanitizedKey]) {
        resolvedCoords[addr] = this.globalRegionCoords[sanitizedKey];
      }
      // C. Cek Cache localStorage
      else if (this.geocodeCache[addr]) {
        resolvedCoords[addr] = this.geocodeCache[addr];
      }
      // D. Masuk antrean online
      else {
        pendingOnlineGeocodes.push(addr);
      }
    });

    // Render titik-titik yang sudah ter-resolusi instan (offline / cached)
    this.renderResolvedMarkers(data, addressCol, xAxisCol, yAxisCol, resolvedCoords, getBubbleRadius, themePalette);

    if (pendingOnlineGeocodes.length === 0) {
      statusContainer.classList.add('hidden');
      this.fitMapBounds();
      return;
    }

    // Tampilkan loading geocoding online
    statusContainer.classList.remove('hidden');
    
    let completedCount = 0;
    const totalPending = pendingOnlineGeocodes.length;
    
    // Jalankan antrean geocoding online secara sekuensial
    for (const address of pendingOnlineGeocodes) {
      if (taskId !== this.currentGeocodeTaskId) {
        return;
      }
      
      completedCount++;
      const progressPercent = Math.round((completedCount / totalPending) * 100);
      statusText.textContent = `Menerjemahkan Alamat Spasial... (${completedCount}/${totalPending})`;
      statusProgress.style.width = `${progressPercent}%`;

      try {
        const coords = await this.geocodeAddressOnline(address);
        if (coords) {
          resolvedCoords[address] = coords;
          this.geocodeCache[address] = coords;
          localStorage.setItem('nekochan_geocode_cache', JSON.stringify(this.geocodeCache));
          
          this.renderResolvedMarkers(data, addressCol, xAxisCol, yAxisCol, resolvedCoords, getBubbleRadius, themePalette);
          this.fitMapBounds();
        }
      } catch (err) {
        console.warn(`Gagal menerjemahkan alamat "${address}":`, err);
      }

      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    if (taskId === this.currentGeocodeTaskId) {
      statusContainer.classList.add('hidden');
    }
  }

  /**
   * Query API Geocoding Nominatim OSM
   */
  geocodeAddressOnline(address) {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`;
    
    return fetch(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'NekoChan-Browser-Visualization-Platform/1.2'
      }
    })
    .then(res => {
      if (!res.ok) throw new Error('Network response error');
      return res.json();
    })
    .then(json => {
      if (json && json.length > 0) {
        const lat = parseFloat(json[0].lat);
        const lon = parseFloat(json[0].lon);
        return [lat, lon];
      }
      return null;
    });
  }

  /**
   * Menggambar marker koordinat yang sudah berhasil ter-resolusi
   */
  renderResolvedMarkers(data, addressCol, xAxisCol, yAxisCol, resolvedCoords, getBubbleRadius, themePalette) {
    this.markersGroup.clearLayers();
    let drawnCount = 0;
    
    data.forEach(row => {
      const address = String(row[addressCol] || '').trim();
      const coords = resolvedCoords[address];
      const yValue = parseFloat(String(row[yAxisCol]).replace(/[^0-9.-]/g, '').trim());
      
      if (coords) {
        this.drawBubbleMarker(coords[0], coords[1], row[xAxisCol] || address, yAxisCol, yValue, getBubbleRadius(yValue), row, themePalette);
        drawnCount++;
      }
    });

    if (drawnCount === 0) {
      this.map.setView([-2.5489, 118.0149], 5);
    }
  }

  /**
   * Membuat objek marker lingkaran neon di peta
   */
  drawBubbleMarker(lat, lng, label, yAxisCol, yValue, radius, row, themePalette) {
    const colors = this.paletteColors[themePalette] || this.paletteColors['cyberpunk'];
    
    const marker = L.circleMarker([lat, lng], {
      radius: radius,
      fillColor: colors.fill, 
      color: colors.border,     
      weight: 2,
      opacity: 0.9,
      fillOpacity: 0.55
    });

    let popupHtml = `
      <h4>${label}</h4>
      <div class="space-y-1.5 mt-2">
    `;

    if (row['City'] || row['Country'] || row['Alamat']) {
      const detailLoc = row['Alamat'] || `${row['City'] || ''}${row['City'] && row['Country'] ? ', ' : ''}${row['Country'] || ''}`;
      popupHtml += `<div class="text-[9px] text-gray-400 font-semibold max-w-[180px] leading-normal">${detailLoc}</div>`;
    }

    popupHtml += `
        <div class="flex justify-between gap-4 py-0.5 border-t border-white/5 mt-1.5 pt-1.5">
          <span class="text-gray-400">${yAxisCol}:</span>
          <strong class="text-white">${isNaN(yValue) ? row[yAxisCol] : yValue.toLocaleString()}</strong>
        </div>
      </div>
    `;

    marker.bindPopup(popupHtml);

    // Hover transitions
    marker.on('mouseover', function () {
      this.setStyle({ fillOpacity: 0.85, weight: 3, fillColor: '#ffffff' });
    });
    marker.on('mouseout', function () {
      this.setStyle({ fillOpacity: 0.55, weight: 2, fillColor: colors.fill });
    });

    this.markersGroup.addLayer(marker);
  }

  /**
   * Memposisikan zoom peta agar pas dengan seluruh marker yang tergambar
   */
  fitMapBounds() {
    try {
      const bounds = this.markersGroup.getBounds();
      if (bounds.isValid()) {
        this.map.fitBounds(bounds.pad(0.15));
      }
    } catch (e) {
      console.warn('Gagal memproses bounds peta:', e);
    }
  }
}
