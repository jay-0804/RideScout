// src/data/rides.js

export const RIDE_TYPES = {
  BIKE: 'bike',
  AUTO: 'auto',
  MINI: 'mini',
  SEDAN: 'sedan',
  SUV: 'suv',
  PREMIUM: 'premium',
};

// Vehicle categories with display info
export const VEHICLE_CATEGORIES = [
  { value: 'all', label: 'All Vehicles', icon: '🚦' },
  { value: RIDE_TYPES.BIKE, label: 'Bike', icon: '🏍️' },
  { value: RIDE_TYPES.AUTO, label: 'Auto', icon: '🛺' },
  { value: RIDE_TYPES.MINI, label: 'Mini Cab', icon: '🚗' },
  { value: RIDE_TYPES.SEDAN, label: 'Sedan', icon: '🚙' },
  { value: RIDE_TYPES.PREMIUM, label: 'Premium', icon: '🏎️' },
];

export const BASE_RIDES = [
  // BIKES
  {
    id: 'bike-rapido',
    type: RIDE_TYPES.BIKE,
    name: 'Bike',
    provider: 'Rapido',
    basePrice: 45,
    baseETA: 4,
    comfortRating: 2.5,
    capacity: 1,
    icon: '🏍️',
    co2: 0.05,
    tags: [],
  },
  {
    id: 'bike-uber',
    type: RIDE_TYPES.BIKE,
    name: 'Moto',
    provider: 'Uber',
    basePrice: 50,
    baseETA: 5,
    comfortRating: 2.8,
    capacity: 1,
    icon: '🏍️',
    co2: 0.05,
    tags: [],
  },
  // AUTOS
  {
    id: 'auto-ola',
    type: RIDE_TYPES.AUTO,
    name: 'Auto',
    provider: 'Ola',
    basePrice: 85,
    baseETA: 6,
    comfortRating: 3.2,
    capacity: 3,
    icon: '🛺',
    co2: 0.12,
    tags: [],
  },
  {
    id: 'auto-uber',
    type: RIDE_TYPES.AUTO,
    name: 'Auto',
    provider: 'Uber',
    basePrice: 90,
    baseETA: 7,
    comfortRating: 3.0,
    capacity: 3,
    icon: '🛺',
    co2: 0.12,
    tags: [],
  },
  {
    id: 'auto-namma',
    type: RIDE_TYPES.AUTO,
    name: 'Auto',
    provider: 'Namma Yatri',
    basePrice: 78,
    baseETA: 8,
    comfortRating: 3.1,
    capacity: 3,
    icon: '🛺',
    co2: 0.12,
    tags: [],
  },
  // MINI CABS
  {
    id: 'mini-uber',
    type: RIDE_TYPES.MINI,
    name: 'Go',
    provider: 'Uber',
    basePrice: 120,
    baseETA: 5,
    comfortRating: 4.0,
    capacity: 4,
    icon: '🚗',
    co2: 0.18,
    tags: [],
  },
  {
    id: 'mini-ola',
    type: RIDE_TYPES.MINI,
    name: 'Mini',
    provider: 'Ola',
    basePrice: 115,
    baseETA: 7,
    comfortRating: 3.8,
    capacity: 4,
    icon: '🚗',
    co2: 0.18,
    tags: [],
  },
  {
    id: 'mini-rapido',
    type: RIDE_TYPES.MINI,
    name: 'Cab Economy',
    provider: 'Rapido',
    basePrice: 110,
    baseETA: 9,
    comfortRating: 3.6,
    capacity: 4,
    icon: '🚗',
    co2: 0.18,
    tags: [],
  },
  // SEDANS
  {
    id: 'sedan-uber',
    type: RIDE_TYPES.SEDAN,
    name: 'Premier',
    provider: 'Uber',
    basePrice: 180,
    baseETA: 8,
    comfortRating: 4.5,
    capacity: 4,
    icon: '🚙',
    co2: 0.2,
    tags: [],
  },
  {
    id: 'sedan-ola',
    type: RIDE_TYPES.SEDAN,
    name: 'Prime Sedan',
    provider: 'Ola',
    basePrice: 175,
    baseETA: 10,
    comfortRating: 4.3,
    capacity: 4,
    icon: '🚙',
    co2: 0.2,
    tags: [],
  },
  // PREMIUM
  {
    id: 'premium-ola',
    type: RIDE_TYPES.PREMIUM,
    name: 'Lux',
    provider: 'Ola',
    basePrice: 280,
    baseETA: 10,
    comfortRating: 5.0,
    capacity: 4,
    icon: '🏎️',
    co2: 0.22,
    tags: [],
  },
  {
    id: 'premium-uber',
    type: RIDE_TYPES.PREMIUM,
    name: 'Black',
    provider: 'Uber',
    basePrice: 295,
    baseETA: 12,
    comfortRating: 5.0,
    capacity: 4,
    icon: '🏎️',
    co2: 0.22,
    tags: [],
  },
];

// Price simulation engine
export const simulateRides = (baseRides, distanceKm = 8, isPeakHour = false) => {
  const now = new Date();
  const hour = now.getHours();
  const isPeak = isPeakHour || (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20);
  const isNight = hour >= 22 || hour <= 6;

  return baseRides.map(ride => {
    const demandFactor = 0.8 + Math.random() * 0.6;
    const peakMult = isPeak ? 1.2 + Math.random() * 0.3 : 1.0;
    const nightMult = isNight ? 1.15 : 1.0;
    const distanceMult = 1 + (distanceKm - 4) * 0.08;

    const surgeMult = parseFloat((demandFactor * peakMult * nightMult).toFixed(2));
    const price = Math.round(ride.basePrice * surgeMult * distanceMult);
    const eta = Math.round(ride.baseETA + Math.random() * 4 - 1);
    const isSurge = surgeMult > 1.3;

    return {
      ...ride,
      price,
      eta,
      surgeMult,
      isSurge,
      isPeak,
      priceHistory: [price],
      driverRating: (3.8 + Math.random() * 1.2).toFixed(1),
      driverName: getRandomDriver(),
      driverPhone: getRandomPhone(),
      vehicleNumber: getRandomVehicleNumber(),
      availableCount: Math.floor(2 + Math.random() * 8),
    };
  });
};

export const updateRidePrices = (rides) => {
  return rides.map(ride => {
    const delta = (Math.random() - 0.5) * 12;
    const newPrice = Math.max(30, Math.round(ride.price + delta));
    const surgeNoise = (Math.random() - 0.5) * 0.1;
    const newSurge = parseFloat(Math.max(0.9, ride.surgeMult + surgeNoise).toFixed(2));
    const newETA = Math.max(2, ride.eta + Math.floor((Math.random() - 0.5) * 2));

    return {
      ...ride,
      price: newPrice,
      surgeMult: newSurge,
      isSurge: newSurge > 1.3,
      eta: newETA,
      priceHistory: [...(ride.priceHistory || []).slice(-8), newPrice],
    };
  });
};

export const scoreRides = (rides) => {
  if (!rides.length) return rides;

  const minPrice = Math.min(...rides.map(r => r.price));
  const maxPrice = Math.max(...rides.map(r => r.price));
  const minETA = Math.min(...rides.map(r => r.eta));
  const maxETA = Math.max(...rides.map(r => r.eta));
  const priceRange = maxPrice - minPrice || 1;
  const etaRange = maxETA - minETA || 1;

  const scored = rides.map(ride => {
    const priceScore = 1 - (ride.price - minPrice) / priceRange;
    const etaScore = 1 - (ride.eta - minETA) / etaRange;
    const comfortScore = ride.comfortRating / 5;
    const surgeScore = ride.isSurge ? 0 : 1;
    const totalScore = priceScore * 0.4 + etaScore * 0.3 + comfortScore * 0.2 + surgeScore * 0.1;

    return { ...ride, score: totalScore, tags: [] };
  });

  const cheapest = [...scored].sort((a, b) => a.price - b.price)[0];
  const fastest = [...scored].sort((a, b) => a.eta - b.eta)[0];
  const bestValue = [...scored].sort((a, b) => b.score - a.score)[0];

  return scored.map(ride => {
    const tags = [];
    if (ride.id === cheapest.id) tags.push('cheapest');
    if (ride.id === fastest.id) tags.push('fastest');
    if (ride.id === bestValue.id) tags.push('best-value');
    return { ...ride, tags };
  });
};

const DRIVER_NAMES = [
  'Ravi Kumar', 'Suresh Nair', 'Amit Sharma', 'Priya Singh',
  'Karthik R', 'Deepak Verma', 'Anand Rao', 'Vikram Patel',
  'Mohan Das', 'Sanjay Gupta', 'Ramesh Babu', 'Lakshmi K',
];
const getRandomDriver = () => DRIVER_NAMES[Math.floor(Math.random() * DRIVER_NAMES.length)];

const getRandomPhone = () => {
  const prefixes = ['98', '97', '96', '95', '80', '90', '70', '63'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const rest = Math.floor(10000000 + Math.random() * 89999999);
  return `+91 ${prefix}${String(rest).slice(0, 8)}`;
};

const VEHICLE_PREFIXES = ['KA', 'MH', 'DL', 'TN', 'AP'];
const getRandomVehicleNumber = () => {
  const prefix = VEHICLE_PREFIXES[Math.floor(Math.random() * VEHICLE_PREFIXES.length)];
  const num1 = String(Math.floor(10 + Math.random() * 89)).padStart(2, '0');
  const letters = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const num2 = String(Math.floor(1000 + Math.random() * 8999));
  return `${prefix} ${num1} ${letters} ${num2}`;
};

export const POPULAR_ROUTES = {
  bangalore: [
    { from: 'Koramangala', to: 'MG Road', distance: 6.2 },
    { from: 'HSR Layout', to: 'Whitefield', distance: 18.4 },
    { from: 'Indiranagar', to: 'Electronic City', distance: 22.1 },
    { from: 'Jayanagar', to: 'Devanahalli Airport', distance: 38.5 },
    { from: 'Marathahalli', to: 'UB City', distance: 12.8 },
  ],
  mumbai: [
    { from: 'Bandra', to: 'Andheri', distance: 7.5 },
    { from: 'Juhu', to: 'Nariman Point', distance: 22.3 },
    { from: 'Thane', to: 'Kurla', distance: 15.1 },
    { from: 'Borivali', to: 'Churchgate', distance: 34.8 },
    { from: 'Powai', to: 'Lower Parel', distance: 18.6 },
  ],
  delhi: [
    { from: 'Connaught Place', to: 'Saket', distance: 13.4 },
    { from: 'Gurugram', to: 'IGI Airport', distance: 12.0 },
    { from: 'Noida Sector 18', to: 'Connaught Place', distance: 20.5 },
    { from: 'Rohini', to: 'Lajpat Nagar', distance: 24.2 },
    { from: 'Dwarka', to: 'Hauz Khas', distance: 17.8 },
  ],
  hyderabad: [
    { from: 'Hitech City', to: 'Banjara Hills', distance: 8.3 },
    { from: 'Gachibowli', to: 'Secunderabad', distance: 19.7 },
    { from: 'Kondapur', to: 'Shamshabad Airport', distance: 32.1 },
    { from: 'Madhapur', to: 'Charminar', distance: 21.4 },
    { from: 'Miyapur', to: 'Hitech City', distance: 9.6 },
  ],
  chennai: [
    { from: 'T Nagar', to: 'Anna Nagar', distance: 9.1 },
    { from: 'Adyar', to: 'Central Station', distance: 14.3 },
    { from: 'OMR', to: 'Airport', distance: 22.8 },
    { from: 'Velachery', to: 'Nungambakkam', distance: 11.5 },
    { from: 'Tambaram', to: 'T Nagar', distance: 18.2 },
  ],
  pune: [
    { from: 'Koregaon Park', to: 'Hinjewadi', distance: 18.5 },
    { from: 'Baner', to: 'Pune Station', distance: 12.3 },
    { from: 'Kothrud', to: 'Viman Nagar', distance: 14.7 },
    { from: 'Magarpatta', to: 'Shivajinagar', distance: 10.2 },
    { from: 'Kharadi', to: 'Pune Airport', distance: 8.9 },
  ],
  kolkata: [
    { from: 'Salt Lake', to: 'Park Street', distance: 11.4 },
    { from: 'New Town', to: 'Howrah', distance: 24.6 },
    { from: 'Gariahat', to: 'Dum Dum Airport', distance: 18.3 },
    { from: 'Jadavpur', to: 'Esplanade', distance: 12.8 },
    { from: 'Ballygunge', to: 'Sealdah', distance: 6.5 },
  ],
};

// City-scoped address suggestions
export const CITY_SUGGESTIONS = {
  bangalore: {
    label: 'Bangalore',
    places: [
      'Koramangala', 'Indiranagar', 'HSR Layout', 'BTM Layout', 'Whitefield',
      'Electronic City', 'MG Road', 'Marathahalli', 'Jayanagar', 'Hebbal',
      'Yelahanka', 'JP Nagar', 'Banashankari', 'Malleshwaram', 'Rajajinagar',
      'Vijayanagar', 'Basavanagudi', 'Frazer Town', 'Shivajinagar', 'Cunningham Road',
      'Sadashivanagar', 'Benson Town', 'RT Nagar', 'Ulsoor', 'Richmond Town',
      'Brigade Road', 'UB City', 'Orion Mall', 'Bellandur', 'Sarjapur Road',
      'Kengeri', 'Mysore Road', 'Tumkur Road', 'Old Airport Road', 'New BEL Road',
      'Hennur', 'Nagavara', 'Thanisandra', 'Nagarbhavi', 'Devanahalli Airport',
    ],
  },
  mumbai: {
    label: 'Mumbai',
    places: [
      'Bandra', 'Andheri', 'Powai', 'Kurla', 'Dadar',
      'Worli', 'Lower Parel', 'Nariman Point', 'Churchgate', 'CST',
      'Juhu', 'Versova', 'Malad', 'Kandivali', 'Borivali',
      'Thane', 'Mulund', 'Ghatkopar', 'Chembur', 'Sion',
      'Colaba', 'Fort', 'Matunga', 'Mahim', 'Santacruz',
      'Khar', 'Goregaon', 'Jogeshwari', 'Vikhroli', 'Chembur',
    ],
  },
  delhi: {
    label: 'Delhi / NCR',
    places: [
      'Connaught Place', 'Saket', 'Dwarka', 'Rohini', 'Janakpuri',
      'Lajpat Nagar', 'Greater Kailash', 'Vasant Kunj', 'Karol Bagh', 'Paharganj',
      'Gurugram', 'Noida Sector 18', 'Faridabad', 'Ghaziabad', 'IFFCO Chowk',
      'Hauz Khas', 'Green Park', 'South Extension', 'Nehru Place', 'IGI Airport',
    ],
  },
  hyderabad: {
    label: 'Hyderabad',
    places: [
      'Hitech City', 'Gachibowli', 'Madhapur', 'Banjara Hills', 'Jubilee Hills',
      'Secunderabad', 'Begumpet', 'Ameerpet', 'SR Nagar', 'Kukatpally',
      'Miyapur', 'Kondapur', 'Nallagandla', 'Manikonda', 'Shamshabad Airport',
      'Charminar', 'Dilsukhnagar', 'LB Nagar', 'Uppal', 'ECIL',
    ],
  },
  chennai: {
    label: 'Chennai',
    places: [
      'T Nagar', 'Anna Nagar', 'Adyar', 'Velachery', 'OMR',
      'Porur', 'Tambaram', 'Chromepet', 'Guindy', 'Nungambakkam',
      'Egmore', 'Sowcarpet', 'Royapettah', 'Mylapore', 'Besant Nagar',
      'Marina Beach', 'Central Station', 'Airport', 'Siruseri', 'Sholinganallur',
    ],
  },
  pune: {
    label: 'Pune',
    places: [
      'Koregaon Park', 'Kalyani Nagar', 'Viman Nagar', 'Baner', 'Aundh',
      'Wakad', 'Hinjewadi', 'Kothrud', 'Deccan Gymkhana', 'Shivajinagar',
      'Kharadi', 'Magarpatta', 'Hadapsar', 'Swargate', 'Pune Station',
      'FC Road', 'JM Road', 'Camp', 'Katraj', 'Kondhwa',
      'Pimpri', 'Chinchwad', 'Nigdi', 'Bhosari', 'Pune Airport',
    ],
  },
  kolkata: {
    label: 'Kolkata',
    places: [
      'Park Street', 'Salt Lake', 'New Town', 'Rajarhat', 'Howrah',
      'Esplanade', 'Dalhousie', 'BBD Bag', 'Shyambazar', 'Dumdum',
      'Gariahat', 'Ballygunge', 'Jadavpur', 'Tollygunge', 'Behala',
      'Barasat', 'Garia', 'Dum Dum Airport', 'Ultadanga', 'Sealdah',
      'College Street', 'Kalighat', 'Alipore', 'Bhawanipore', 'Kasba',
    ],
  },
};

export const INSIGHT_MESSAGES = [
  { type: 'warning', text: 'Prices likely to increase in 3 min', icon: '📈' },
  { type: 'info', text: 'High demand detected in your area', icon: '🔥' },
  { type: 'success', text: 'Book now — prices dropping soon', icon: '💡' },
  { type: 'tip', text: 'Wait 2 min to save up to ₹25', icon: '⏱️' },
  { type: 'warning', text: 'Peak hour surcharge active', icon: '⚡' },
  { type: 'success', text: 'Low traffic — great time to book!', icon: '✅' },
  { type: 'info', text: '4 drivers heading your way', icon: '🚗' },
  { type: 'tip', text: 'Rain nearby — demand may spike', icon: '🌧️' },
];

// Estimate distance between two places (rough lookup for demo)
const DISTANCE_MATRIX = {
  'Koramangala-MG Road': 6.2,
  'HSR Layout-Whitefield': 18.4,
  'Indiranagar-Electronic City': 22.1,
  'Jayanagar-Airport': 38.5,
  'Marathahalli-UB City': 12.8,
  'BTM Layout-Hebbal': 15.3,
};

export const estimateDistance = (from, to) => {
  const key1 = `${from}-${to}`;
  const key2 = `${to}-${from}`;
  if (DISTANCE_MATRIX[key1]) return DISTANCE_MATRIX[key1];
  if (DISTANCE_MATRIX[key2]) return DISTANCE_MATRIX[key2];
  // Random plausible distance between 3–25 km for unknown pairs
  const hash = [...(from + to)].reduce((a, c) => a + c.charCodeAt(0), 0);
  return parseFloat((3 + (hash % 220) / 10).toFixed(1));
};
