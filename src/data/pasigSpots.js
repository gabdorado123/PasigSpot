export const PASIG_SPOTS = [
  {
    spot_id: 1,
    name: 'Maybunga Rainforest Park (RAVE)',
    tagline: "Pasig's 8-hectare urban forest and recreational park",
    category: 'Nature & Parks',
    barangay: 'Maybunga',
    address: 'Francisco Legaspi, Pasig, Metro Manila',
    operating_hours: 'Mon to Fri | 9:00 AM - 5:00 PM',
    status: 'Open',
    entrance_fee_label: 'Free | Paid Amenities & Attractions',
    is_free_entry: 1,
    is_ferry_accessible: 1,
    nearest_ferry_station: 'Maybunga Ferry Terminal',
    ferry_distance_note:
      '1.9km to Maybunga Ferry Terminal, behind barangay hall, Stella Maris Ave, Maybunga, Pasig, Kalakhang Maynila',
    contact_phone: '(02) 8812-0828',
    contact_secondary: '(02) 8642-5280',
    contact_email: 'nepthaliesayson25@gmail.com',
    contact_facebook: 'https://www.facebook.com/rave.pasig',
    description:
      '8-hectare urban forest and recreational park in Barangay Maybunga, Pasig City, with free general admission and low-cost attractions.',
    highlights: [
      'Botanical Garden & Mini Zoo',
      'Boating Lagoon & Picnic Groves',
      'Butterfly Pavilion & Amphitheater',
      'Kiddie Playland & Adventure Park',
    ],
    ferry_guide:
      'Alight at Maybunga Ferry Terminal (1.9 km away, behind Maybunga Barangay Hall along Stella Maris Ave.), then take a short tricycle ride or walk to Francisco Legaspi. Fare: Free (Ferry) + ₱15 (Tricycle).',
    jeepney_guide:
      'From Pasig Palengke or MRT Shaw Crossing, ride a Marikina or Rosario jeepney along Dr. Sixto Antonio Ave. and alight near Francisco Legaspi / Maybunga Rainforest entrance. Fare: ₱13–₱15.',
    image_url: '/rainfo.png',
    gallery: [
      {
        url: '/rainfo.png',
        caption: 'Maybunga Rainforest Park (RAVE) Main Entrance & Promenade',
        theme: 'park',
      },
      {
        url: '/lagoon.png',
        caption: 'Boating Lagoon & Shaded Picnic Grounds',
        theme: 'park',
      },
    ],
  },
  {
    spot_id: 2,
    name: 'Pasig City Museum',
    address: 'Plaza Rizal, Brgy. San Jose, Pasig City',
    barangay: 'San Jose',
    category: 'Heritage & Culture',
    status: 'Open',
    is_ferry_accessible: 1,
    nearest_ferry_station: 'San Joaquin Station',
    entrance_fee: 0,
    entrance_fee_label: 'Free',
    operating_hours: '8:00 AM – 5:00 PM (Tue–Sun)',
    tagline: "A home for Pasig's stories",
    description:
      "Built in 1937 as the Concepcion Mansion, this restored heritage building now houses the Pasig City Museum. Its galleries trace Pasig's history from pre-colonial river settlements and the 1896 revolution through postwar local culture.",
    highlights: [
      '1937 Concepcion Mansion Facade',
      'Pre-Colonial & Spanish-Era Artifacts',
      'Pasig Local Art & History Galleries',
    ],
    ferry_guide:
      'Alight at San Joaquin Station, then take a Pasig Palengke jeepney to Plaza Rizal. Fare: ₱13.',
    jeepney_guide:
      'From Shaw Crossing, ride a Pasig Palengke jeepney to Plaza Rizal. Fare: ₱15.',
    image_url: '/museum_exterior.png',
    gallery: [
      { url: '/images/museum.jpg', caption: 'Historic Concepcion Mansion Exterior', theme: 'heritage' },
      { url: '/images/museum-hall.jpg', caption: 'Main Heritage & Artifact Gallery', theme: 'interior' },
      { url: '/images/museum-plaza.jpg', caption: 'Plaza Rizal Front Courtyard', theme: 'plaza' },
      { url: '/images/museum-balcony.jpg', caption: 'Second-Floor Capiz Window Gallery', theme: 'arch' },
    ],
  },
  {
    spot_id: 3,
    name: 'Bahay na Tisa',
    address: 'P. Burgos St., Brgy. San Jose, Pasig City',
    barangay: 'San Jose',
    category: 'Heritage & Culture',
    status: 'Open',
    is_ferry_accessible: 1,
    nearest_ferry_station: 'San Joaquin Station',
    entrance_fee: 0,
    entrance_fee_label: 'Free (By Appt.)',
    operating_hours: '9:00 AM – 4:00 PM',
    tagline: 'Oldest surviving ancestral house in Pasig',
    description:
      'Constructed in 1846 by Don Cecilio Tech y Cabrera, Bahay na Tisa is a classic bahay-na-bato structure named after its distinctive red clay-tiled roof. Having survived World War II, it remains a living centerpiece of Pasig’s old-town heritage walk.',
    highlights: [
      '1846 Red Clay-Tiled Roof (Tisa)',
      'Adobe Stone Ground Floor & Hardwood Upper Deck',
      '3-Minute Walk from Pasig City Museum',
    ],
    ferry_guide:
      'Alight at San Joaquin Station and take a Pasig Palengke jeepney to Plaza Rizal, then walk 3 minutes along P. Burgos St. Fare: ₱13.',
    jeepney_guide:
      'From Shaw Crossing or Quiapo, take any Pasig Palengke jeepney, drop off near Pasig Cathedral, and walk 3 minutes to P. Burgos St. Fare: ₱15.',
    image_url: '/bahay-na-tisa.jpg',
    gallery: [
      { url: '/images/bahay-na-tisa.jpg', caption: 'Street View & Clay-Tiled Roof', theme: 'heritage' },
      { url: '/images/tisa-facade.jpg', caption: 'Traditional Ventanillas & Stone Base', theme: 'arch' },
      { url: '/images/tisa-sala.jpg', caption: 'Period Wooden Sala & Heirloom Pieces', theme: 'interior' },
    ],
  },
  {
    spot_id: 4,
    name: 'Immaculate Conception Cathedral',
    address: 'Plaza Rizal, Brgy. Malinao, Pasig City',
    barangay: 'Malinao',
    category: 'Religious',
    status: 'Open',
    is_ferry_accessible: 1,
    nearest_ferry_station: 'San Joaquin Station',
    entrance_fee: 0,
    entrance_fee_label: 'Free',
    operating_hours: '5:30 AM – 7:30 PM (Daily)',
    tagline: 'Centuries-old Baroque landmark at the heart of Pasig',
    description:
      'Founded in 1572 by Augustinian missionaries, the Immaculate Conception Cathedral is one of the oldest Marian parishes in the Philippines and serves as the seat of the Roman Catholic Diocese of Pasig.',
    highlights: [
      'Historic Baroque Facade & Bell Tower',
      '450+ Years of Parish History',
      'Adjacent to Plaza Rizal & Pasig Museum',
    ],
    ferry_guide:
      'Alight at San Joaquin Station and ride a Pasig Palengke jeepney straight to the cathedral plaza. Fare: ₱13.',
    jeepney_guide:
      'Accessible via all Pasig Palengke–bound jeepneys from MRT Shaw Crossing, Marikina, or Quiapo. Fare: ₱13–₱18.',
    image_url: '/church_exterior.jpg',
    gallery: [
      { url: '/images/cathedral.jpg', caption: 'Cathedral Facade & Belfry', theme: 'church' },
      { url: '/images/cathedral-nave.jpg', caption: 'Main Sanctuary & High Altar', theme: 'interior' },
      { url: '/images/cathedral-plaza.jpg', caption: 'Cathedral Patio & Plaza View', theme: 'plaza' },
    ],
  },
  {
    spot_id: 5,
    name: 'Kapitolyo Food District',
    address: 'East Capitol Dr., Brgy. Kapitolyo, Pasig City',
    barangay: 'Kapitolyo',
    category: 'Food & Lifestyle',
    status: 'Open',
    is_ferry_accessible: 0,
    nearest_ferry_station: 'None',
    entrance_fee: 0,
    entrance_fee_label: 'Free · pay per meal',
    operating_hours: '10:00 AM – 11:00 PM (Daily)',
    tagline: 'Pasig’s premier neighborhood food crawl destination',
    description:
      'Lined with homegrown restaurants, indie cafes, and casual eateries along East and West Capitol Drive, Barangay Kapitolyo is a favorite evening and weekend food strip just minutes away from Shaw Boulevard and Capitol Commons.',
    highlights: [
      'Homegrown Filipino & Asian Fusion Spots',
      'Third-Wave Cafes & Dessert Shops',
      'Walkable Strip Near Capitol Commons',
    ],
    ferry_guide: null,
    jeepney_guide:
      'From MRT Shaw Blvd / Crossing, ride a Pasig Palengke jeepney along Shaw Blvd and alight at East Capitol Drive (₱13), then walk or ride a tricycle into the food strip (₱15–₱25).',
    image_url: '/images/kapitolyo.jpg',
    gallery: [
      { url: '/images/kapitolyo.jpg', caption: 'East Capitol Drive Dining Strip', theme: 'food' },
      { url: '/images/kapitolyo-cafe.jpg', caption: 'Neighborhood Cafes & Al Fresco Spots', theme: 'interior' },
      { url: '/images/kapitolyo-night.jpg', caption: 'Evening Street Vibe & Restaurants', theme: 'plaza' },
    ],
  },
  {
    spot_id: 6,
    name: 'Plaza Bonifacio & Nagsabado Memorial',
    address: 'A. Mabini St., Brgy. San Jose, Pasig City',
    barangay: 'San Jose',
    category: 'Heritage & Culture',
    status: 'Open',
    is_ferry_accessible: 1,
    nearest_ferry_station: 'San Joaquin Station',
    entrance_fee: 0,
    entrance_fee_label: 'Free',
    operating_hours: 'Open 24 Hours',
    tagline: 'Commemorating the 1896 Nagsabado sa Pasig uprising',
    description:
      'This civic heritage square honors Andres Bonifacio and the Katipuneros who gathered in Pasig on August 29, 1896—the first major revolutionary assembly in the province of Manila.',
    highlights: [
      'Nagsabado sa Pasig Monument',
      'Open Civic Park & Evening Walk',
      'Steps from Pasig Palengke Transit Hub',
    ],
    ferry_guide:
      'Alight at San Joaquin Station and ride a Pasig Palengke jeepney to Plaza Bonifacio. Fare: ₱13.',
    jeepney_guide:
      'From MRT Shaw Crossing, ride a Pasig Palengke jeepney and alight right beside Plaza Bonifacio. Fare: ₱15.',
    image_url: '/images/plaza-bonifacio.jpg',
    gallery: [
      { url: '/images/plaza-bonifacio.jpg', caption: 'Andres Bonifacio Monument & Square', theme: 'monument' },
      { url: '/images/plaza-gardens.jpg', caption: 'Landscaped Walkways & Benches', theme: 'park' },
      { url: '/images/plaza-marker.jpg', caption: '1896 Nagsabado Historical Marker', theme: 'heritage' },
    ],
  },
];