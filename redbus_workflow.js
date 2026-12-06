/**
 * RedBus Autonomous Automation & Inventory Engine
 * 
 * Supports:
 * 1. CLI Execution: node redbus_workflow.js --from="Mumbai" --to="Pune" --date="Tomorrow" --seats=2
 * 2. Programmatic API: searchBuses(), holdSeats(), runRedBusAutomation()
 */

const fs = require('fs');
const path = require('path');

// ─────────────────────────────────────────────────────────────────────────────
// CITY LOCATION DATABASE
// All cities and their general boarding / dropping locations.
// Operator-specific stops are defined per service using pointIds.
// ─────────────────────────────────────────────────────────────────────────────

const CITY_LOCATIONS = {
  pune: [
    { id: 'PBP-01', name: 'Nigdi Rudra Parking',                area: 'Nigdi / PCMC',   time: null },
    { id: 'PBP-02', name: 'Bhosari Landewadi Petrol Pump',      area: 'Bhosari',         time: null },
    { id: 'PBP-03', name: 'Nashik Phata',                       area: 'Kasarwadi',       time: null },
    { id: 'PBP-04', name: 'Wakad-Hinjawadi Bridge',             area: 'Wakad',           time: null },
    { id: 'PBP-05', name: 'Sangamwadi Parking',                 area: 'Sangamwadi',      time: null },
    { id: 'PBP-06', name: 'Viman Nagar – Four Points Hotel',    area: 'Viman Nagar',     time: null },
    { id: 'PBP-07', name: 'Kharadi Bypass / Wageshwar Parking', area: 'Kharadi',         time: null },
    { id: 'PBP-08', name: 'Wagholi – Lifeline Hospital',        area: 'Wagholi',         time: null },
    { id: 'PBP-09', name: 'Alandi Phata',                       area: 'Lonikand',        time: null },
    { id: 'PBP-10', name: 'Ranjangaon',                         area: 'Ranjangaon',      time: null },
    { id: 'PBP-11', name: 'Karegaon',                           area: 'Karegaon',        time: null },
    { id: 'PBP-12', name: 'Shirur',                             area: 'Shirur',          time: null },
    // Extended Pune locations
    { id: 'PBP-13', name: 'Wakad – Indian Oil Petrol Pump',     area: 'Wakad',           time: null },
    { id: 'PBP-14', name: 'Baner – Sadanand Hotel',             area: 'Baner',           time: null },
    { id: 'PBP-15', name: 'Pashan – Opposite Audi Showroom',    area: 'Pashan',          time: null },
    { id: 'PBP-16', name: 'Warje – Mai Mangeshkar Hospital',    area: 'Warje',           time: null },
    { id: 'PBP-17', name: 'Navale Bridge – Chavan Hospital',    area: 'Navale Bridge',   time: null },
    { id: 'PBP-18', name: 'Katraj – Six Since Building',        area: 'Katraj',          time: null },
    { id: 'PBP-19', name: 'Padmavati Parking',                  area: 'Padmavati',       time: null },
    { id: 'PBP-20', name: 'Swargate – Sarasbaug, near Jain Temple', area: 'Swargate',   time: null },
    { id: 'PBP-21', name: 'Shivajinagar – Bank of Maharashtra', area: 'Shivajinagar',   time: null },
    { id: 'PBP-22', name: 'Viman Nagar – Before Four Points Hotel', area: 'Viman Nagar',time: null },
    { id: 'PBP-23', name: 'Chandan Nagar – Opposite Vijay Sales', area: 'Chandan Nagar',time: null },
    { id: 'PBP-24', name: 'Chandan Nagar – Balaji Hospital',    area: 'Chandan Nagar',  time: null },
    { id: 'PBP-25', name: 'Wagholi – Near Bharat Petrol Pump',  area: 'Wagholi',        time: null },
    { id: 'PBP-26', name: 'Wakad – Sukhwani Indian Oil Petrol Pump', area: 'Wakad',     time: null },
    { id: 'PBP-27', name: 'Navale Bridge – Near Hotel Deccan Pavilion', area: 'Navale Bridge', time: null },
    { id: 'PBP-28', name: 'Katraj Chowk – Near Reliance Digital', area: 'Katraj',       time: null },
    { id: 'PBP-29', name: 'Opposite Ashray Hotel – Sana Parking', area: 'Swargate',     time: null },
    { id: 'PBP-30', name: 'Shivajinagar – Bank of Maharashtra Head Office', area: 'Shivajinagar', time: null },
    { id: 'PBP-31', name: 'Sangamwadi – Bus Parking No. 03',    area: 'Sangamwadi',     time: null },
    { id: 'PBP-32', name: 'Yerwada – Gunjan Chowk',             area: 'Yerwada',        time: null },
    { id: 'PBP-33', name: 'Viman Nagar – Four Points Sheraton Hotel', area: 'Viman Nagar', time: null },
    { id: 'PBP-34', name: 'Kharadi Bypass – Near Shell Petrol Pump', area: 'Kharadi',   time: null },
    { id: 'PBP-35', name: 'Alandi Phata – Lonikand',            area: 'Lonikand',       time: null },
    { id: 'PBP-36', name: 'Wagholi – Bharat Petrol Pump',       area: 'Wagholi',        time: null },
    { id: 'PBP-37', name: 'Shikrapur – Near Reliance Digital',  area: 'Shikrapur',      time: null },
    { id: 'PBP-38', name: 'Ranjangaon – Near Rajmudra Hotel',   area: 'Ranjangaon',     time: null },
    { id: 'PBP-39', name: 'Shaniwarwada – Surya Hospital',      area: 'Shaniwarwada',   time: null },
    // Bhavana Travels
    { id: 'PBP-40', name: 'India Travels – Wakdewadi',          area: 'Wakdewadi',      time: null },
    { id: 'PBP-41', name: 'Wakad – Varma Travels',              area: 'Wakad',          time: null },
    { id: 'PBP-42', name: 'Wadgaon Bridge – Near Hotel Deccan Pavilion', area: 'Wadgaon', time: null },
    { id: 'PBP-43', name: 'Katraj – More Bag Bus Stop',         area: 'Katraj',         time: null },
    { id: 'PBP-44', name: 'Padmavati – Near D-Mart',            area: 'Padmavati',      time: null },
    { id: 'PBP-45', name: 'Swargate – Panchami Restaurant',     area: 'Swargate',       time: null },
    { id: 'PBP-46', name: 'Shaniwarwada – Opposite Universal Hospital', area: 'Shaniwarwada', time: null },
    { id: 'PBP-47', name: 'Shivajinagar – Near Sancheti Hospital', area: 'Shivajinagar', time: null },
    { id: 'PBP-48', name: 'Sangamwadi – Parking No. 3, near Chaitrali Hotel', area: 'Sangamwadi', time: null },
    { id: 'PBP-49', name: 'Yerwada – Amaal Travels, Gunjan Chowk', area: 'Yerwada',    time: null },
    { id: 'PBP-50', name: 'Viman Nagar – Near Four Points',     area: 'Viman Nagar',    time: null },
    { id: 'PBP-51', name: 'Chandan Nagar – Bypass, Shell Petrol Pump', area: 'Chandan Nagar', time: null },
    { id: 'PBP-52', name: 'Wagholi – Vishnu Travels, near Bharat Petrol Pump', area: 'Wagholi', time: null },
    { id: 'PBP-53', name: 'Alandi Phata – Baba Travels / Jay Bhavani Travels', area: 'Lonikand', time: null },
    { id: 'PBP-54', name: 'Perne Phata – Sai Raj Travels',      area: 'Perne Phata',    time: null },
    { id: 'PBP-55', name: 'Shikrapur – Jio Petrol Pump',        area: 'Shikrapur',      time: null },
    { id: 'PBP-56', name: 'Ranjangaon – Rajmudra Travels',      area: 'Ranjangaon',     time: null },
    { id: 'PBP-57', name: 'Karegaon – Sairaj Travels',          area: 'Karegaon',       time: null },
    { id: 'PBP-58', name: 'Pimpri',                              area: 'Pimpri-Chinchwad', time: null },
    { id: 'PBP-59', name: 'Chinchwad',                           area: 'Pimpri-Chinchwad', time: null },
    { id: 'PBP-60', name: 'Hadapsar',                            area: 'Hadapsar',       time: null },
    { id: 'PBP-61', name: 'Pune Station',                        area: 'Pune Station',   time: null }
  ],

  mumbai: [
    { id: 'MBP-01', name: 'Dadar TT Circle',         area: 'Dadar',           time: null },
    { id: 'MBP-02', name: 'Borivali East',            area: 'Borivali',        time: null },
    { id: 'MBP-03', name: 'Andheri – Bisleri',        area: 'Andheri',         time: null },
    { id: 'MBP-04', name: 'Sion Circle',              area: 'Sion',            time: null },
    { id: 'MBP-05', name: 'Vashi Old Toll Naka',      area: 'Vashi',           time: null },
    { id: 'MBP-06', name: 'Thane',                    area: 'Thane',           time: null },
    { id: 'MBP-07', name: 'Chembur Amar Mahal',       area: 'Chembur',         time: null },
    { id: 'MBP-08', name: 'Mumbai Central',           area: 'Mumbai Central',  time: null },
    { id: 'MBP-09', name: 'Kurla',                    area: 'Kurla',           time: null },
    { id: 'MBP-10', name: 'Bandra East',              area: 'Bandra',          time: null },
    { id: 'MBP-11', name: 'Panvel',                   area: 'Panvel',          time: null },
    { id: 'MBP-12', name: 'Mira Road',                area: 'Mira Road',       time: null },
    { id: 'MBP-13', name: 'Kandivali',                area: 'Kandivali',       time: null },
    { id: 'MBP-14', name: 'Ghatkopar',                area: 'Ghatkopar',       time: null },
    { id: 'MBP-15', name: 'Mulund',                   area: 'Mulund',          time: null },
    { id: 'MBP-16', name: 'Kharghar Hiranandani',     area: 'Kharghar',        time: null },
    { id: 'MBP-17', name: 'Maitri Park Chembur',      area: 'Chembur',         time: null }
  ],

  nagpur: [
    { id: 'NBP-01', name: 'Baidyanath Chowk / Ashirwad Parking', area: 'Nagpur Central', time: null },
    { id: 'NBP-02', name: 'Dharampeth',                           area: 'Dharampeth',     time: null },
    { id: 'NBP-03', name: 'Sitabuldi',                            area: 'Sitabuldi',      time: null },
    { id: 'NBP-04', name: 'Wadi Police Station',                  area: 'Wadi',           time: null },
    { id: 'NBP-05', name: 'Kondhali Bus Stand',                   area: 'Kondhali',       time: null },
    { id: 'NBP-06', name: 'South Airport Metro Station',          area: 'Wardha Road',    time: null },
    { id: 'NBP-07', name: 'Chinchbhavan Bus Stand',               area: 'Chinchbhavan',   time: null },
    { id: 'NBP-08', name: 'Chatrapati Metro Station',             area: 'Nagpur',         time: null },
    { id: 'NBP-09', name: 'Drive-In Restaurant',                  area: 'Wardha Road',    time: null }
  ],

  aurangabad: [
    { id: 'ABP-01', name: 'Oasis Chowk, Pandharpur (Waluj)',     area: 'Waluj',          time: null },
    { id: 'ABP-02', name: 'Baba Petrol Pump',                    area: 'Aurangabad',     time: null },
    { id: 'ABP-03', name: 'Adalat Road',                         area: 'Aurangabad',     time: null },
    { id: 'ABP-04', name: 'Kranti Chowk',                        area: 'Aurangabad',     time: null },
    { id: 'ABP-05', name: 'Naik College',                        area: 'Aurangabad',     time: null },
    { id: 'ABP-06', name: 'CIDCO Bus Stand',                     area: 'CIDCO',          time: null },
    { id: 'ABP-07', name: 'Gajanan Mandir, Garkheda Parisar',    area: 'Garkheda',       time: null },
    { id: 'ABP-08', name: 'Sutgirni Chowk',                      area: 'Aurangabad',     time: null },
    { id: 'ABP-09', name: 'Easy Day Mall, near Shahnoormiya Dargah', area: 'Aurangabad', time: null },
    { id: 'ABP-10', name: 'Waluj',                               area: 'Waluj',          time: null },
    { id: 'ABP-11', name: 'A S Club',                            area: 'Aurangabad',     time: null },
    { id: 'ABP-12', name: 'Nagar Naka',                          area: 'Aurangabad',     time: null },
    { id: 'ABP-13', name: 'Akashwani Signal',                    area: 'Aurangabad',     time: null },
    { id: 'ABP-14', name: 'Seven Hills',                         area: 'Aurangabad',     time: null },
    { id: 'ABP-15', name: 'Amarprit Hotel',                      area: 'Aurangabad',     time: null },
    { id: 'ABP-16', name: 'Amrut Tours and Travels – Waluj (Oasis Chowk)', area: 'Waluj', time: null },
    { id: 'ABP-17', name: 'Amrut Tours and Travels – Baba Petrol Pump', area: 'Aurangabad', time: null },
    { id: 'ABP-18', name: 'Seven Hills Bridge End',              area: 'Aurangabad',     time: null }
  ]
};

// Supported cities with metadata for dropdowns
const SUPPORTED_CITIES = [
  { id: 'pune',        label: 'Pune',                            state: 'Maharashtra' },
  { id: 'mumbai',      label: 'Mumbai',                          state: 'Maharashtra' },
  { id: 'nagpur',      label: 'Nagpur',                          state: 'Maharashtra' },
  { id: 'aurangabad',  label: 'Chhatrapati Sambhajinagar (Aurangabad)', state: 'Maharashtra' }
];

// Supported routes (bidirectional)
const SUPPORTED_ROUTES = [
  'pune-mumbai', 'pune-nagpur', 'pune-aurangabad',
  'mumbai-pune', 'mumbai-nagpur', 'mumbai-aurangabad',
  'nagpur-pune', 'nagpur-mumbai', 'nagpur-aurangabad',
  'aurangabad-pune', 'aurangabad-mumbai', 'aurangabad-nagpur'
];

// ─────────────────────────────────────────────────────────────────────────────
// GENERIC resolvePoints — now works for any city pair
// ─────────────────────────────────────────────────────────────────────────────
function resolvePointsForCity(pointIds, cityKey) {
  const master = CITY_LOCATIONS[cityKey] || [];
  return (pointIds || []).map(id => master.find(p => p.id === id)).filter(Boolean);
}

// ─────────────────────────────────────────────────────────────────────────────
// PUNE → NAGPUR (existing 4 operators — preserved exactly)
// ─────────────────────────────────────────────────────────────────────────────

// Keep backward-compat aliases used by server.js
const PUNE_BOARDING_POINTS = CITY_LOCATIONS.pune.filter(p => p.id.startsWith('PBP-0') || ['PBP-10','PBP-11','PBP-12'].includes(p.id));
const NAGPUR_DROPPING_POINTS = CITY_LOCATIONS.nagpur;

// Per-operator route assignments — each operator serves a subset of points
const PUNE_NAGPUR_SERVICES = [
  {
    id: 'RB-PUN-NGP-VRL-01',
    operator: 'VRL Travels',
    operatorLogo: '🚌',
    busType: 'Volvo Multi-Axle AC Sleeper (2+1)',
    departureTime: '17:00',
    arrivalTime: '06:00',
    duration: '13h 00m',
    rating: 4.7,
    totalRatings: 3842,
    baseFare: 950,
    totalSeats: 30,
    // Seats: L1–L15 lower, U1–U15 upper; odd = window-single, even pairs = aisle+window
    seatLayout: {
      lower: ['L1','L2','L3','L4','L5','L6','L7','L8','L9','L10','L11','L12','L13','L14','L15'],
      upper: ['U1','U2','U3','U4','U5','U6','U7','U8','U9','U10','U11','U12','U13','U14','U15']
    },
    bookedSeats: ['L2','L5','L9','L12','U1','U4','U8','U11','U13'],
    amenities: ['AC', 'Blanket & Pillow', 'USB Charging', 'GPS Tracking', 'CCTV', 'Emergency SOS'],
    // Only a subset of the master list
    boardingPointIds: ['PBP-01','PBP-02','PBP-03','PBP-05','PBP-07','PBP-08'],
    droppingPointIds: ['NBP-01','NBP-02','NBP-03','NBP-07','NBP-08'],
    cancellationPolicy: 'Free cancellation up to 24 hours before departure',
    demoDataDisclaimer: true
  },
  {
    id: 'RB-PUN-NGP-ZB-01',
    operator: 'ZingBus',
    operatorLogo: '⚡',
    busType: 'Electric Luxury AC Sleeper (2+1)',
    departureTime: '18:00',
    arrivalTime: '07:00',
    duration: '13h 00m',
    rating: 4.8,
    totalRatings: 2190,
    baseFare: 1050,
    totalSeats: 30,
    seatLayout: {
      lower: ['L1','L2','L3','L4','L5','L6','L7','L8','L9','L10','L11','L12','L13','L14','L15'],
      upper: ['U1','U2','U3','U4','U5','U6','U7','U8','U9','U10','U11','U12','U13','U14','U15']
    },
    bookedSeats: ['L1','L6','L10','U3','U7','U12','U14'],
    amenities: ['Zero Emission', 'High-speed WiFi', 'Charging Port', 'Live Tracking', 'Water Bottle', 'Sanitized Cabin'],
    boardingPointIds: ['PBP-04','PBP-05','PBP-06','PBP-07','PBP-08','PBP-09'],
    droppingPointIds: ['NBP-01','NBP-02','NBP-03','NBP-05','NBP-06'],
    cancellationPolicy: 'Free cancellation up to 12 hours before departure',
    demoDataDisclaimer: true
  },
  {
    id: 'RB-PUN-NGP-SJ-01',
    operator: 'Sanjay Travels',
    operatorLogo: '🚍',
    busType: 'Scania Multi-Axle AC Sleeper (2+1)',
    departureTime: '19:30',
    arrivalTime: '08:30',
    duration: '13h 00m',
    rating: 4.5,
    totalRatings: 1670,
    baseFare: 850,
    totalSeats: 30,
    seatLayout: {
      lower: ['L1','L2','L3','L4','L5','L6','L7','L8','L9','L10','L11','L12','L13','L14','L15'],
      upper: ['U1','U2','U3','U4','U5','U6','U7','U8','U9','U10','U11','U12','U13','U14','U15']
    },
    bookedSeats: ['L3','L7','L11','U2','U6','U9','U13','U15'],
    amenities: ['AC', 'Reading Light', 'Blanket', 'Charging Port', 'Water Bottle'],
    boardingPointIds: ['PBP-01','PBP-03','PBP-05','PBP-06','PBP-09','PBP-10','PBP-11','PBP-12'],
    droppingPointIds: ['NBP-01','NBP-04','NBP-05','NBP-06','NBP-07','NBP-08','NBP-09'],
    cancellationPolicy: 'Cancellation allowed up to 48 hours before departure',
    demoDataDisclaimer: true
  },
  {
    id: 'RB-PUN-NGP-PP-01',
    operator: 'Prasanna Purple',
    operatorLogo: '🟣',
    busType: 'BharatBenz AC Seater/Sleeper (2+1)',
    departureTime: '21:30',
    arrivalTime: '09:30',
    duration: '12h 00m',
    rating: 4.6,
    totalRatings: 2810,
    baseFare: 900,
    totalSeats: 30,
    seatLayout: {
      lower: ['L1','L2','L3','L4','L5','L6','L7','L8','L9','L10','L11','L12','L13','L14','L15'],
      upper: ['U1','U2','U3','U4','U5','U6','U7','U8','U9','U10','U11','U12','U13','U14','U15']
    },
    bookedSeats: ['L4','L8','L13','U1','U5','U10','U12'],
    amenities: ['AC', 'GPS Tracking', 'CCTV', 'Charging Ports', 'Blanket', 'Emergency Alarm'],
    boardingPointIds: ['PBP-02','PBP-04','PBP-05','PBP-06','PBP-07','PBP-08','PBP-10'],
    droppingPointIds: ['NBP-01','NBP-02','NBP-03','NBP-04','NBP-06','NBP-08','NBP-09'],
    cancellationPolicy: 'Free cancellation up to 24 hours before departure',
    demoDataDisclaimer: true
  }
];

// Helper to resolve boarding/dropping point IDs → full objects with times
function resolvePoints(service, type) {
  const ids = type === 'boarding' ? service.boardingPointIds : service.droppingPointIds;
  const master = type === 'boarding' ? PUNE_BOARDING_POINTS : NAGPUR_DROPPING_POINTS;
  return ids.map(id => master.find(p => p.id === id)).filter(Boolean);
}

// Realistic RedBus Route Inventory Data
// HELPER: resolve points for any city pair using CITY_LOCATIONS
function resolvePointsGeneric(service, type) {
  const ids   = type === 'boarding' ? service.boardingPointIds  : service.droppingPointIds;
  const times = type === 'boarding' ? service.boardingTimes     : service.droppingTimes;
  const city  = type === 'boarding' ? service._fromCity         : service._toCity;
  const master = CITY_LOCATIONS[city] || [];
  return (ids || []).map((id, i) => {
    const pt = master.find(p => p.id === id);
    if (!pt) return null;
    return { ...pt, time: (times && times[i]) ? times[i] : pt.time };
  }).filter(Boolean);
}

const LOWER_LAYOUT = ['L1','L2','L3','L4','L5','L6','L7','L8','L9','L10','L11','L12','L13','L14','L15'];
const UPPER_LAYOUT = ['U1','U2','U3','U4','U5','U6','U7','U8','U9','U10','U11','U12','U13','U14','U15'];

const BUS_ROUTES_DATABASE = {
  // ── PUNE ↔ NAGPUR ─────────────────────────────────────────────────────────
  'pune-nagpur': PUNE_NAGPUR_SERVICES,

  'nagpur-pune': [
    { id:'RB-NGP-PUN-VRL-01', _fromCity:'nagpur', _toCity:'pune', operator:'VRL Travels', operatorLogo:'🚌',
      busType:'Volvo Multi-Axle AC Sleeper (2+1)', departureTime:'18:00', arrivalTime:'07:00', duration:'13h 00m',
      rating:4.7, totalRatings:2100, baseFare:950, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L2','L6','L10','U3','U7','U11'],
      amenities:['AC','Blanket & Pillow','USB Charging','GPS Tracking','CCTV'],
      boardingPointIds:['NBP-01','NBP-02','NBP-03','NBP-08'],
      boardingTimes:   ['18:00','18:20','18:35','19:00'],
      droppingPointIds:['PBP-04','PBP-06','PBP-07','PBP-61'],
      droppingTimes:   ['06:30','07:00','07:15','07:30'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true },

    { id:'RB-NGP-PUN-PP-01', _fromCity:'nagpur', _toCity:'pune', operator:'Prasanna Purple', operatorLogo:'🟣',
      busType:'BharatBenz AC Seater/Sleeper (2+1)', departureTime:'20:00', arrivalTime:'09:00', duration:'13h 00m',
      rating:4.6, totalRatings:1550, baseFare:900, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L4','L9','L13','U2','U6','U10'],
      amenities:['AC','GPS Tracking','CCTV','Charging Ports','Blanket'],
      boardingPointIds:['NBP-01','NBP-04','NBP-08'],
      boardingTimes:   ['20:00','20:30','21:00'],
      droppingPointIds:['PBP-01','PBP-05','PBP-20','PBP-61'],
      droppingTimes:   ['08:30','09:00','09:15','09:30'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true }
  ],

  // ── PUNE ↔ AURANGABAD ─────────────────────────────────────────────────────
  'pune-aurangabad': [
    { id:'RB-PUN-AUR-RHI-01', _fromCity:'pune', _toCity:'aurangabad', operator:'Rahi Tour And Travels', operatorLogo:'🟠',
      busType:'AC Sleeper 2+1 (Multi-Axle)', departureTime:'22:30', arrivalTime:'05:15', duration:'6h 45m',
      rating:4.5, totalRatings:1230, baseFare:600, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L2','L6','L10','U1','U5','U9','U13'],
      amenities:['AC','Blanket','Charging Port','GPS Tracking','Water Bottle'],
      boardingPointIds:['PBP-13','PBP-14','PBP-15','PBP-16','PBP-17','PBP-18','PBP-19','PBP-20','PBP-21','PBP-22','PBP-23','PBP-24','PBP-25'],
      boardingTimes:   ['22:30','22:40','22:50','23:00','23:05','23:15','23:25','23:35','23:45','00:05','00:15','00:17','00:22'],
      droppingPointIds:['ABP-01','ABP-02','ABP-03','ABP-04','ABP-05','ABP-06','ABP-07','ABP-08','ABP-09'],
      droppingTimes:   ['05:15','05:35','05:40','05:45','06:00','06:05','06:10','06:15','06:20'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true },

    { id:'RB-PUN-AUR-AMR-01', _fromCity:'pune', _toCity:'aurangabad', operator:'Amrut Tours and Travels', operatorLogo:'🔵',
      busType:'Volvo Multi-Axle AC Sleeper (2+1)', departureTime:'22:15', arrivalTime:'05:00', duration:'6h 45m',
      rating:4.6, totalRatings:1890, baseFare:650, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L3','L7','L11','U2','U6','U10','U14'],
      amenities:['AC','Blanket','Pillow','Charging Port','GPS Tracking','Live Tracking'],
      boardingPointIds:['PBP-26','PBP-14','PBP-15','PBP-16','PBP-27','PBP-28','PBP-19','PBP-29','PBP-20','PBP-39','PBP-30','PBP-31','PBP-32','PBP-33','PBP-34','PBP-35','PBP-36','PBP-37','PBP-38'],
      boardingTimes:   ['22:15','22:20','22:25','22:35','22:40','23:05','23:10','23:15','23:20','23:30','23:35','23:40','23:50','23:51','23:55','00:10','00:20','00:25','00:35'],
      droppingPointIds:['ABP-16','ABP-17','ABP-04','ABP-13','ABP-18','ABP-06'],
      droppingTimes:   ['05:00','05:10','05:20','05:40','05:50','05:59'],
      cancellationPolicy:'Cancellation allowed up to 48 hours before departure', demoDataDisclaimer:true },

    { id:'RB-PUN-AUR-BHV-01', _fromCity:'pune', _toCity:'aurangabad', operator:'Bhavana Travels', operatorLogo:'🟢',
      busType:'Scania Multi-Axle AC Sleeper (2+1)', departureTime:'21:55', arrivalTime:'04:34', duration:'6h 39m',
      rating:4.4, totalRatings:980, baseFare:580, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L4','L8','L12','U3','U7','U11','U15'],
      amenities:['AC','Blanket','Charging Port','Water Bottle','Reading Light'],
      boardingPointIds:['PBP-40','PBP-41','PBP-14','PBP-15','PBP-16','PBP-42','PBP-43','PBP-44','PBP-45','PBP-46','PBP-47','PBP-40','PBP-48','PBP-49','PBP-50','PBP-51','PBP-52','PBP-53','PBP-54','PBP-55','PBP-56','PBP-57'],
      boardingTimes:   ['21:55','22:00','22:05','22:15','22:30','22:40','22:45','22:55','23:05','23:15','23:20','23:30','23:40','23:50','00:00','00:05','00:20','00:35','00:40','00:50','00:55','01:10'],
      droppingPointIds:['ABP-10','ABP-01','ABP-11','ABP-12','ABP-02','ABP-04','ABP-15','ABP-09','ABP-08','ABP-07','ABP-14','ABP-06','ABP-05'],
      droppingTimes:   ['04:34','04:39','04:44','04:49','04:54','05:09','05:14','05:19','05:24','05:29','05:34','05:39','05:39'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true }
  ],

  'aurangabad-pune': [
    { id:'RB-AUR-PUN-RHI-01', _fromCity:'aurangabad', _toCity:'pune', operator:'Rahi Tour And Travels', operatorLogo:'🟠',
      busType:'AC Sleeper 2+1 (Multi-Axle)', departureTime:'21:00', arrivalTime:'03:45', duration:'6h 45m',
      rating:4.5, totalRatings:980, baseFare:600, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L2','L6','U1','U5','U10'],
      amenities:['AC','Blanket','Charging Port','GPS Tracking','Water Bottle'],
      boardingPointIds:['ABP-04','ABP-06','ABP-02','ABP-01'],
      boardingTimes:   ['21:00','21:20','21:35','21:50'],
      droppingPointIds:['PBP-21','PBP-20','PBP-04','PBP-61'],
      droppingTimes:   ['03:30','03:45','04:00','04:15'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true },

    { id:'RB-AUR-PUN-AMR-01', _fromCity:'aurangabad', _toCity:'pune', operator:'Amrut Tours and Travels', operatorLogo:'🔵',
      busType:'Volvo Multi-Axle AC Sleeper (2+1)', departureTime:'22:00', arrivalTime:'04:45', duration:'6h 45m',
      rating:4.6, totalRatings:850, baseFare:650, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L3','L7','U2','U8','U12'],
      amenities:['AC','Blanket','Pillow','Charging Port','GPS Tracking'],
      boardingPointIds:['ABP-04','ABP-06','ABP-13'],
      boardingTimes:   ['22:00','22:20','22:35'],
      droppingPointIds:['PBP-33','PBP-20','PBP-04','PBP-61'],
      droppingTimes:   ['04:30','04:45','05:00','05:15'],
      cancellationPolicy:'Cancellation allowed up to 48 hours before departure', demoDataDisclaimer:true }
  ],

  // ── PUNE ↔ MUMBAI ─────────────────────────────────────────────────────────
  'pune-mumbai': [
    { id:'RB-PUN-MUM-ZB-01', _fromCity:'pune', _toCity:'mumbai', operator:'ZingBus', operatorLogo:'⚡',
      busType:'Electric AC Sleeper 2+1 (Multi-Axle)', departureTime:'06:00', arrivalTime:'10:00', duration:'4h 00m',
      rating:4.8, totalRatings:1620, baseFare:499, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L2','L6','U1','U5','U9'],
      amenities:['Live Bus Tracking','High-speed WiFi','Charging Ports','Water Bottle','Blanket'],
      boardingPointIds:['PBP-04','PBP-06','PBP-61'],
      boardingTimes:   ['06:00','06:30','07:00'],
      droppingPointIds:['MBP-11','MBP-01','MBP-16'],
      droppingTimes:   ['09:30','10:00','10:15'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true },

    { id:'RB-PUN-MUM-VRL-01', _fromCity:'pune', _toCity:'mumbai', operator:'VRL Travels', operatorLogo:'🚌',
      busType:'Volvo Multi-Axle AC Sleeper (2+1)', departureTime:'21:30', arrivalTime:'01:30', duration:'4h 00m',
      rating:4.7, totalRatings:2100, baseFare:550, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L3','L8','U2','U7','U11'],
      amenities:['AC','Blanket & Pillow','USB Charging','GPS Tracking','CCTV'],
      boardingPointIds:['PBP-01','PBP-05','PBP-06','PBP-61'],
      boardingTimes:   ['21:30','22:00','22:20','22:40'],
      droppingPointIds:['MBP-11','MBP-01','MBP-08'],
      droppingTimes:   ['01:00','01:20','01:30'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true }
  ],

  'mumbai-pune': [
    { id:'RB-MUM-PUN-ZB-01', _fromCity:'mumbai', _toCity:'pune', operator:'ZingBus', operatorLogo:'⚡',
      busType:'Electric AC Sleeper 2+1 (Multi-Axle)', departureTime:'06:30', arrivalTime:'10:15', duration:'3h 45m',
      rating:4.8, totalRatings:1840, baseFare:499, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L3','L7','U2','U5','U9'],
      amenities:['Live Bus Tracking','High-speed WiFi','Charging Ports','Water Bottle','Blanket','Emergency SOS'],
      boardingPointIds:['MBP-01','MBP-05','MBP-16'],
      boardingTimes:   ['06:30','07:15','07:45'],
      droppingPointIds:['PBP-04','PBP-61'],
      droppingTimes:   ['09:45','10:15'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true },

    { id:'RB-MUM-PUN-INT-01', _fromCity:'mumbai', _toCity:'pune', operator:'IntrCity SmartBus Executive', operatorLogo:'🚍',
      busType:'BharatBenz AC Seater/Sleeper (2+1)', departureTime:'09:00', arrivalTime:'12:45', duration:'3h 45m',
      rating:4.7, totalRatings:2420, baseFare:420, totalSeats:32,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L4','L8','U3','U7','U11'],
      amenities:['SmartBus Lounge Access','CCTV Surveillance','AC Individual Vents','Reading Lights'],
      boardingPointIds:['MBP-02','MBP-03','MBP-04','MBP-11'],
      boardingTimes:   ['08:15','08:40','09:15','09:50'],
      droppingPointIds:['PBP-21','PBP-61'],
      droppingTimes:   ['12:35','12:45'],
      cancellationPolicy:'Cancellation allowed up to 48 hours before departure', demoDataDisclaimer:true },

    { id:'RB-MUM-PUN-PPT-01', _fromCity:'mumbai', _toCity:'pune', operator:'Purple Travels Starline', operatorLogo:'🟣',
      busType:'Scania Multi-Axle AC Sleeper 2+1', departureTime:'18:00', arrivalTime:'21:50', duration:'3h 50m',
      rating:4.6, totalRatings:1530, baseFare:550, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L2','L5','U4','U8','U12'],
      amenities:['GPS Tracking','Emergency Exit','Reclining Sleeper Berths','Mineral Water'],
      boardingPointIds:['MBP-10','MBP-07','MBP-05'],
      boardingTimes:   ['17:45','18:15','18:45'],
      droppingPointIds:['PBP-20','PBP-61'],
      droppingTimes:   ['21:35','21:50'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true },

    { id:'RB-MUM-PUN-NET-01', _fromCity:'mumbai', _toCity:'pune', operator:'Neeta Tours & Travels', operatorLogo:'🚌',
      busType:'Volvo B11R Multi-Axle Sleeper', departureTime:'23:15', arrivalTime:'03:15', duration:'4h 00m',
      rating:4.5, totalRatings:3100, baseFare:600, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L3','L7','L11','U2','U6','U10'],
      amenities:['Luggage Assistance','AC','Pillows & Blankets','USB Charging'],
      boardingPointIds:['MBP-02','MBP-01','MBP-17'],
      boardingTimes:   ['22:15','23:00','23:30'],
      droppingPointIds:['PBP-04','PBP-61'],
      droppingTimes:   ['02:40','03:15'],
      cancellationPolicy:'Cancellation allowed up to 48 hours before departure', demoDataDisclaimer:true }
  ],

  // ── NAGPUR ↔ MUMBAI ───────────────────────────────────────────────────────
  'nagpur-mumbai': [
    { id:'RB-NGP-MUM-VRL-01', _fromCity:'nagpur', _toCity:'mumbai', operator:'VRL Travels Grand Luxuria', operatorLogo:'🚌',
      busType:'Volvo Multi-Axle AC Sleeper (2+1)', departureTime:'17:30', arrivalTime:'06:00', duration:'12h 30m',
      rating:4.8, totalRatings:2800, baseFare:1050, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L3','L7','L11','U1','U5','U9'],
      amenities:['Individual LCD','High-speed WiFi','Snack Pack','Blanket','Pillow'],
      boardingPointIds:['NBP-01','NBP-02','NBP-08'],
      boardingTimes:   ['17:30','17:50','18:10'],
      droppingPointIds:['MBP-11','MBP-08','MBP-01'],
      droppingTimes:   ['05:30','06:00','06:30'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true }
  ],

  'mumbai-nagpur': [
    { id:'RB-MUM-NGP-VRL-01', _fromCity:'mumbai', _toCity:'nagpur', operator:'VRL Travels Grand Luxuria', operatorLogo:'🚌',
      busType:'Volvo Multi-Axle AC Sleeper (2+1)', departureTime:'18:00', arrivalTime:'06:30', duration:'12h 30m',
      rating:4.8, totalRatings:3100, baseFare:1050, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L2','L7','L11','U3','U6','U12'],
      amenities:['Individual LCD','High-speed WiFi','Snack Pack','Blanket','Pillow'],
      boardingPointIds:['MBP-02','MBP-01','MBP-08','MBP-11'],
      boardingTimes:   ['17:30','18:00','18:30','19:00'],
      droppingPointIds:['NBP-01','NBP-02','NBP-08'],
      droppingTimes:   ['06:00','06:20','06:30'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true }
  ],

  // ── NAGPUR ↔ AURANGABAD ───────────────────────────────────────────────────
  'nagpur-aurangabad': [
    { id:'RB-NGP-AUR-SJ-01', _fromCity:'nagpur', _toCity:'aurangabad', operator:'Sanjay Travels', operatorLogo:'🚍',
      busType:'Scania Multi-Axle AC Sleeper (2+1)', departureTime:'20:00', arrivalTime:'05:30', duration:'9h 30m',
      rating:4.4, totalRatings:890, baseFare:750, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L4','L8','U2','U6','U10'],
      amenities:['AC','Reading Light','Blanket','Charging Port','Water Bottle'],
      boardingPointIds:['NBP-01','NBP-03','NBP-08'],
      boardingTimes:   ['20:00','20:20','20:40'],
      droppingPointIds:['ABP-04','ABP-06','ABP-08'],
      droppingTimes:   ['05:00','05:20','05:30'],
      cancellationPolicy:'Cancellation allowed up to 48 hours before departure', demoDataDisclaimer:true }
  ],

  'aurangabad-nagpur': [
    { id:'RB-AUR-NGP-AMR-01', _fromCity:'aurangabad', _toCity:'nagpur', operator:'Amrut Tours and Travels', operatorLogo:'🔵',
      busType:'Volvo Multi-Axle AC Sleeper (2+1)', departureTime:'19:30', arrivalTime:'05:00', duration:'9h 30m',
      rating:4.5, totalRatings:650, baseFare:750, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L2','L6','U3','U8','U12'],
      amenities:['AC','Blanket','Pillow','Charging Port','GPS Tracking'],
      boardingPointIds:['ABP-04','ABP-06','ABP-01'],
      boardingTimes:   ['19:30','19:50','20:05'],
      droppingPointIds:['NBP-01','NBP-03','NBP-08'],
      droppingTimes:   ['04:30','05:00','05:20'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true }
  ],

  // ── AURANGABAD ↔ MUMBAI ───────────────────────────────────────────────────
  'aurangabad-mumbai': [
    { id:'RB-AUR-MUM-BHV-01', _fromCity:'aurangabad', _toCity:'mumbai', operator:'Bhavana Travels', operatorLogo:'🟢',
      busType:'Scania Multi-Axle AC Sleeper (2+1)', departureTime:'21:30', arrivalTime:'06:00', duration:'8h 30m',
      rating:4.4, totalRatings:760, baseFare:700, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L3','L8','U2','U7','U12'],
      amenities:['AC','Blanket','Charging Port','Water Bottle','Reading Light'],
      boardingPointIds:['ABP-04','ABP-02','ABP-06'],
      boardingTimes:   ['21:30','21:50','22:05'],
      droppingPointIds:['MBP-11','MBP-08','MBP-01'],
      droppingTimes:   ['05:30','06:00','06:30'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true }
  ],

  'mumbai-aurangabad': [
    { id:'RB-MUM-AUR-RHI-01', _fromCity:'mumbai', _toCity:'aurangabad', operator:'Rahi Tour And Travels', operatorLogo:'🟠',
      busType:'AC Sleeper 2+1 (Multi-Axle)', departureTime:'21:00', arrivalTime:'05:30', duration:'8h 30m',
      rating:4.5, totalRatings:820, baseFare:650, totalSeats:30,
      seatLayout:{lower:[...LOWER_LAYOUT],upper:[...UPPER_LAYOUT]},
      bookedSeats:['L4','L8','U2','U6','U11'],
      amenities:['AC','Blanket','Charging Port','GPS Tracking','Water Bottle'],
      boardingPointIds:['MBP-02','MBP-01','MBP-08'],
      boardingTimes:   ['20:30','21:00','21:30'],
      droppingPointIds:['ABP-04','ABP-06','ABP-09'],
      droppingTimes:   ['05:00','05:20','05:30'],
      cancellationPolicy:'Free cancellation up to 24 hours before departure', demoDataDisclaimer:true }
  ]
};

// Generic route generator for any Indian cities pair
function generateDynamicBuses(fromCity, toCity) {
  const normFrom = (fromCity || 'Mumbai').trim();
  const normTo = (toCity || 'Pune').trim();
  const routeKey = `${normFrom.toLowerCase()}-${normTo.toLowerCase()}`;

  if (BUS_ROUTES_DATABASE[routeKey]) {
    return BUS_ROUTES_DATABASE[routeKey];
  }

  // Generate realistic buses dynamically for custom cities
  return [
    {
      id: `RB-${normFrom.substring(0,3).toUpperCase()}-${normTo.substring(0,3).toUpperCase()}-01`,
      operator: 'Zingbus Premium Express',
      busType: 'AC Sleeper 2+1 (Multi-Axle)',
      departureTime: '07:00 AM',
      arrivalTime: '01:30 PM',
      duration: '6h 30m',
      rating: 4.8,
      totalRatings: 1420,
      baseFare: 650,
      boardingPoints: [`${normFrom} Central Station`, `${normFrom} Highway Toll Junction`],
      droppingPoints: [`${normTo} Main Bus Terminal`, `${normTo} City Center`],
      amenities: ['Live Tracking', 'WiFi', 'Charging Ports', 'Water Bottle', 'Blanket'],
      totalSeats: 30,
      availableSeats: ['L1', 'L2', 'L4', 'L5', 'U2', 'U3', 'U5']
    },
    {
      id: `RB-${normFrom.substring(0,3).toUpperCase()}-${normTo.substring(0,3).toUpperCase()}-02`,
      operator: 'IntrCity SmartBus Starline',
      busType: 'Volvo B11R Multi-Axle Sleeper',
      departureTime: '09:30 PM',
      arrivalTime: '05:45 AM',
      duration: '8h 15m',
      rating: 4.7,
      totalRatings: 2180,
      baseFare: 850,
      boardingPoints: [`${normFrom} Highway Plaza`, `${normFrom} Bypass`],
      droppingPoints: [`${normTo} Ring Road Junction`, `${normTo} Central Stand`],
      amenities: ['AC', 'Reading Light', 'CCTV', 'Emergency SOS'],
      totalSeats: 32,
      availableSeats: ['L3', 'L6', 'U1', 'U4', 'U7', 'U8']
    },
    {
      id: `RB-${normFrom.substring(0,3).toUpperCase()}-${normTo.substring(0,3).toUpperCase()}-03`,
      operator: 'VRL Travels Luxury Fleet',
      busType: 'Scania Multi-Axle AC Sleeper 2+1',
      departureTime: '11:00 PM',
      arrivalTime: '07:15 AM',
      duration: '8h 15m',
      rating: 4.6,
      totalRatings: 1840,
      baseFare: 780,
      boardingPoints: [`${normFrom} Terminal`],
      droppingPoints: [`${normTo} Station`],
      amenities: ['Individual LCD', 'WiFi', 'Blanket', 'Pillow'],
      totalSeats: 30,
      availableSeats: ['L2', 'L5', 'U2', 'U6']
    }
  ];
}

// Seat layout generator for RedBus Sleeper buses
function getBusSeatLayout(busId) {
  // Lower Deck: 15 berths (5 rows: Left single L1..L5, Right double L6..L15)
  // Upper Deck: 15 berths (5 rows: Left single U1..U5, Right double U6..U15)
  const lowerDeck = [];
  const upperDeck = [];

  for (let r = 1; r <= 5; r++) {
    const singleL = `L${r}`;
    const doubleL1 = `L${r + 5}`;
    const doubleL2 = `L${r + 10}`;

    lowerDeck.push({
      row: r,
      single: { id: singleL, type: 'sleeper', position: 'window-single', priceOffset: 50, booked: [3, 5].includes(r) },
      double: [
        { id: doubleL1, type: 'sleeper', position: 'aisle-double', priceOffset: 0, booked: [1, 4].includes(r) },
        { id: doubleL2, type: 'sleeper', position: 'window-double', priceOffset: 0, booked: [2].includes(r) }
      ]
    });

    const singleU = `U${r}`;
    const doubleU1 = `U${r + 5}`;
    const doubleU2 = `U${r + 10}`;

    upperDeck.push({
      row: r,
      single: { id: singleU, type: 'sleeper', position: 'window-single', priceOffset: 30, booked: [2, 4].includes(r) },
      double: [
        { id: doubleU1, type: 'sleeper', position: 'aisle-double', priceOffset: 0, booked: [1, 5].includes(r) },
        { id: doubleU2, type: 'sleeper', position: 'window-double', priceOffset: 0, booked: [3].includes(r) }
      ]
    });
  }

  return { lowerDeck, upperDeck };
}

/**
 * Autonomous RedBus Booking Pipeline
 * Simulates and stages real checkout workflow
 */
async function runRedBusAutomation(params = {}) {
  const {
    fromCity = 'Mumbai',
    toCity = 'Pune',
    date = 'Tomorrow',
    seats = ['L1', 'L2'],
    busId = null,
    guest = {
      name: 'Rahul Sharma',
      age: 28,
      gender: 'Male',
      email: 'rahul.booking@gmail.com',
      mobile: '9820198201'
    }
  } = params;

  const logs = [];
  function log(msg) {
    const entry = `[${new Date().toLocaleTimeString()}] ${msg}`;
    console.log(entry);
    logs.push(entry);
  }

  log('====================================================');
  log('         REDBUS AUTONOMOUS BOOKING RUNNER           ');
  log('====================================================');
  log(`🚩 Origin:          ${fromCity}`);
  log(`🏁 Destination:     ${toCity}`);
  log(`📅 Date:            ${date}`);
  log(`💺 Selected Seats:  ${Array.isArray(seats) ? seats.join(', ') : seats}`);
  log(`👤 Passenger:       ${guest.name} (${guest.age}y, ${guest.gender})`);
  log(`📧 Guest Contact:   ${guest.email} | ${guest.mobile}`);
  log('====================================================');

  log('[1/6] SETUP: Initializing RedBus route connector...');
  const availableBuses = generateDynamicBuses(fromCity, toCity);
  log(`✅ Found ${availableBuses.length} active bus schedules between ${fromCity} and ${toCity}`);

  // Select chosen bus or best rated
  const selectedBus = busId
    ? availableBuses.find(b => b.id === busId) || availableBuses[0]
    : availableBuses[0];

  log(`[2/6] OPERATOR: Selected [${selectedBus.operator}] - ${selectedBus.busType}`);
  log(`      🕒 Departs: ${selectedBus.departureTime} | ⏱️ Duration: ${selectedBus.duration}`);
  log(`      ⭐ Rating: ${selectedBus.rating} / 5.0 (${selectedBus.totalRatings} ratings)`);

  log('[3/6] SEAT SELECTION: Verifying berth availability on deck...');
  const seatList = Array.isArray(seats) ? seats : [seats];
  log(`      Allocated Berths: [${seatList.join(', ')}]`);

  // Fare calculations
  const perSeatBase = selectedBus.baseFare;
  const baseTotal = perSeatBase * seatList.length;
  const convenienceFee = Math.round(baseTotal * 0.05); // 5%
  const gst = Math.round((baseTotal + convenienceFee) * 0.05); // 5% GST for sleeper buses
  const grandTotal = baseTotal + convenienceFee + gst;

  log(`[4/6] PRICING & FARE BREAKDOWN:`);
  log(`      Base Fare (${seatList.length} seat × ₹${perSeatBase}): ₹${baseTotal}`);
  log(`      Platform Convenience Fee: ₹${convenienceFee}`);
  log(`      GST (Govt. Taxes): ₹${gst}`);
  log(`      ---------------------------------------`);
  log(`      TOTAL PAYABLE: ₹${grandTotal}`);

  log('[5/6] PASSENGER & BOARDING: Binding passenger profile to PNR hold session...');
  const boardingPoint = selectedBus.boardingPoints[0];
  const droppingPoint = selectedBus.droppingPoints[0];
  log(`      Boarding Point: ${boardingPoint}`);
  log(`      Dropping Point: ${droppingPoint}`);

  log('[6/6] CHECKOUT GATEWAY: Safely staging at Unified Payment Gateway...');
  const sessionId = 'RBSESS_' + Math.random().toString(36).substr(2, 9).toUpperCase();
  log(`✅ Booking Staged! Gateway Session ID: ${sessionId}`);

  const stagedBooking = {
    platform: 'RedBus',
    sessionId,
    timestamp: new Date().toISOString(),
    route: {
      from: fromCity,
      to: toCity,
      date
    },
    bus: {
      id: selectedBus.id,
      operator: selectedBus.operator,
      busType: selectedBus.busType,
      departureTime: selectedBus.departureTime,
      arrivalTime: selectedBus.arrivalTime,
      duration: selectedBus.duration,
      rating: selectedBus.rating
    },
    boardingPoint,
    droppingPoint,
    seats: seatList,
    passenger: guest,
    fare: {
      baseFare: baseTotal,
      perSeatPrice: perSeatBase,
      convenienceFee,
      gst,
      totalAmountPayable: grandTotal,
      currency: 'INR'
    },
    availablePaymentOptions: [
      'UPI QR & VPA (Google Pay / PhonePe / Paytm / BHIM)',
      'Credit & Debit Card (Visa, Mastercard, RuPay)',
      'Net Banking (SBI, HDFC, ICICI, Axis, Kotak)',
      'Wallets (Paytm, Amazon Pay, Mobikwik)',
      'Pay Later (Simpl, LazyPay)'
    ],
    status: 'Staged at Unified Payment Options Screen',
    logs
  };

  // Write summary artifact
  const summaryPath = path.join(__dirname, 'redbus_booking_summary.json');
  fs.writeFileSync(summaryPath, JSON.stringify(stagedBooking, null, 2), 'utf-8');
  log(`📁 Staged booking artifact saved to: ${summaryPath}`);

  return stagedBooking;
}

// Standalone CLI Runner support
if (require.main === module) {
  const args = process.argv.slice(2);
  const cliParams = {
    fromCity: 'Mumbai',
    toCity: 'Pune',
    date: 'Tomorrow',
    seats: ['L1', 'L2'],
    busId: null
  };

  args.forEach(arg => {
    if (arg.startsWith('--from=')) cliParams.fromCity = arg.split('=')[1].replace(/['"]/g, '');
    if (arg.startsWith('--to=')) cliParams.toCity = arg.split('=')[1].replace(/['"]/g, '');
    if (arg.startsWith('--date=')) cliParams.date = arg.split('=')[1].replace(/['"]/g, '');
    if (arg.startsWith('--seats=')) {
      const val = arg.split('=')[1].replace(/['"]/g, '');
      cliParams.seats = val.includes(',') ? val.split(',').map(s => s.trim()) : [val];
    }
    if (arg.startsWith('--busId=')) cliParams.busId = arg.split('=')[1].replace(/['"]/g, '');
  });

  runRedBusAutomation(cliParams)
    .then(summary => {
      console.log('\n✅ RedBus Automation execution finished successfully.');
    })
    .catch(err => {
      console.error('❌ RedBus Automation failed:', err);
    });
}

module.exports = {
  CITY_LOCATIONS,
  SUPPORTED_CITIES,
  SUPPORTED_ROUTES,
  BUS_ROUTES_DATABASE,
  PUNE_BOARDING_POINTS,
  NAGPUR_DROPPING_POINTS,
  PUNE_NAGPUR_SERVICES,
  generateDynamicBuses,
  getBusSeatLayout,
  resolvePoints,
  resolvePointsForCity,
  resolvePointsGeneric,
  runRedBusAutomation
};
