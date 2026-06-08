/**
 * Neko-Chan - File Parser Module
 * Menggunakan SheetJS untuk membaca file Excel (.xlsx, .xls) dan CSV, 
 * mendeteksi tipe data kolom secara otomatis, dan mempersiapkan data.
 */

export class FileParser {
  /**
   * Membaca file (Excel atau CSV) dan mengembalikan kolom serta baris data.
   * @param {File} file - Objek file hasil upload
   * @returns {Promise<{columns: string[], data: object[], columnTypes: object}>}
   */
  static parseFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      const isCsv = file.name.endsWith('.csv');
      
      reader.onload = (e) => {
        try {
          const data = e.target.result;
          let workbook;
          
          if (isCsv) {
            // Membaca CSV sebagai string teks
            workbook = window.XLSX.read(data, { type: 'string' });
          } else {
            // Membaca Excel sebagai binary array
            const bytes = new Uint8Array(data);
            workbook = window.XLSX.read(bytes, { type: 'array' });
          }
          
          // Ambil nama sheet pertama
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          
          // Konversi worksheet ke JSON array
          const rawData = window.XLSX.utils.sheet_to_json(worksheet, { defval: '' });
          
          if (rawData.length === 0) {
            throw new Error('File excel/CSV kosong atau tidak dapat dibaca.');
          }
          
          // Ambil daftar kolom unik dari baris data
          const columns = [];
          rawData.forEach(row => {
            Object.keys(row).forEach(key => {
              if (!columns.includes(key)) {
                columns.push(key);
              }
            });
          });
          
          // Deteksi tipe data kolom
          const columnTypes = this.detectColumnTypes(columns, rawData);
          
          resolve({
            columns,
            data: rawData,
            columnTypes
          });
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('Gagal membaca file dari disk.'));
      
      if (isCsv) {
        reader.readAsText(file);
      } else {
        reader.readAsArrayBuffer(file);
      }
    });
  }

  /**
   * Menganalisis baris data untuk menentukan apakah kolom bertipe numerik atau kategorikal.
   * @param {string[]} columns - Daftar nama kolom
   * @param {object[]} data - Daftar baris data
   * @returns {object} Peta nama kolom ke tipenya ('numeric' | 'categorical')
   */
  static detectColumnTypes(columns, data) {
    const types = {};
    const sampleSize = Math.min(data.length, 50); // Cek sampel 50 baris pertama
    
    columns.forEach(col => {
      let numericCount = 0;
      let emptyCount = 0;
      
      for (let i = 0; i < sampleSize; i++) {
        const val = data[i][col];
        if (val === undefined || val === null || val === '') {
          emptyCount++;
          continue;
        }
        
        // Coba bersihkan tanda rupiah/dolar/koma untuk deteksi numerik yang lebih luas
        const cleanVal = String(val).replace(/[\$,]/g, '').trim();
        if (!isNaN(Number(cleanVal)) && cleanVal !== '') {
          numericCount++;
        }
      }
      
      const validSamples = sampleSize - emptyCount;
      // Jika lebih dari 80% data sampel adalah angka, anggap kolom tersebut bertipe numerik
      if (validSamples > 0 && (numericCount / validSamples) >= 0.8) {
        types[col] = 'numeric';
      } else {
        types[col] = 'categorical';
      }
    });
    
    return types;
  }

  /**
   * Menghitung statistik ringkasan untuk kolom numerik.
   * @param {string} column - Nama kolom
   * @param {object[]} data - Data
   * @returns {object} ringkasan (min, max, mean, sum)
   */
  static getSummaryStats(column, data) {
    const values = data
      .map(row => {
        const cleanVal = String(row[column]).replace(/[\$,]/g, '').trim();
        return Number(cleanVal);
      })
      .filter(val => !isNaN(val));

      
    if (values.length === 0) return null;
    
    const sum = values.reduce((a, b) => a + b, 0);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const mean = sum / values.length;
    
    // Sort untuk median
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    
    return {
      min: parseFloat(min.toFixed(2)),
      max: parseFloat(max.toFixed(2)),
      mean: parseFloat(mean.toFixed(2)),
      median: parseFloat(median.toFixed(2)),
      sum: parseFloat(sum.toFixed(2)),
      count: values.length
    };
  }
}
