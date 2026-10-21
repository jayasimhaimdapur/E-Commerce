import { Product } from '../types/ecommerce';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Aura Active Pro Noise-Cancelling Headphones',
    description: 'Flagship circumaural headphones engineered with bespoke 40mm beryllium drivers, active hybrid ambient noise suppression, spatial audio positioning, and up to 38 hours of high-fidelity wireless playtime.',
    price: 24999.00,
    category: 'Audio',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    stock: 45,
    rating: 4.9,
    reviewsCount: 128,
    sku: 'AUR-AP-BLK',
    tags: ['Flagship', 'Noise-Cancelling', 'Lossless'],
    variants: ['Midnight Black', 'Platinum Silver', 'Deep Navy'],
    specs: {
      'Driver Unit': '40mm Beryllium Dome',
      'Frequency Response': '10Hz – 40kHz',
      'Battery Life': '38 Hours (ANC On)',
      'Connectivity': 'Bluetooth 5.3 + 3.5mm Aux',
      'Weight': '265 grams'
    },
    createdAt: '2026-10-15T10:00:00Z',
    updatedAt: '2026-10-15T10:00:00Z'
  },
  {
    id: 2,
    name: 'Tactile Horizon 75% Custom Mechanical Keyboard',
    description: 'Gasket-mounted mechanical keyboard encased in CNC anodized aluminum, featuring hot-swappable lubed pre-travel switches, south-facing RGB, and dye-sub PBT profile keycaps.',
    price: 14499.00,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    stock: 28,
    rating: 4.8,
    reviewsCount: 94,
    sku: 'TAC-75-GRY',
    tags: ['Hot-Swap', 'Gasket-Mounted', 'PBT'],
    variants: ['Gateron Oil King', 'Boba U4T Tactile', 'Gateron Yellow Linear'],
    specs: {
      'Layout': '75% Compact (82 Keys)',
      'Mounting': 'Poron Gasket Mount',
      'Case Material': '6063 CNC Aluminum',
      'Polling Rate': '1000Hz Ultra-Low Latency',
      'Weight': '1.45 kg'
    },
    createdAt: '2026-10-16T11:20:00Z',
    updatedAt: '2026-10-16T11:20:00Z'
  },
  {
    id: 3,
    name: 'Artisanal Matte Charcoal Ceramic Pour-Over Set',
    description: 'Handcrafted ceramic dripper and heat-resistant borosilicate glass server carafe. Calibrated internal spiral ribs ensure optimal contact time and balanced extraction clarity.',
    price: 4999.00,
    category: 'Home',
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    stock: 60,
    rating: 4.7,
    reviewsCount: 42,
    sku: 'DRP-MAT-CHR',
    tags: ['Artisanal', 'Handcrafted', 'Barista'],
    variants: ['Matte Charcoal', 'Stone Cream', 'Olive Terrazzo'],
    specs: {
      'Capacity': '600ml (1-4 Cups)',
      'Material': 'High-fired Ceramic & Borosilicate',
      'Filter Compatibility': 'V60 Size 02 Paper Filters',
      'Dishwasher Safe': 'Yes'
    },
    createdAt: '2026-10-17T09:15:00Z',
    updatedAt: '2026-10-17T09:15:00Z'
  },
  {
    id: 4,
    name: 'Chronos Vanguard Titanium Smartwatch',
    description: 'Minimalist aerospace-grade titanium chassis paired with vegetable-tanned Italian saddle leather strap. Featuring sapphire crystal AMOLED display, ECG telemetry, and dual-band GPS tracking.',
    price: 28999.00,
    category: 'Wearables',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    stock: 18,
    rating: 4.9,
    reviewsCount: 86,
    sku: 'CHR-VAN-TIT',
    tags: ['Titanium', 'Sapphire Glass', 'Dual-GPS'],
    variants: ['Raw Titanium / Saddle Leather', 'Space Black / Silicone Band'],
    specs: {
      'Chassis': 'Grade 5 Aerospace Titanium',
      'Display': '1.43" AMOLED 466x466 (1000 nits)',
      'Water Resistance': '5 ATM / 50 meters',
      'Battery': 'Up to 14 Days Typical Use'
    },
    createdAt: '2026-10-18T14:40:00Z',
    updatedAt: '2026-10-18T14:40:00Z'
  },
  {
    id: 5,
    name: 'Apex Riser Ergonomic Aluminum Laptop Stand',
    description: 'Precision-milled aerospace aluminum laptop riser featuring ventilated open-airflow ergonomics, dual-hinge articulation, non-slip silicone dampers, and collapsible travel profile.',
    price: 3499.00,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
    stock: 85,
    rating: 4.8,
    reviewsCount: 154,
    sku: 'APX-RSR-ALU',
    tags: ['Ergonomic', 'Heat-Dissipation', 'Foldable'],
    variants: ['Space Gray', 'Silver Metallic'],
    specs: {
      'Compatibility': '11" to 17.3" Laptops & Tablets',
      'Max Load': '12 kg (26.5 lbs)',
      'Adjustability': 'Dual 180° Stepless Hinges',
      'Material': 'Sandblasted Anodized Aluminum'
    },
    createdAt: '2026-10-19T08:05:00Z',
    updatedAt: '2026-10-19T08:05:00Z'
  },
  {
    id: 6,
    name: 'Lumina Balance Architect LED Desk Lamp',
    description: 'Precision counter-balanced desk lamp with 98+ CRI high-spectrum diffused illumination, capacitive touch brightness slider, adjustable color temperature (2700K-6500K), and integrated Qi wireless charging base.',
    price: 8999.00,
    category: 'Home',
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    stock: 34,
    rating: 4.7,
    reviewsCount: 63,
    sku: 'LUM-BAL-LED',
    tags: ['98+ CRI', 'Wireless-Qi', 'Architect'],
    variants: ['Matte Black', 'Brushed Aluminum'],
    specs: {
      'Luminous Flux': '1200 Lumens',
      'Color Temperature': '2700K – 6500K Continuous',
      'CRI Index': 'Ra >= 98',
      'Wireless Base': '15W Fast Qi Fast Charging'
    },
    createdAt: '2026-10-20T07:30:00Z',
    updatedAt: '2026-10-20T07:30:00Z'
  },
  {
    id: 7,
    name: 'Japanese Selvedge Raw Denim Trucker Jacket',
    description: '14.5oz shuttle-loom Japanese selvedge denim jacket with custom brass shank buttons, clean chain-stitched seams, and pure indigo dye that develops a personalized natural fade.',
    price: 18499.00,
    category: 'Fashion',
    imageUrl: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
    stock: 22,
    rating: 4.9,
    reviewsCount: 71,
    sku: 'FSH-SLV-DNM',
    tags: ['14.5oz', 'Raw Selvedge', 'Made in Okayama'],
    variants: ['Size S (38)', 'Size M (40)', 'Size L (42)', 'Size XL (44)'],
    specs: {
      'Fabric': '14.5oz Kuroki Mills Selvedge Denim',
      'Hardware': 'Solid Antiqued Brass Shanks',
      'Weave': 'Right-hand Twill, Pink ID Line',
      'Care': 'Cold Hand Wash / Dry Clean'
    },
    createdAt: '2026-10-20T08:10:00Z',
    updatedAt: '2026-10-20T08:10:00Z'
  },
  {
    id: 8,
    name: 'Minimalist Merino Wool Ribbed Knit Sweater',
    description: 'Spun from ultra-fine 19.5-micron Australian extrafine Merino wool. Features natural thermoregulation, ribbed collar and cuffs, and an architectural tailored drape.',
    price: 9999.00,
    category: 'Fashion',
    imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80',
    stock: 35,
    rating: 4.8,
    reviewsCount: 52,
    sku: 'FSH-MRN-SWT',
    tags: ['19.5 Micron', 'Extra-Fine', 'Breathable'],
    variants: ['Size S', 'Size M', 'Size L', 'Size XL'],
    specs: {
      'Fiber Origin': 'Australian Woolmark Certified',
      'Knit Gauge': '12-Gauge Double Rib',
      'Fit': 'Contemporary Tailored Relaxed',
      'Origin': 'Ethically Spun & Knitted'
    },
    createdAt: '2026-10-20T08:25:00Z',
    updatedAt: '2026-10-20T08:25:00Z'
  },
  {
    id: 9,
    name: 'Artisan Goodyear-Welted Leather Chelsea Boots',
    description: 'Handcrafted with supple full-grain Italian calfskin, cork bed midsole that molds to your stride, Goodyear welt construction, and durable Dainite studded rubber outsoles.',
    price: 22999.00,
    category: 'Fashion',
    imageUrl: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80',
    stock: 16,
    rating: 4.9,
    reviewsCount: 68,
    sku: 'FSH-CHL-BOT',
    tags: ['Goodyear-Welt', 'Italian Calfskin', 'Dainite'],
    variants: ['US 8 / EU 41', 'US 9 / EU 42', 'US 10 / EU 43', 'US 11 / EU 44'],
    specs: {
      'Upper': 'Full-grain French Crust Calfskin',
      'Construction': '360° Goodyear Welted (Recraftable)',
      'Sole': 'Genuine British Dainite Studded Rubber',
      'Midsole': 'Natural Sustainable Cork Bed'
    },
    createdAt: '2026-10-20T08:40:00Z',
    updatedAt: '2026-10-20T08:40:00Z'
  },
  {
    id: 10,
    name: 'Tailored Water-Repellent Twill Trench Coat',
    description: 'Refined double-breasted silhouette crafted from tight-weave water-resistant cotton-gabardine twill. Features tortoise-shell horn buttons, removable storm shield, and belted waist.',
    price: 26499.00,
    category: 'Fashion',
    imageUrl: 'https://images.unsplash.com/photo-1539533018447-63fcce667883?auto=format&fit=crop&w=800&q=80',
    stock: 14,
    rating: 4.8,
    reviewsCount: 39,
    sku: 'FSH-TRN-COT',
    tags: ['Gabardine', 'Water-Repellent', 'Double-Breasted'],
    variants: ['Classic Khaki (38)', 'Classic Khaki (40)', 'Classic Khaki (42)', 'Onyx Black (40)'],
    specs: {
      'Shell': '100% High-Density Cotton Gabardine',
      'Finish': 'PFC-free Water-Repellent Nano Coating',
      'Lining': 'Breathable Cupro Twill Lining',
      'Buttons': 'Genuine Polished Horn'
    },
    createdAt: '2026-10-20T08:50:00Z',
    updatedAt: '2026-10-20T08:50:00Z'
  }
];
