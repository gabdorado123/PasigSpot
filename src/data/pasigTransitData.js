export const PASIG_FERRY_STATIONS = [
  {
    name: 'Maybunga Station',
    barangay: 'Maybunga',
    corridor: 'C5 / East Pasig Riverbank',
    note: 'Traffic-free bypass to C5 & Ortigas Extension congestion; walking/tricycle link to RAVE.',
  },
  {
    name: 'San Joaquin Station',
    barangay: 'San Joaquin',
    corridor: 'South Pasig / Pateros Border',
    note: 'Direct river access to Poblacion heritage sites (Pasig City Museum, Bahay na Tisa, Immaculate Conception Cathedral).',
  },
  {
    name: 'Kalawaan Station',
    barangay: 'Kalawaan',
    corridor: 'M. Concepcion / South-Central Pasig',
    note: 'Connects to Pasig Palengke and San Joaquin via M. Concepcion jeepneys & tricycles.',
  },
  {
    name: 'Pinagbuhatan Station',
    barangay: 'Pinagbuhatan',
    corridor: 'East Terminal / Urbano Velasco Ave.',
    note: 'Eastern terminus of the MMDA Pasig River Ferry; connects to Pasig Palengke & Nagpayong routes.',
  },
];

export const PASIG_TRANSIT_HUBS = [
  {
    name: 'MRT Shaw Blvd / Crossing',
    fareRange: '₱13–₱15',
    routes: 'Pasig Palengke – Quiapo / Crossing via Shaw Blvd & C5',
  },
  {
    name: 'Pasig Palengke / Rotonda',
    fareRange: '₱13–₱25',
    routes: 'Central transfer hub for San Joaquin, Kalawaan, Pinagbuhatan, Maybunga, and Kapitolyo tricycles/jeepneys',
  },
];

export const QUICK_ORIGINS = [
  'MRT Shaw Crossing',
  'RTU Boni',
  'Taytay / Cainta',
  'Guadalupe Ferry Station',
  'Escolta Ferry Terminal',
  'Ortigas / SM Megamall',
];

/**
 * Grounded RAG Generator:
 * Retrieves verified spot attributes (ferry_guide, jeepney_guide, nearest_ferry_station,
 * barangay, address) and grounds them against Pasig's 4 MMDA Ferry stations and major hubs.
 */
export function generateGroundedSakayRoute({ spot, origin, mode, preference }) {
  const cleanOrigin = (origin || 'MRT Shaw Crossing').trim();
  const lower = cleanOrigin.toLowerCase();

  const isFerryAccessible = Number(spot?.is_ferry_accessible) === 1;
  const station =
    isFerryAccessible && spot?.nearest_ferry_station
      ? spot.nearest_ferry_station
      : 'San Joaquin Station';
  const barangay = spot?.barangay || 'Pasig City';
  const streetLandmark = spot?.address
    ? spot.address.split(',')[0]
    : `Brgy. ${barangay}`;
  const destinationName = spot?.name || 'your destination';

  // Extract grounded last-mile context from spot's verified guide if available
  const groundedFerryNote = spot?.ferry_guide
    ? spot.ferry_guide
    : `Disembark at ${station} and take a local tricycle or short walk to ${destinationName} in Brgy. ${barangay}.`;

  const groundedJeepNote = spot?.jeepney_guide
    ? spot.jeepney_guide
    : `Ride a Pasig Palengke jeepney (₱13–₱15) and transfer to a neighborhood tricycle to ${streetLandmark} (₱15–₱25).`;

  // 1. Pasig River Ferry Mode (or Ferry-origin queries like Guadalupe / Escolta)
  const isFerryOrigin =
    lower.includes('guadalupe') ||
    lower.includes('escolta') ||
    lower.includes('lawton') ||
    lower.includes('ferry') ||
    lower.includes('pup') ||
    lower.includes('sta. mesa');

  if (mode === 'ferry' || isFerryOrigin) {
    const boardingTerminal = lower.includes('escolta') || lower.includes('lawton')
      ? 'Escolta / Lawton MMDA Ferry Terminal'
      : lower.includes('guadalupe')
      ? 'Guadalupe MMDA Ferry Station'
      : `nearest MMDA Pasig River Ferry station (e.g., Guadalupe or Pinagbuhatan)`;

    const step3 =
      preference === 'Shorter walks'
        ? `From ${station}, hire a local tricycle straight to the entrance of ${destinationName} (${streetLandmark}) for minimal walking (₱15–₱20).`
        : preference === 'Fewer transfers'
        ? `Exit ${station} and follow the verified ferry connection: ${groundedFerryNote}`
        : `From ${station} (bypassing C5/Ortigas traffic), connect via local tricycle or Pasig Palengke jeepney to ${destinationName} in Brgy. ${barangay}.`;

    return {
      bestMode: isFerryAccessible
        ? `MMDA Pasig River Ferry (${station})`
        : `Ferry to ${station} + Tricycle`,
      fare: 'Free Ferry + ₱13–₱20',
      duration: preference === 'Fewer transfers' ? '~30 mins' : '~25 mins',
      corridorBadge: 'C5 / Ortigas Traffic-Free Bypass',
      steps: [
        `From ${cleanOrigin}, head to the ${boardingTerminal} and present a valid ID for a free MMDA Ferry boarding pass (Mon–Sat, 7:00 AM – 5:30 PM).`,
        `Ride the Pasig River Ferry and disembark at ${station} (one of Pasig's four river terminals: Maybunga, San Joaquin, Kalawaan, or Pinagbuhatan).`,
        step3,
      ],
    };
  }

  // 2. MRT Shaw Crossing / EDSA Hub
  if (lower.includes('shaw') || lower.includes('crossing') || lower.includes('edsa')) {
    return {
      bestMode: 'Jeepney via Shaw Blvd Hub',
      fare: 'Est. ₱15–₱25',
      duration: '~25 mins',
      corridorBadge: 'MRT Shaw Blvd / Crossing Corridor',
      steps: [
        `Head to the Pasig Palengke jeepney terminal at MRT Shaw Blvd / Crossing.`,
        `Board a Pasig Palengke jeepney along Shaw Boulevard (₱15 regular fare).`,
        preference === 'Shorter walks'
          ? `Alight near ${streetLandmark} and take a neighborhood tricycle directly to ${destinationName} (₱15).`
          : `Alight at ${streetLandmark} in Brgy. ${barangay} and walk 2–3 minutes to ${destinationName}.`,
      ],
    };
  }

  // 3. RTU Boni / Mandaluyong
  if (lower.includes('rtu') || lower.includes('boni') || lower.includes('mandaluyong')) {
    return {
      bestMode: 'Jeepney via Boni → Shaw Blvd',
      fare: 'Est. ₱25–₱28',
      duration: '~30 mins',
      corridorBadge: 'Boni – Shaw Blvd – Pasig Palengke',
      steps: [
        `From RTU Boni / Mandaluyong, ride a jeepney bound for MRT Shaw Blvd / Crossing (₱13).`,
        `Transfer to a Pasig Palengke jeepney along Shaw Boulevard heading into Pasig City (₱15).`,
        `Alight near ${streetLandmark} in Brgy. ${barangay} and walk or take a quick tricycle to ${destinationName}.`,
      ],
    };
  }

  // 4. Taytay / Cainta / Ortigas Ave. Ext.
  if (lower.includes('taytay') || lower.includes('cainta') || lower.includes('junction')) {
    return {
      bestMode: 'Jeepney via Ortigas Ave. Ext.',
      fare: 'Est. ₱15–₱25',
      duration: '~30 mins',
      corridorBadge: 'Ortigas Ext. – Pasig Palengke Hub',
      steps: [
        `From ${cleanOrigin}, board a jeepney or modern PUV bound for Pasig Palengke / Crossing via Ortigas Ave. Extension (₱15).`,
        isFerryAccessible
          ? `Alight near Rosario / C5 or Pasig Palengke hub and transfer toward Brgy. ${barangay} (${station} corridor, ₱13).`
          : `Alight near Capitol Commons / Shaw Blvd or Pasig Palengke and take a tricycle into Brgy. ${barangay} (₱15–₱20).`,
        `Step down right at ${streetLandmark} for ${destinationName}.`,
      ],
    };
  }

  // 5. Custom Origin Fallback (Grounded in Spot's Verified Jeepney Guide)
  return {
    bestMode: isFerryAccessible
      ? `Jeepney / Ferry via ${station}`
      : 'Jeepney + Tricycle via Pasig Palengke',
    fare: 'Est. ₱15–₱25',
    duration: '~30 mins',
    corridorBadge: `Brgy. ${barangay} Transit Link`,
    steps: [
      `From ${cleanOrigin}, take a jeepney or UV Express toward MRT Shaw Blvd / Crossing or the Pasig Palengke central terminal (₱13–₱15).`,
      groundedJeepNote,
      `Arrive at ${streetLandmark} (${destinationName}).`,
    ],
  };
}