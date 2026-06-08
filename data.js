/**
 * Neko-Chan - Demo Datasets
 * Kumpulan dataset bawaan untuk mempermudah uji coba visualisasi data & peta.
 */

export const demoDatasets = [
  {
    id: 'sales-perf',
    name: 'Sales & Profit Performance 2025',
    description: 'Data kinerja penjualan, keuntungan, dan jumlah pesanan bulanan berdasarkan wilayah.',
    columns: ['Month', 'Region', 'Sales ($)', 'Profit ($)', 'Orders'],
    data: [
      { 'Month': 'January', 'Region': 'East', 'Sales ($)': 45000, 'Profit ($)': 9000, 'Orders': 320 },
      { 'Month': 'January', 'Region': 'West', 'Sales ($)': 38000, 'Profit ($)': 6800, 'Orders': 280 },
      { 'Month': 'February', 'Region': 'East', 'Sales ($)': 52000, 'Profit ($)': 11000, 'Orders': 390 },
      { 'Month': 'February', 'Region': 'West', 'Sales ($)': 41000, 'Profit ($)': 7500, 'Orders': 310 },
      { 'Month': 'March', 'Region': 'East', 'Sales ($)': 61000, 'Profit ($)': 14500, 'Orders': 450 },
      { 'Month': 'March', 'Region': 'West', 'Sales ($)': 49000, 'Profit ($)': 9800, 'Orders': 380 },
      { 'Month': 'April', 'Region': 'East', 'Sales ($)': 58000, 'Profit ($)': 12000, 'Orders': 420 },
      { 'Month': 'April', 'Region': 'West', 'Sales ($)': 53000, 'Profit ($)': 10800, 'Orders': 400 },
      { 'Month': 'May', 'Region': 'East', 'Sales ($)': 71000, 'Profit ($)': 17800, 'Orders': 530 },
      { 'Month': 'May', 'Region': 'West', 'Sales ($)': 62000, 'Profit ($)': 13500, 'Orders': 460 },
      { 'Month': 'June', 'Region': 'East', 'Sales ($)': 85000, 'Profit ($)': 21500, 'Orders': 640 },
      { 'Month': 'June', 'Region': 'West', 'Sales ($)': 74000, 'Profit ($)': 16800, 'Orders': 580 },
      { 'Month': 'July', 'Region': 'East', 'Sales ($)': 79000, 'Profit ($)': 19000, 'Orders': 600 },
      { 'Month': 'July', 'Region': 'West', 'Sales ($)': 71000, 'Profit ($)': 15500, 'Orders': 540 },
      { 'Month': 'August', 'Region': 'East', 'Sales ($)': 82000, 'Profit ($)': 20500, 'Orders': 620 },
      { 'Month': 'August', 'Region': 'West', 'Sales ($)': 78000, 'Profit ($)': 18200, 'Orders': 590 },
      { 'Month': 'September', 'Region': 'East', 'Sales ($)': 68000, 'Profit ($)': 15000, 'Orders': 490 },
      { 'Month': 'September', 'Region': 'West', 'Sales ($)': 64000, 'Profit ($)': 13800, 'Orders': 470 },
      { 'Month': 'October', 'Region': 'East', 'Sales ($)': 73000, 'Profit ($)': 16900, 'Orders': 510 },
      { 'Month': 'October', 'Region': 'West', 'Sales ($)': 69000, 'Profit ($)': 14200, 'Orders': 480 },
      { 'Month': 'November', 'Region': 'East', 'Sales ($)': 92000, 'Profit ($)': 24500, 'Orders': 710 },
      { 'Month': 'November', 'Region': 'West', 'Sales ($)': 85000, 'Profit ($)': 21000, 'Orders': 650 },
      { 'Month': 'December', 'Region': 'East', 'Sales ($)': 115000, 'Profit ($)': 31000, 'Orders': 890 },
      { 'Month': 'December', 'Region': 'West', 'Sales ($)': 102000, 'Profit ($)': 26000, 'Orders': 780 }
    ]
  },
  {
    id: 'category-share',
    name: 'Tech Product Categories 2025',
    description: 'Data pembagian pasar, unit penjualan, pendapatan, dan kepuasan pelanggan berdasarkan kategori produk.',
    columns: ['Category', 'Market Share (%)', 'Units Sold', 'Revenue ($)', 'Satisfaction (1-5)'],
    data: [
      { 'Category': 'Smartphones', 'Market Share (%)': 35.5, 'Units Sold': 12000, 'Revenue ($)': 6000000, 'Satisfaction (1-5)': 4.6 },
      { 'Category': 'Laptops & PCs', 'Market Share (%)': 22.1, 'Units Sold': 4500, 'Revenue ($)': 4500000, 'Satisfaction (1-5)': 4.4 },
      { 'Category': 'Tablets', 'Market Share (%)': 12.8, 'Units Sold': 3200, 'Revenue ($)': 1600000, 'Satisfaction (1-5)': 4.2 },
      { 'Category': 'Smart Wearables', 'Market Share (%)': 15.4, 'Units Sold': 8500, 'Revenue ($)': 1700000, 'Satisfaction (1-5)': 4.5 },
      { 'Category': 'Audio Accessories', 'Market Share (%)': 10.2, 'Units Sold': 14000, 'Revenue ($)': 1400000, 'Satisfaction (1-5)': 4.1 },
      { 'Category': 'Smart Home Devices', 'Market Share (%)': 4.0, 'Units Sold': 2100, 'Revenue ($)': 420000, 'Satisfaction (1-5)': 3.9 }
    ]
  },
  {
    id: 'global-stores',
    name: 'Global Store Locations & Sales',
    description: 'Data koordinat geografis toko ritel di kota-kota besar dunia beserta hasil penjualan tahunan.',
    columns: ['Store Name', 'Country', 'City', 'Latitude', 'Longitude', 'Annual Sales ($)', 'Customers', 'Rating (1-5)'],
    data: [
      { 'Store Name': 'Jakarta Mega Store', 'Country': 'Indonesia', 'City': 'Jakarta', 'Latitude': -6.2088, 'Longitude': 106.8456, 'Annual Sales ($)': 4500000, 'Customers': 240000, 'Rating (1-5)': 4.7 },
      { 'Store Name': 'Tokyo Shibuya Outlet', 'Country': 'Japan', 'City': 'Tokyo', 'Latitude': 35.6617, 'Longitude': 139.7040, 'Annual Sales ($)': 8900000, 'Customers': 390000, 'Rating (1-5)': 4.8 },
      { 'Store Name': 'New York Times Sq', 'Country': 'USA', 'City': 'New York', 'Latitude': 40.7580, 'Longitude': -73.9855, 'Annual Sales ($)': 12500000, 'Customers': 580000, 'Rating (1-5)': 4.6 },
      { 'Store Name': 'London Regent St', 'Country': 'UK', 'City': 'London', 'Latitude': 51.5098, 'Longitude': -0.1344, 'Annual Sales ($)': 9200000, 'Customers': 410000, 'Rating (1-5)': 4.5 },
      { 'Store Name': 'Paris Champs-Élysées', 'Country': 'France', 'City': 'Paris', 'Latitude': 48.8698, 'Longitude': 2.3075, 'Annual Sales ($)': 7800000, 'Customers': 320000, 'Rating (1-5)': 4.4 },
      { 'Store Name': 'Sydney Harbor Plaza', 'Country': 'Australia', 'City': 'Sydney', 'Latitude': -33.8688, 'Longitude': 151.2093, 'Annual Sales ($)': 5200000, 'Customers': 210000, 'Rating (1-5)': 4.6 },
      { 'Store Name': 'Cape Town Waterfront', 'Country': 'South Africa', 'City': 'Cape Town', 'Latitude': -33.9056, 'Longitude': 18.4208, 'Annual Sales ($)': 3100000, 'Customers': 150000, 'Rating (1-5)': 4.2 },
      { 'Store Name': 'Rio Copacabana', 'Country': 'Brazil', 'City': 'Rio de Janeiro', 'Latitude': -22.9691, 'Longitude': -43.1856, 'Annual Sales ($)': 2800000, 'Customers': 130000, 'Rating (1-5)': 4.3 },
      { 'Store Name': 'Singapore Marina Bay', 'Country': 'Singapore', 'City': 'Singapore', 'Latitude': 1.2860, 'Longitude': 103.8590, 'Annual Sales ($)': 11000000, 'Customers': 460000, 'Rating (1-5)': 4.9 },
      { 'Store Name': 'Dubai Mall Boutique', 'Country': 'UAE', 'City': 'Dubai', 'Latitude': 25.1972, 'Longitude': 55.2797, 'Annual Sales ($)': 14200000, 'Customers': 620000, 'Rating (1-5)': 4.8 },
      { 'Store Name': 'Toronto Eaton Centre', 'Country': 'Canada', 'City': 'Toronto', 'Latitude': 43.6544, 'Longitude': -79.3807, 'Annual Sales ($)': 6400000, 'Customers': 290000, 'Rating (1-5)': 4.5 },
      { 'Store Name': 'Mumbai Bandra Hub', 'Country': 'India', 'City': 'Mumbai', 'Latitude': 19.0600, 'Longitude': 72.8360, 'Annual Sales ($)': 3800000, 'Customers': 190000, 'Rating (1-5)': 4.3 }
    ]
  }
];
