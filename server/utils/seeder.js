/**
 * utils/seeder.js — Full Database Seeder
 * 8 categories × 5-6 products each = 45 products total
 * Run: node utils/seeder.js
 * Run: node utils/seeder.js --destroy
 */
const path   = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '../.env') });

const mongoose = require('mongoose');
const User     = require('../models/User');
const Category = require('../models/Category');
const Product  = require('../models/Product');
const Order    = require('../models/Order');
const Review   = require('../models/Review');

/* ─── 8 Categories ─────────────────────────────────────────────────────────── */
const categories = [
  { name: 'Electronics',    description: 'Latest gadgets & devices',            sortOrder: 1, isActive: true },
  { name: 'Clothing',       description: 'Fashion for men, women & kids',       sortOrder: 2, isActive: true },
  { name: 'Books',          description: 'Bestsellers, tech & self-help',       sortOrder: 3, isActive: true },
  { name: 'Home & Kitchen', description: 'Everything to make home comfortable', sortOrder: 4, isActive: true },
  { name: 'Sports',         description: 'Gear up for your active lifestyle',   sortOrder: 5, isActive: true },
  { name: 'Beauty',         description: 'Skincare, makeup & wellness',         sortOrder: 6, isActive: true },
  { name: 'Toys & Games',   description: 'Fun for kids and adults alike',       sortOrder: 7, isActive: true },
  { name: 'Furniture',      description: 'Modern furniture for every room',     sortOrder: 8, isActive: true },
];

/* ─── Products builder ─────────────────────────────────────────────────────── */
const buildProducts = (cm) => [

  /* ══════════ ELECTRONICS (6 products) ══════════ */
  {
    name: 'Wireless Noise-Cancelling Headphones',
    shortDescription: 'Premium ANC with 30-hour battery life',
    description: 'Experience crystal-clear audio with advanced Active Noise Cancellation. 30-hour battery, ultra-soft ear cushions, foldable design. Compatible with all Bluetooth devices.',
    price: 299.99, discountPrice: 249.99,
    category: cm['Electronics'], brand: 'SoundPro', stock: 50, sku: 'ELC-HP-001', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80', alt: 'Headphones' }],
    tags: ['headphones', 'wireless', 'anc', 'audio'],
  },
  {
    name: 'Smartphone 15 Pro Max',
    shortDescription: 'Most powerful smartphone with triple camera',
    description: 'Featuring a titanium frame, A17 Pro chip, 48MP triple camera system, USB-C, and a stunning 6.7" Super Retina XDR display. Available in 256GB and 512GB.',
    price: 1199.99, discountPrice: 0,
    category: cm['Electronics'], brand: 'TechBrand', stock: 25, sku: 'ELC-SP-002', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80', alt: 'Smartphone' }],
    tags: ['smartphone', 'mobile', 'camera', '5g'],
  },
  {
    name: 'Mechanical Gaming Keyboard',
    shortDescription: 'TKL RGB keyboard with Cherry MX switches',
    description: 'Tenkeyless layout with Cherry MX Red switches for lightning-fast actuation. Per-key RGB lighting, aircraft-grade aluminum frame, USB-C detachable cable.',
    price: 129.99, discountPrice: 99.99,
    category: cm['Electronics'], brand: 'GameGear', stock: 60, sku: 'ELC-KB-003', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80', alt: 'Keyboard' }],
    tags: ['keyboard', 'gaming', 'mechanical', 'rgb'],
  },
  {
    name: '4K Ultra HD Smart TV 55"',
    shortDescription: 'Stunning 4K display with built-in streaming apps',
    description: '55-inch 4K QLED display with HDR10+, 120Hz refresh rate, built-in Netflix, YouTube and Prime Video. Voice control with Alexa & Google Assistant.',
    price: 799.99, discountPrice: 649.99,
    category: cm['Electronics'], brand: 'VisionMax', stock: 18, sku: 'ELC-TV-004', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829e1?w=600&q=80', alt: 'Smart TV' }],
    tags: ['tv', '4k', 'smart', 'qled'],
  },
  {
    name: 'Wireless Charging Pad Pro',
    shortDescription: '15W fast wireless charger for all Qi devices',
    description: 'Charge up to 3 devices simultaneously. 15W fast charging for compatible phones, 5W for earbuds, sleep-friendly LED. Includes USB-C cable.',
    price: 49.99, discountPrice: 34.99,
    category: cm['Electronics'], brand: 'ChargeFast', stock: 120, sku: 'ELC-CP-005', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=600&q=80', alt: 'Wireless Charger' }],
    tags: ['charger', 'wireless', 'qi', 'fast-charge'],
  },
  {
    name: 'True Wireless Earbuds',
    shortDescription: 'Crystal clear sound with active noise cancellation',
    description: '6-hour playtime + 24 hours with case. IPX5 water resistant, touch controls, transparency mode, and instant pairing. Works with iOS and Android.',
    price: 149.99, discountPrice: 119.99,
    category: cm['Electronics'], brand: 'SoundPro', stock: 80, sku: 'ELC-EB-006', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=600&q=80', alt: 'Earbuds' }],
    tags: ['earbuds', 'wireless', 'anc', 'tws'],
  },

  /* ══════════ CLOTHING (6 products) ══════════ */
  {
    name: "Men's Classic Fit T-Shirt",
    shortDescription: '100% premium cotton everyday tee',
    description: 'Soft, breathable and durable. Available in 15 colors and sizes XS–4XL. Pre-shrunk fabric, ribbed crew neck, double-stitched hem. Machine washable.',
    price: 29.99, discountPrice: 19.99,
    category: cm['Clothing'], brand: 'StyleCo', stock: 200, sku: 'CLT-TS-001', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80', alt: 'T-Shirt' }],
    tags: ['tshirt', 'men', 'casual', 'cotton'],
  },
  {
    name: "Women's Floral Maxi Dress",
    shortDescription: 'Elegant floral print summer dress',
    description: 'Lightweight chiffon fabric with a beautiful floral pattern. V-neckline, adjustable straps, flutter sleeves. Perfect for beach, parties, and everyday wear. Sizes XS–XXL.',
    price: 69.99, discountPrice: 49.99,
    category: cm['Clothing'], brand: 'FashionHub', stock: 90, sku: 'CLT-DR-002', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80', alt: 'Maxi Dress' }],
    tags: ['dress', 'women', 'floral', 'summer'],
  },
  {
    name: 'Slim Fit Denim Jeans',
    shortDescription: 'Classic slim fit jeans in stretch denim',
    description: 'Premium 98% cotton 2% elastane denim. Slim fit through thigh and leg. Available in 5 washes. Reinforced stitching at stress points for durability.',
    price: 79.99, discountPrice: 59.99,
    category: cm['Clothing'], brand: 'DenimCo', stock: 150, sku: 'CLT-JN-003', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?w=600&q=80', alt: 'Jeans' }],
    tags: ['jeans', 'denim', 'men', 'slim'],
  },
  {
    name: 'Running Jacket Waterproof',
    shortDescription: 'Lightweight packable waterproof running jacket',
    description: 'DWR-coated 20D ripstop nylon shell. Sealed seams, underarm vents, reflective details. Packs into its own chest pocket. Ideal for running and hiking.',
    price: 119.99, discountPrice: 89.99,
    category: cm['Clothing'], brand: 'TrailBlazer', stock: 45, sku: 'CLT-JK-004', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4978?w=600&q=80', alt: 'Running Jacket' }],
    tags: ['jacket', 'running', 'waterproof', 'sports'],
  },
  {
    name: 'Chunky Knit Sweater',
    shortDescription: 'Cozy oversized knit sweater for fall & winter',
    description: 'Soft 100% merino wool blend chunky knit. Relaxed oversized fit, ribbed cuffs and hem, crew neck. Available in 8 classic and seasonal colors.',
    price: 89.99, discountPrice: 69.99,
    category: cm['Clothing'], brand: 'CozyWear', stock: 70, sku: 'CLT-SW-005', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&q=80', alt: 'Sweater' }],
    tags: ['sweater', 'knitwear', 'winter', 'wool'],
  },
  {
    name: 'Leather Ankle Boots',
    shortDescription: 'Genuine leather ankle boots with block heel',
    description: 'Full-grain leather upper with cushioned insole. 4cm block heel, side zip closure, rubber non-slip outsole. Works with jeans, dresses and skirts.',
    price: 159.99, discountPrice: 129.99,
    category: cm['Clothing'], brand: 'StepUp', stock: 55, sku: 'CLT-BT-006', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80', alt: 'Ankle Boots' }],
    tags: ['boots', 'shoes', 'leather', 'women'],
  },

  /* ══════════ BOOKS (5 products) ══════════ */
  {
    name: 'The Art of Clean Code',
    shortDescription: 'Write better code, build better software',
    description: 'A practical guide to writing readable, maintainable and testable code. Covers SOLID principles, design patterns, and real-world refactoring techniques with examples in JavaScript and Python.',
    price: 39.99, discountPrice: 34.99,
    category: cm['Books'], brand: 'TechPress', stock: 80, sku: 'BKS-SC-001', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80', alt: 'Clean Code Book' }],
    tags: ['programming', 'software', 'coding', 'clean-code'],
  },
  {
    name: 'Atomic Habits',
    shortDescription: 'Tiny changes, remarkable results',
    description: 'The #1 New York Times bestseller. Learn how to build good habits, break bad ones, and master the tiny behaviors that lead to remarkable results.',
    price: 27.99, discountPrice: 21.99,
    category: cm['Books'], brand: 'Penguin', stock: 150, sku: 'BKS-AH-002', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=80', alt: 'Atomic Habits' }],
    tags: ['self-help', 'habits', 'productivity', 'bestseller'],
  },
  {
    name: 'Deep Work',
    shortDescription: 'Rules for focused success in a distracted world',
    description: 'Cal Newport makes the argument that deep work is the superpower of the 21st century. Learn how to cultivate the ability to work with intense focus and produce extraordinary results.',
    price: 24.99, discountPrice: 18.99,
    category: cm['Books'], brand: 'Grand Central', stock: 100, sku: 'BKS-DW-003', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80', alt: 'Deep Work Book' }],
    tags: ['productivity', 'focus', 'career', 'self-help'],
  },
  {
    name: 'The Design of Everyday Things',
    shortDescription: 'The bible of user-centered design',
    description: 'Donald Norman reveals how design serves as the communication between object and user. Essential reading for designers, engineers, and anyone interested in making products more usable.',
    price: 32.99, discountPrice: 26.99,
    category: cm['Books'], brand: 'Basic Books', stock: 65, sku: 'BKS-DE-004', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&q=80', alt: 'Design Book' }],
    tags: ['design', 'ux', 'product', 'ux-design'],
  },
  {
    name: 'Zero to One',
    shortDescription: 'Notes on startups, or how to build the future',
    description: 'Peter Thiel, co-founder of PayPal, shares his unconventional thinking about startups. How to build a company that goes from 0 to 1 — creating something entirely new.',
    price: 28.99, discountPrice: 22.99,
    category: cm['Books'], brand: 'Crown Business', stock: 90, sku: 'BKS-ZO-005', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&q=80', alt: 'Zero to One' }],
    tags: ['startup', 'business', 'entrepreneurship', 'tech'],
  },

  /* ══════════ HOME & KITCHEN (5 products) ══════════ */
  {
    name: 'Stainless Steel Cookware Set 10pc',
    shortDescription: 'Professional-grade 10-piece cookware set',
    description: '5-ply stainless steel with copper core for even heat distribution. Includes 2 saucepans, 3 skillets, 2 stock pots and lids. Induction compatible, oven safe to 500°F, dishwasher safe.',
    price: 249.99, discountPrice: 189.99,
    category: cm['Home & Kitchen'], brand: 'ChefMaster', stock: 30, sku: 'HMK-CK-001', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80', alt: 'Cookware Set' }],
    tags: ['cookware', 'kitchen', 'stainless', 'pots'],
  },
  {
    name: 'Espresso Coffee Machine',
    shortDescription: '15-bar pump espresso with built-in milk frother',
    description: 'Professional 15-bar pressure pump creates rich espresso with thick crema. Built-in Panarello steam wand for cappuccinos and lattes. 1.8L removable water tank.',
    price: 349.99, discountPrice: 279.99,
    category: cm['Home & Kitchen'], brand: 'BrewMaster', stock: 20, sku: 'HMK-CM-002', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80', alt: 'Coffee Machine' }],
    tags: ['coffee', 'espresso', 'kitchen', 'appliance'],
  },
  {
    name: 'Air Purifier HEPA H13',
    shortDescription: 'True HEPA filter removes 99.97% of particles',
    description: 'Covers up to 500 sq ft. True H13 HEPA + activated carbon filter removes dust, pollen, smoke, pet dander, and odors. Ultra-quiet 25dB sleep mode, auto sensor, air quality display.',
    price: 199.99, discountPrice: 159.99,
    category: cm['Home & Kitchen'], brand: 'PureAir', stock: 40, sku: 'HMK-AP-003', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80', alt: 'Air Purifier' }],
    tags: ['air-purifier', 'hepa', 'home', 'health'],
  },
  {
    name: 'Bamboo Cutting Board Set',
    shortDescription: '3-piece organic bamboo cutting board set',
    description: 'Eco-friendly organic bamboo boards in 3 sizes. Natural antibacterial properties, juice groove on large board, non-slip feet. Dishwasher safe. Includes hanging loop.',
    price: 39.99, discountPrice: 29.99,
    category: cm['Home & Kitchen'], brand: 'GreenHome', stock: 110, sku: 'HMK-CB-004', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1610725664285-7c57e6eeac3f?w=600&q=80', alt: 'Cutting Board' }],
    tags: ['cutting-board', 'bamboo', 'kitchen', 'eco'],
  },
  {
    name: 'Robot Vacuum Cleaner',
    shortDescription: 'Smart robot vacuum with LiDAR mapping & mopping',
    description: '3000Pa suction, LiDAR navigation maps your home in real-time. Works on carpet and hard floors. Auto-empties into bagless base. App control, schedule cleaning, room-by-room mode.',
    price: 499.99, discountPrice: 389.99,
    category: cm['Home & Kitchen'], brand: 'CleanBot', stock: 15, sku: 'HMK-RV-005', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80', alt: 'Robot Vacuum' }],
    tags: ['vacuum', 'robot', 'smart', 'cleaning'],
  },

  /* ══════════ SPORTS (5 products) ══════════ */
  {
    name: 'Premium Yoga Mat',
    shortDescription: 'Extra-thick 6mm non-slip eco yoga mat',
    description: '6mm thick eco-friendly TPE material, non-slip surface on both sides, alignment guide lines, carry strap included. Moisture-resistant. Perfect for yoga, pilates, and stretching.',
    price: 59.99, discountPrice: 44.99,
    category: cm['Sports'], brand: 'FlexFit', stock: 120, sku: 'SPT-YM-001', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&q=80', alt: 'Yoga Mat' }],
    tags: ['yoga', 'mat', 'fitness', 'pilates'],
  },
  {
    name: 'Adjustable Dumbbell Set',
    shortDescription: '5-52.5 lbs adjustable dumbbells per pair',
    description: 'Replace 15 sets of weights. Quick-turn dial selects weight from 5 to 52.5 lbs in 2.5 lb increments. Compact tray for storage. Durable molded handle.',
    price: 349.99, discountPrice: 279.99,
    category: cm['Sports'], brand: 'IronFlex', stock: 25, sku: 'SPT-DB-002', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=600&q=80', alt: 'Dumbbells' }],
    tags: ['dumbbells', 'weights', 'gym', 'fitness'],
  },
  {
    name: 'Running Shoes Ultra Boost',
    shortDescription: 'Responsive cushioning for long-distance running',
    description: 'Primeknit+ upper adapts to your foot. Continental rubber outsole. Boost midsole returns energy with every stride. Ideal for half marathons, marathons and daily training runs.',
    price: 179.99, discountPrice: 139.99,
    category: cm['Sports'], brand: 'SpeedRun', stock: 60, sku: 'SPT-RS-003', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80', alt: 'Running Shoes' }],
    tags: ['shoes', 'running', 'marathon', 'sports'],
  },
  {
    name: 'Smart Fitness Watch',
    shortDescription: 'GPS fitness watch with heart rate & sleep tracking',
    description: 'Built-in GPS, 24/7 heart rate monitoring, blood oxygen, stress tracking, sleep analysis. 100+ workout modes. 7-day battery. 5ATM water resistant. AMOLED touchscreen.',
    price: 249.99, discountPrice: 199.99,
    category: cm['Sports'], brand: 'FitTrack', stock: 45, sku: 'SPT-FW-004', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&q=80', alt: 'Fitness Watch' }],
    tags: ['smartwatch', 'fitness', 'gps', 'health'],
  },
  {
    name: 'Resistance Bands Set',
    shortDescription: '5-band set for full-body resistance training',
    description: 'Set of 5 latex resistance bands (10–50 lbs). Great for stretching, physiotherapy, strength training. Includes door anchor, ankle straps, handles, and carry bag.',
    price: 34.99, discountPrice: 24.99,
    category: cm['Sports'], brand: 'FlexFit', stock: 200, sku: 'SPT-RB-005', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=600&q=80', alt: 'Resistance Bands' }],
    tags: ['resistance-bands', 'gym', 'home-workout', 'training'],
  },

  /* ══════════ BEAUTY (5 products) ══════════ */
  {
    name: 'Vitamin C Brightening Serum',
    shortDescription: 'Reduces dark spots and evens skin tone in 4 weeks',
    description: '20% Vitamin C + Hyaluronic Acid + Niacinamide formula. Clinically proven to reduce hyperpigmentation in 4 weeks. Cruelty-free, vegan, dermatologist tested. All skin types.',
    price: 49.99, discountPrice: 39.99,
    category: cm['Beauty'], brand: 'GlowLab', stock: 150, sku: 'BTY-VS-001', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80', alt: 'Vitamin C Serum' }],
    tags: ['serum', 'vitamin-c', 'skincare', 'brightening'],
  },
  {
    name: 'Hydrating Face Moisturizer SPF 50',
    shortDescription: 'Lightweight daily moisturizer with broad-spectrum SPF',
    description: 'Oil-free formula with ceramides, niacinamide, and hyaluronic acid. Broad-spectrum SPF 50 protects from UVA/UVB. Non-comedogenic, fragrance-free. 60ml.',
    price: 39.99, discountPrice: 31.99,
    category: cm['Beauty'], brand: 'DermaClear', stock: 180, sku: 'BTY-MZ-002', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80', alt: 'Moisturizer' }],
    tags: ['moisturizer', 'spf', 'sunscreen', 'skincare'],
  },
  {
    name: 'Professional Hair Dryer',
    shortDescription: '2400W salon-grade ionic hair dryer',
    description: '2400W AC motor with ionic technology reduces frizz by 75%. 3 heat settings, 2 speed settings, cool shot button. Includes 2 nozzles and diffuser. 3m salon cord.',
    price: 89.99, discountPrice: 69.99,
    category: cm['Beauty'], brand: 'SalonPro', stock: 65, sku: 'BTY-HD-003', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=600&q=80', alt: 'Hair Dryer' }],
    tags: ['hair-dryer', 'ionic', 'salon', 'beauty'],
  },
  {
    name: 'Retinol Anti-Aging Night Cream',
    shortDescription: 'Clinically proven to reduce wrinkles overnight',
    description: '0.3% encapsulated retinol with peptides and squalane. Reduces fine lines by 40% in 8 weeks. Fragrance-free, hypoallergenic. Apply at night before sleep. 50ml.',
    price: 54.99, discountPrice: 44.99,
    category: cm['Beauty'], brand: 'GlowLab', stock: 90, sku: 'BTY-NC-004', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&q=80', alt: 'Night Cream' }],
    tags: ['retinol', 'anti-aging', 'night-cream', 'skincare'],
  },
  {
    name: 'Luxury Perfume — Midnight Rose',
    shortDescription: 'Sophisticated floral-woody eau de parfum',
    description: 'Top notes of bergamot and black pepper. Heart of Bulgarian rose and jasmine. Base of sandalwood, amber, and musk. 50ml EDP. Long-lasting 12-hour fragrance.',
    price: 119.99, discountPrice: 94.99,
    category: cm['Beauty'], brand: 'MaisonScent', stock: 40, sku: 'BTY-PF-005', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1541643600914-78b084683702?w=600&q=80', alt: 'Perfume' }],
    tags: ['perfume', 'fragrance', 'edp', 'luxury'],
  },

  /* ══════════ TOYS & GAMES (5 products) ══════════ */
  {
    name: 'LEGO Architecture Skyline Set',
    shortDescription: 'Build iconic world city skylines — 598 pieces',
    description: 'Recreate famous city skylines with 598 LEGO pieces. Includes iconic landmarks. Suitable for ages 12+. Display model size 14cm × 26cm when complete. No glue needed.',
    price: 59.99, discountPrice: 49.99,
    category: cm['Toys & Games'], brand: 'LEGO', stock: 70, sku: 'TOY-LG-001', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&q=80', alt: 'LEGO Set' }],
    tags: ['lego', 'building', 'toys', 'architecture'],
  },
  {
    name: 'Remote Control Racing Car',
    shortDescription: '1:16 scale RC car with 30km/h top speed',
    description: '4WD off-road RC car with 2.4GHz control. 30km/h top speed, 360° spins, LED headlights. Rechargeable Li-ion battery gives 40 mins playtime. Works on grass, sand, and asphalt.',
    price: 79.99, discountPrice: 59.99,
    category: cm['Toys & Games'], brand: 'SpeedKing', stock: 55, sku: 'TOY-RC-002', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=600&q=80', alt: 'RC Car' }],
    tags: ['rc-car', 'remote-control', 'toys', 'kids'],
  },
  {
    name: 'Strategy Board Game — Settlers',
    shortDescription: 'Award-winning strategy board game for 3-4 players',
    description: 'Build roads, settlements and cities. Trade resources and race to 10 victory points. 60-90 minute games. Suitable for ages 10+. Includes full expansion pack.',
    price: 44.99, discountPrice: 35.99,
    category: cm['Toys & Games'], brand: 'BoardMaster', stock: 85, sku: 'TOY-BG-003', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1606503153255-59d8b8b82176?w=600&q=80', alt: 'Board Game' }],
    tags: ['board-game', 'strategy', 'family', 'adults'],
  },
  {
    name: 'Kids Art & Craft Mega Kit',
    shortDescription: '200+ piece art set for creative kids aged 4-12',
    description: 'Includes colored pencils, washable markers, watercolors, clay, stickers, origami paper, glitter glue, and stencils. All non-toxic. Perfect birthday or holiday gift.',
    price: 34.99, discountPrice: 27.99,
    category: cm['Toys & Games'], brand: 'CreativeKids', stock: 130, sku: 'TOY-AK-004', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&q=80', alt: 'Art Kit' }],
    tags: ['art', 'craft', 'kids', 'creative'],
  },
  {
    name: 'Wireless Gaming Controller',
    shortDescription: 'Pro wireless controller for PC & console gaming',
    description: 'Ergonomic design with textured grips. Bluetooth 5.0 supports PC, iOS, Android, and major consoles. 20-hour battery, gyro aiming, vibration feedback, programmable buttons.',
    price: 69.99, discountPrice: 54.99,
    category: cm['Toys & Games'], brand: 'GameGear', stock: 90, sku: 'TOY-GC-005', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1592840496694-26d035b52b48?w=600&q=80', alt: 'Game Controller' }],
    tags: ['controller', 'gaming', 'wireless', 'console'],
  },

  /* ══════════ FURNITURE (5 products) ══════════ */
  {
    name: 'Ergonomic Office Chair',
    shortDescription: 'Fully adjustable mesh back office chair',
    description: 'Breathable mesh back with lumbar support. Adjustable seat height, armrests, tilt tension and headrest. Max load 150kg. Rated for 8+ hours of daily use. Easy assembly.',
    price: 349.99, discountPrice: 279.99,
    category: cm['Furniture'], brand: 'ComfortWork', stock: 20, sku: 'FRN-OC-001', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600&q=80', alt: 'Office Chair' }],
    tags: ['chair', 'office', 'ergonomic', 'mesh'],
  },
  {
    name: 'Minimalist Wooden Desk',
    shortDescription: 'Clean-line oak veneer desk — 140cm × 70cm',
    description: 'Solid oak veneer top with steel hairpin legs. Cable management hole. 140cm × 70cm working surface. Holds up to 80kg. Simple flat-pack assembly. Available in oak and walnut.',
    price: 449.99, discountPrice: 369.99,
    category: cm['Furniture'], brand: 'NordicSpace', stock: 12, sku: 'FRN-DS-002', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=600&q=80', alt: 'Wooden Desk' }],
    tags: ['desk', 'wood', 'minimalist', 'office'],
  },
  {
    name: '3-Seater Velvet Sofa',
    shortDescription: 'Luxurious velvet sofa with deep seat cushions',
    description: 'Premium polyester velvet upholstery. High-density foam cushions (D35 foam), solid wooden frame. 220cm × 90cm. 8 color options including emerald, blush and navy. Delivery in 7-10 days.',
    price: 899.99, discountPrice: 749.99,
    category: cm['Furniture'], brand: 'LuxLiving', stock: 8, sku: 'FRN-SF-003', isFeatured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80', alt: 'Velvet Sofa' }],
    tags: ['sofa', 'velvet', 'living-room', 'luxury'],
  },
  {
    name: 'Floating Wall Shelf Set',
    shortDescription: '3-tier floating shelves with invisible brackets',
    description: 'Set of 3 solid pine floating shelves in 40cm, 60cm and 80cm lengths. Hidden bracket system holds up to 15kg each. Pre-drilled holes, all hardware included.',
    price: 89.99, discountPrice: 69.99,
    category: cm['Furniture'], brand: 'WallArt', stock: 55, sku: 'FRN-SH-004', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80', alt: 'Wall Shelves' }],
    tags: ['shelf', 'floating', 'storage', 'wall'],
  },
  {
    name: 'King Size Bed Frame',
    shortDescription: 'Platform bed frame with upholstered headboard',
    description: 'Linen-upholstered button-tufted headboard. Solid pine slats — no box spring needed. Low profile design (25cm height). Fits standard king mattresses (180×200cm). Tool-free assembly.',
    price: 699.99, discountPrice: 569.99,
    category: cm['Furniture'], brand: 'DreamSleep', stock: 10, sku: 'FRN-BF-005', isFeatured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1505693314120-0d443867891c?w=600&q=80', alt: 'Bed Frame' }],
    tags: ['bed', 'bedroom', 'king-size', 'furniture'],
  },
];  // end products array


/* ─── Reviews Data ─────────────────────────────────────────────────────────── */
const buildReviews = (products, customerId) => [
  { product: products[0]._id,  user: customerId, rating: 5, title: 'Best headphones ever!',         comment: 'ANC is incredible, battery lasts all day. Worth every penny.',           isVerifiedPurchase: false },
  { product: products[1]._id,  user: customerId, rating: 5, title: 'Flagship phone — love it',      comment: 'Camera quality is unreal. The titanium build feels premium.',            isVerifiedPurchase: false },
  { product: products[2]._id,  user: customerId, rating: 4, title: 'Satisfying to type on',         comment: 'Cherry MX Reds are smooth and fast. RGB looks amazing at night.',        isVerifiedPurchase: false },
  { product: products[3]._id,  user: customerId, rating: 5, title: 'Stunning picture quality',      comment: '4K QLED looks gorgeous. Setup was easy and streaming works perfectly.',  isVerifiedPurchase: false },
  { product: products[6]._id,  user: customerId, rating: 4, title: 'Great everyday tee',            comment: 'Super soft cotton, fits true to size. Washed 10 times — still looks new.', isVerifiedPurchase: false },
  { product: products[7]._id,  user: customerId, rating: 5, title: 'Perfect summer dress',          comment: 'Beautiful floral print, lightweight fabric. Got so many compliments!',    isVerifiedPurchase: false },
  { product: products[12]._id, user: customerId, rating: 5, title: 'Changed my habits completely',  comment: 'This book is life-changing. Clear, actionable advice. Highly recommend.',  isVerifiedPurchase: false },
  { product: products[13]._id, user: customerId, rating: 5, title: 'Must-read for productivity',    comment: 'Cal Newport nails it. Deep work is the real competitive advantage.',       isVerifiedPurchase: false },
  { product: products[17]._id, user: customerId, rating: 5, title: 'Amazing coffee machine',        comment: 'Makes espresso better than my local café. Frother works perfectly.',       isVerifiedPurchase: false },
  { product: products[20]._id, user: customerId, rating: 5, title: 'Cleans everything on its own',  comment: 'LiDAR mapping is accurate. Auto-empty base is a game changer.',            isVerifiedPurchase: false },
  { product: products[21]._id, user: customerId, rating: 4, title: 'Great yoga mat',                comment: 'Non-slip, thick enough for my knees. Alignment lines are super helpful.', isVerifiedPurchase: false },
  { product: products[22]._id, user: customerId, rating: 5, title: 'Best home gym investment',      comment: 'Replaced my entire dumbbell rack. Saves so much space.',                  isVerifiedPurchase: false },
  { product: products[26]._id, user: customerId, rating: 5, title: 'Visibly brighter skin!',        comment: 'Used for 6 weeks — dark spots are noticeably lighter. Love this serum!',  isVerifiedPurchase: false },
  { product: products[29]._id, user: customerId, rating: 4, title: 'Salon-quality blowout at home', comment: 'So much more powerful than my old dryer. Hair dries in half the time.',   isVerifiedPurchase: false },
  { product: products[31]._id, user: customerId, rating: 5, title: 'Endless fun with the family',   comment: 'LEGO set was beautifully designed. Took 3 hours with my kids — loved it!', isVerifiedPurchase: false },
  { product: products[35]._id, user: customerId, rating: 5, title: 'Best board game night ever',    comment: 'Settlers is endlessly replayable. Perfect for 3-4 friends.',               isVerifiedPurchase: false },
  { product: products[37]._id, user: customerId, rating: 4, title: 'Feels great in hands',          comment: 'Responsive buttons, comfortable grip. Works perfectly on my PC.',         isVerifiedPurchase: false },
  { product: products[38]._id, user: customerId, rating: 5, title: 'My back thanks me every day',   comment: 'Lumbar support is perfect. After 8 hours at the desk — zero back pain!',  isVerifiedPurchase: false },
  { product: products[39]._id, user: customerId, rating: 5, title: 'Gorgeous minimalist desk',      comment: 'Oak veneer looks stunning. Sturdy and easy to assemble. Love the cable hole.', isVerifiedPurchase: false },
  { product: products[40]._id, user: customerId, rating: 5, title: 'Softest sofa I have sat on',    comment: 'Velvet feels luxurious. Deep cushions are incredibly comfortable.',        isVerifiedPurchase: false },
];

/* ─── Seed Function ────────────────────────────────────────────────────────── */
const seedDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('🔗 Connected to MongoDB');

  await Promise.all([
    User.deleteMany(), Category.deleteMany(),
    Product.deleteMany(), Order.deleteMany(), Review.deleteMany(),
  ]);
  console.log('🗑️  Cleared existing data');

  // Admin user
  const admin = await User.create({
    name: process.env.ADMIN_NAME || 'Admin',
    email: process.env.ADMIN_EMAIL || 'admin@ecomstore.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@123456',
    role: 'admin', isEmailVerified: true,
  });
  console.log(`👤 Admin: ${admin.email}`);

  // Customer user
  const customer = await User.create({
    name: 'John Customer', email: 'customer@ecomstore.com',
    password: 'Customer@123456', role: 'customer', isEmailVerified: true,
  });
  console.log(`👤 Customer: ${customer.email}`);

  // Categories
  const createdCats = await Category.insertMany(categories);
  console.log(`📂 ${createdCats.length} categories created`);

  // Build name → _id map
  const cm = createdCats.reduce((acc, c) => { acc[c.name] = c._id; return acc; }, {});

  // Products
  const products = await Product.insertMany(buildProducts(cm));
  console.log(`📦 ${products.length} products created`);

  // Reviews
  const reviewData = buildReviews(products, customer._id);
  await Review.insertMany(reviewData);
  console.log(`⭐ ${reviewData.length} reviews created`);

  console.log('\n✅ Database seeded successfully!');
  console.log('─────────────────────────────────────────');
  console.log('Admin    → admin@ecomstore.com     / Admin@123456');
  console.log('Customer → customer@ecomstore.com  / Customer@123456');
  console.log('─────────────────────────────────────────\n');
  process.exit(0);
};

/* ─── Destroy Function ─────────────────────────────────────────────────────── */
const destroyDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([
    User.deleteMany(), Category.deleteMany(),
    Product.deleteMany(), Order.deleteMany(), Review.deleteMany(),
  ]);
  console.log('💣 All data destroyed');
  process.exit(0);
};

/* ─── Entry Point ──────────────────────────────────────────────────────────── */
if (process.argv[2] === '--destroy') {
  destroyDB().catch((err) => { console.error(err); process.exit(1); });
} else {
  seedDB().catch((err) => { console.error(err); process.exit(1); });
}
