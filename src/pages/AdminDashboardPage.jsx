import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutGrid,
  MapPin,
  Ship,
  MessageSquare,
  Plus,
  Search,
  Pencil,
  Trash2,
  RotateCcw,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  X,
  Star,
  Radio,
  Lock,
  Unlock,
  Image as ImageIcon,
  Loader2,
  SlidersHorizontal,
  Flag,
  Play,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import SpotImage from '../components/SpotImage';
import PasigCityscapeBanner from '../components/PasigCityscapeBanner';
import ConfirmModal from '../components/ConfirmModal';
import { useToast } from '../context/useToast';
import {
  usePasigSpots,
  useFerryAdvisory,
  usePasigReports,
  saveSpot,
  toggleSpotStatus,
  deleteSpot,
  resetSpotsToDefault,
  updateFerryAdvisory,
  updateReportStatus,
  deleteReport,
} from '../data/pasigSpotsStore';
import {
  getAllReviewsForAdmin,
  deleteSpotReview,
  REVIEWS_EVENT,
} from '../data/pasigReviewsData';

const CATEGORIES = [
  'Nature & Parks',
  'Heritage & Culture',
  'Food & Lifestyle',
  'Religious',
];

const FERRY_STATIONS = [
  'Maybunga Ferry Terminal',
  'San Joaquin Station',
  'Kalawaan Station',
  'Pinagbuhatan Station',
];

const ADVISORY_PRESETS = [
  {
    label: 'Regular Service',
    status: 'Operating',
    headline:
      'Live Ferry Advisory: MMDA Pasig River Ferry Operating (7:00 AM – 5:30 PM, Mon–Sat • Free Ride with Valid ID)',
  },
  {
    label: 'Weather / River Advisory',
    status: 'Limited Service',
    headline:
      'Ferry Advisory: Limited trips between Pinagbuhatan and Guadalupe due to Pasig River water hyacinth / weather monitoring.',
  },
  {
    label: 'Sunday / Holiday Notice',
    status: 'Suspended',
    headline:
      'Ferry Notice: No Pasig River Ferry operations today (Sunday / Regular Holiday). Jeepney and tricycle routes remain active.',
  },
];

const PASIG_AI_KNOWLEDGE_BASE = [
  {
    keywords: ['capitol commons', 'estancia'],
    name: 'Capitol Commons Park',
    category: 'Nature & Parks',
    barangay: 'Oranbo',
    address: 'Meralco Ave. cor. Shaw Blvd., Brgy. Oranbo, Pasig City',
    operating_hours: '6:00 AM – 10:00 PM (Daily)',
    entrance_fee: 0,
    entrance_fee_label: 'Free',
    is_ferry_accessible: 0,
    nearest_ferry_station: 'San Joaquin Station',
    tagline:
      'Pet-friendly urban park and lifestyle lawn in the heart of Ortigas-Pasig',
    description:
      'Capitol Commons Park is an expansive, landscaped open green space surrounded by Estancia Mall and dining promenades in Barangay Oranbo. Popular for morning jogs, weekend picnics, and pet walks.',
    highlightsText:
      'Open Lawn, Pet-Friendly Grounds, Estancia Dining Promenade, Weekend Pop-Ups',
    ferry_guide:
      'Not directly along the river; alight at Guadalupe Ferry Station and take an EDSA/Shaw jeepney to Capitol Commons.',
    jeepney_guide:
      'From MRT-3 Shaw Boulevard Station, walk 8 minutes east along Shaw Blvd. or ride any Pasig Palengke / Binangonan jeepney and alight at Capitol Commons. Fare: ₱13.',
  },
  {
    keywords: ['revolving tower', 'mutya ng pasig'],
    name: 'Pasig Revolving Tower',
    category: 'Heritage & Culture',
    barangay: 'San Jose',
    address: 'Market Ave., Brgy. San Jose, Pasig City',
    operating_hours: '8:00 AM – 8:00 PM (Tue–Sun)',
    entrance_fee: 0,
    entrance_fee_label: 'Free',
    is_ferry_accessible: 1,
    nearest_ferry_station: 'San Joaquin Station',
    tagline: 'Iconic 12-storey 1970s landmark offering panoramic views of Pasig',
    description:
      'Built in 1974 near the Pasig Public Market, the Pasig Revolving Tower is a modernist civic landmark housing government offices, exhibit spaces, and an upper viewing deck overlooking the city skyline.',
    highlightsText:
      'Panoramic Viewing Deck, Modernist Architecture, Civic Gallery, Near Pasig Palengke',
    ferry_guide:
      'Alight at San Joaquin Ferry Station, then ride a Pasig Palengke jeepney along M. Concepcion Ave. directly to Market Ave. Fare: ₱13.',
    jeepney_guide:
      'From MRT-3 Shaw Crossing or Quiapo, take a Pasig Palengke jeepney and get off right beside the Pasig Revolving Tower on Market Ave. Fare: ₱15.',
  },
  {
    keywords: ['arcovia'],
    name: 'Arcovia City',
    category: 'Food & Lifestyle',
    barangay: 'Ugong',
    address: 'E. Rodriguez Jr. Ave. (C-5), Brgy. Ugong, Pasig City',
    operating_hours: '10:00 AM – 10:00 PM (Daily)',
    entrance_fee: 0,
    entrance_fee_label: 'Free',
    is_ferry_accessible: 0,
    nearest_ferry_station: 'Maybunga Ferry Terminal',
    tagline:
      'C-5 lifestyle township featuring the towering Arco de Emperador monument',
    description:
      'Arcovia City is a contemporary mixed-use township along C-5 in Barangay Ugong, anchored by the 18-meter bronze Arco de Emperador arch, tree-lined dining strips, and open plazas.',
    highlightsText:
      'Arco de Emperador Monument, Alfresco Dining Strip, Open Pedestrian Plazas, Pet-Friendly Walkways',
    ferry_guide:
      'Alight at Maybunga Ferry Terminal, then take a tricycle or jeepney toward C-5 Ugong / Arcovia City.',
    jeepney_guide:
      'From MRT-3 Ortigas or Shaw, ride a Rosario / Eastwood jeepney or C-5 bus and alight at Arcovia City along E. Rodriguez Jr. Ave. Fare: ₱15.',
  },
  {
    keywords: ['bridgetowne', 'victor'],
    name: 'Bridgetowne Destination Estate',
    category: 'Food & Lifestyle',
    barangay: 'Rosario',
    address: 'C-5 Road cor. Ortigas Ave. Ext., Brgy. Rosario, Pasig City',
    operating_hours: '6:00 AM – 11:00 PM (Daily)',
    entrance_fee: 0,
    entrance_fee_label: 'Free',
    is_ferry_accessible: 0,
    nearest_ferry_station: 'Maybunga Ferry Terminal',
    tagline:
      'Riverside estate home to The Victor sculpture and an iconic bridge',
    description:
      'Spanning Pasig and Quezon City along C-5 and the Marikina River, Bridgetowne features open parks, lifestyle malls, and The Victor—a 60-meter perforated steel art installation.',
    highlightsText:
      'The Victor Monument, Bridgetowne Iconic Bridge, Central Park Lawn, Riverside Walk',
    ferry_guide:
      'Alight at Maybunga Ferry Terminal, then take a jeepney heading to Rosario Junction and transfer to a C-5 Libis jeepney.',
    jeepney_guide:
      'From MRT-3 Ortigas or Cubao, take a Rosario / C-5 jeepney and alight at Bridgetowne along C-5 Road. Fare: ₱15.',
  },
  {
    keywords: ['ortigas park', 'emerald'],
    name: 'Ortigas Park',
    category: 'Nature & Parks',
    barangay: 'San Antonio',
    address:
      'F. Ortigas Jr. Rd. cor. Julia Vargas Ave., Brgy. San Antonio, Pasig City',
    operating_hours: '6:00 AM – 9:00 PM (Daily)',
    entrance_fee: 0,
    entrance_fee_label: 'Free',
    is_ferry_accessible: 0,
    nearest_ferry_station: 'San Joaquin Station',
    tagline: 'Shaded pocket park and jogging loop in the Ortigas business district',
    description:
      'Ortigas Park provides a calm, tree-canopied refuge amid high-rise towers in Barangay San Antonio, featuring paved walking paths, benches, and weekend community fitness sessions.',
    highlightsText:
      'Shaded Walking Loop, Outdoor Seating, Central Ortigas Location, Weekend Fitness',
    ferry_guide:
      'Alight at Guadalupe Ferry Station and take a short jeepney or MRT ride to Ortigas / Shaw, then walk to Julia Vargas Ave.',
    jeepney_guide:
      'From MRT-3 Ortigas or Shaw Boulevard Station, walk 10 minutes via Julia Vargas Ave. or F. Ortigas Jr. Rd. (Emerald Ave.).',
  },
  {
    keywords: ['lopez museum', 'lopez memorial'],
    name: 'Lopez Museum and Library',
    category: 'Heritage & Culture',
    barangay: 'San Antonio',
    address: 'Exchange Rd. cor. Meralco Ave., Brgy. San Antonio, Pasig City',
    operating_hours: '9:00 AM – 5:00 PM (Mon–Sat)',
    entrance_fee: 100,
    entrance_fee_label: '₱100 General | ₱80 Students/Seniors',
    is_ferry_accessible: 0,
    nearest_ferry_station: 'San Joaquin Station',
    tagline:
      'Private museum safeguarding Juan Luna, Hidalgo works, and Filipiniana',
    description:
      'Founded in 1960, the Lopez Museum and Library preserves rare 19th-century Philippine paintings by Juan Luna and Félix Resurrección Hidalgo alongside historical maps and Filipiniana archives.',
    highlightsText:
      'Luna & Hidalgo Masterworks, Rare Filipiniana Library, Rotating Contemporary Exhibitions',
    ferry_guide:
      'Alight at Guadalupe Ferry Station and take a jeepney or MRT to Shaw Boulevard, then walk toward Meralco Ave.',
    jeepney_guide:
      'From MRT-3 Shaw Boulevard Station, ride a Pasig / Tanay jeepney to Meralco Ave. and walk to Exchange Road. Fare: ₱13.',
  },
  {
    keywords: ['santa clara', 'montefalco', 'caniogan'],
    name: 'Santa Clara de Montefalco Parish',
    category: 'Religious',
    barangay: 'Caniogan',
    address: 'C. Raymundo Ave., Brgy. Caniogan, Pasig City',
    operating_hours: '6:00 AM – 8:00 PM (Daily)',
    entrance_fee: 0,
    entrance_fee_label: 'Free',
    is_ferry_accessible: 1,
    nearest_ferry_station: 'Maybunga Ferry Terminal',
    tagline: 'Historic Caniogan parish church along C. Raymundo Avenue',
    description:
      'Serving Barangay Caniogan and neighboring communities, Santa Clara de Montefalco Parish is known for its welcoming sanctuary, quiet prayer courtyard, and active parish feast celebrations.',
    highlightsText:
      'Main Sanctuary, Adoration Chapel, Parish Courtyard, Annual August Fiesta',
    ferry_guide:
      'Alight at Maybunga Ferry Terminal, then take a jeepney or tricycle along C. Raymundo Ave. toward Caniogan. Fare: ₱13.',
    jeepney_guide:
      'From Pasig Palengke or MRT Shaw, ride a Marikina / Ligaya jeepney passing C. Raymundo Ave. and alight at Caniogan Church. Fare: ₱15.',
  },
];

function getCategoryTheme(category) {
  if (category === 'Nature & Parks') return 'park';
  if (category === 'Religious') return 'church';
  if (category === 'Food & Lifestyle') return 'food';
  return 'heritage';
}

function inferCategoryFromText(text) {
  const lower = text.toLowerCase();
  if (/(church|parish|cathedral|chapel|shrine|basilica)/.test(lower)) {
    return 'Religious';
  }
  if (
    /(park|garden|plaza|nature|forest|rave|eco|lagoon|riverwalk)/.test(lower)
  ) {
    return 'Nature & Parks';
  }
  if (
    /(food|mall|cafe|restaurant|market|palengke|kapitolyo|commons|estate|strip)/.test(
      lower
    )
  ) {
    return 'Food & Lifestyle';
  }
  return 'Heritage & Culture';
}

function extractBarangayFromAddress(addressText) {
  const match = addressText.match(
    /(?:Brgy\.?|Barangay)\s+([A-Za-z0-9\s-]+?)(?:,|$)/i
  );
  if (match && match[1]) return match[1].trim();

  const knownBarangays = [
    'Maybunga',
    'San Jose',
    'San Nicolas',
    'Kapitolyo',
    'Oranbo',
    'San Antonio',
    'Ugong',
    'Rosario',
    'Caniogan',
    'San Joaquin',
    'Kalawaan',
    'Pinagbuhatan',
    'Bagong Ilog',
    'Pineda',
    'Manggahan',
    'Santolan',
    'Bambang',
    'Malinao',
    'Santa Cruz',
    'Sumilang',
    'Buting',
  ];

  const found = knownBarangays.find((b) =>
    addressText.toLowerCase().includes(b.toLowerCase())
  );
  return found || 'San Jose';
}

function inferNearestFerry(barangay) {
  const b = barangay.toLowerCase();
  if (/(maybunga|rosario|ugong|caniogan|manggahan|santolan)/.test(b)) {
    return { isFerry: 1, station: 'Maybunga Ferry Terminal' };
  }
  if (/(pinagbuhatan)/.test(b)) {
    return { isFerry: 1, station: 'Pinagbuhatan Station' };
  }
  if (/(kalawaan)/.test(b)) {
    return { isFerry: 1, station: 'Kalawaan Station' };
  }
  if (
    /(san joaquin|san jose|san nicolas|malinao|bambang|sumilang|buting|kapitolyo|pineda|bagong ilog)/.test(
      b
    )
  ) {
    return { isFerry: 1, station: 'San Joaquin Station' };
  }
  return { isFerry: 0, station: 'San Joaquin Station' };
}

async function researchPasigSpotWithAI(spotName) {
  const query = spotName.trim();
  const lowerQuery = query.toLowerCase();

  const matchedPreset = PASIG_AI_KNOWLEDGE_BASE.find((item) =>
    item.keywords.some((kw) => lowerQuery.includes(kw))
  );

  let wikiSummary = '';
  let osmAddress = '';

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);

  try {
    const wikiTitle = encodeURIComponent(query.replace(/\s+/g, '_'));

    const [wikiRes, osmRes] = await Promise.allSettled([
      fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${wikiTitle}`, {
        signal: controller.signal,
      }),
      fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
          `${query}, Pasig City, Metro Manila`
        )}`,
        { signal: controller.signal }
      ),
    ]);

    if (wikiRes.status === 'fulfilled' && wikiRes.value.ok) {
      const wikiData = await wikiRes.value.json();
      if (
        wikiData &&
        wikiData.extract &&
        wikiData.type !== 'disambiguation' &&
        (wikiData.extract.toLowerCase().includes('pasig') ||
          wikiData.extract.toLowerCase().includes('manila') ||
          wikiData.extract.toLowerCase().includes('philippines'))
      ) {
        wikiSummary = wikiData.extract.split('. ').slice(0, 2).join('. ').trim();
        if (wikiSummary && !wikiSummary.endsWith('.')) wikiSummary += '.';
      }
    }

    if (osmRes.status === 'fulfilled' && osmRes.value.ok) {
      const osmData = await osmRes.value.json();
      if (Array.isArray(osmData) && osmData[0]?.display_name) {
        osmAddress = osmData[0].display_name
          .split(',')
          .slice(0, 3)
          .map((s) => s.trim())
          .join(', ');
      }
    }
  } catch {
    // Fallback cleanly to Pasig knowledge synthesis
  } finally {
    clearTimeout(timeoutId);
  }

  if (matchedPreset) {
    return {
      ...matchedPreset,
      name:
        query.length >= matchedPreset.name.length ? query : matchedPreset.name,
      description: wikiSummary || matchedPreset.description,
      address: osmAddress ? `${osmAddress}, Pasig City` : matchedPreset.address,
      sourceLabel: wikiSummary
        ? 'Pasig AI + Wikipedia Research'
        : 'Pasig AI Knowledge Base',
    };
  }

  const category = inferCategoryFromText(`${query} ${wikiSummary}`);
  const barangay = extractBarangayFromAddress(`${query} ${osmAddress}`);
  const ferryInfo = inferNearestFerry(barangay);

  const defaultHoursByCat = {
    'Nature & Parks': '6:00 AM – 8:00 PM (Daily)',
    'Heritage & Culture': '8:00 AM – 5:00 PM (Tue–Sun)',
    'Food & Lifestyle': '10:00 AM – 10:00 PM (Daily)',
    Religious: '6:00 AM – 7:30 PM (Daily)',
  };

  const defaultHighlightsByCat = {
    'Nature & Parks': 'Landscaped Walkways, Open Green Space, Family Picnic Area',
    'Heritage & Culture':
      'Local Heritage Exhibits, Cultural Landmark, Guided Visits',
    'Food & Lifestyle':
      'Local Dining Spots, Pedestrian Promenade, Weekend Hangout',
    Religious: 'Main Sanctuary, Prayer Courtyard, Community Parish Events',
  };

  return {
    name: query,
    category,
    barangay,
    address: osmAddress || `Brgy. ${barangay}, Pasig City`,
    operating_hours: defaultHoursByCat[category],
    entrance_fee: 0,
    entrance_fee_label: 'Free',
    is_ferry_accessible: ferryInfo.isFerry,
    nearest_ferry_station: ferryInfo.station,
    tagline: `Notable ${category.toLowerCase()} destination in Barangay ${barangay}, Pasig City`,
    description:
      wikiSummary ||
      `${query} is a local ${category.toLowerCase()} spot situated in Barangay ${barangay}, Pasig City, welcoming residents and day-trippers exploring the city's neighborhoods.`,
    highlightsText: defaultHighlightsByCat[category],
    ferry_guide:
      ferryInfo.isFerry === 1
        ? `Alight at ${ferryInfo.station}, then take a short jeepney or tricycle ride to ${query} in Brgy. ${barangay}. Fare: ₱13.`
        : `Alight at San Joaquin Station and connect via Pasig Palengke jeepney toward Brgy. ${barangay}.`,
    jeepney_guide: `From MRT-3 Shaw Boulevard Crossing or Pasig Palengke, ride a jeepney bound for Brgy. ${barangay} and alight near ${query}. Fare: ₱13–₱15.`,
    sourceLabel:
      wikiSummary || osmAddress
        ? 'Pasig AI + Web Research'
        : 'Pasig AI Research',
  };
}

function buildEmptyForm() {
  return {
    spot_id: null,
    name: '',
    tagline: '',
    category: 'Heritage & Culture',
    barangay: '',
    address: '',
    operating_hours: '8:00 AM – 5:00 PM (Tue–Sun)',
    status: 'Open',
    closure_note: '',
    entrance_fee: 0,
    entrance_fee_label: 'Free',
    is_ferry_accessible: 1,
    nearest_ferry_station: 'San Joaquin Station',
    ferry_distance_note: '',
    description: '',
    highlightsText: '',
    ferry_guide: '',
    jeepney_guide: '',
    contact_phone: '',
    contact_email: '',
    contact_facebook: '',
    image_url: '',
    gallery: [],
  };
}

function spotToForm(spot) {
  return {
    spot_id: spot.spot_id,
    name: spot.name || '',
    tagline: spot.tagline || '',
    category: spot.category || 'Heritage & Culture',
    barangay: spot.barangay || '',
    address: spot.address || '',
    operating_hours: spot.operating_hours || '',
    status: spot.status || 'Open',
    closure_note: spot.closure_note || '',
    entrance_fee: Number(spot.entrance_fee) || 0,
    entrance_fee_label: spot.entrance_fee_label || 'Free',
    is_ferry_accessible: Number(spot.is_ferry_accessible) === 1 ? 1 : 0,
    nearest_ferry_station:
      Number(spot.is_ferry_accessible) === 1
        ? spot.nearest_ferry_station || 'San Joaquin Station'
        : 'San Joaquin Station',
    ferry_distance_note: spot.ferry_distance_note || '',
    description: spot.description || '',
    highlightsText: Array.isArray(spot.highlights)
      ? spot.highlights.join(', ')
      : '',
    ferry_guide: spot.ferry_guide || '',
    jeepney_guide: spot.jeepney_guide || '',
    contact_phone: spot.contact_phone || '',
    contact_email: spot.contact_email || '',
    contact_facebook: spot.contact_facebook || '',
    image_url: spot.image_url || '',
    gallery: Array.isArray(spot.gallery) ? spot.gallery : [],
  };
}

function MediaThumbnailStrip({ mediaList, onOpenLightbox }) {
  if (!Array.isArray(mediaList) || mediaList.length === 0) return null;

  return (
    <div className="mt-2.5 flex flex-wrap gap-2">
      {mediaList.map((item, idx) => (
        <button
          key={item.id || idx}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenLightbox({ items: mediaList, index: idx });
          }}
          aria-label={`Inspect attached ${item.type}`}
          className="relative w-14 h-14 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 hover:ring-2 hover:ring-[#0A2E52] transition-all cursor-pointer group shrink-0"
        >
          {item.type === 'image' ? (
            <img
              src={item.url}
              alt={item.name || 'Visitor attachment'}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
          ) : (
            <>
              <video
                src={item.url}
                muted
                playsInline
                preload="metadata"
                className="w-full h-full object-cover opacity-90"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                <span className="w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center">
                  <Play className="w-2.5 h-2.5 fill-white ml-0.5" />
                </span>
              </span>
            </>
          )}
        </button>
      ))}
    </div>
  );
}

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const spots = usePasigSpots();
  const advisory = useFerryAdvisory();
  const reports = usePasigReports();

  const [activeTab, setActiveTab] = useState('spots');

  // Admin Guide Modal (triggered from Navbar "Admin Guide" button)
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Spots filter & search
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Spot Add/Edit Modal & AI Research State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [formState, setFormState] = useState(() => buildEmptyForm());
  const [editorMode, setEditorMode] = useState('manual'); // 'manual' | 'ai'
  const [aiUpdateScope, setAiUpdateScope] = useState('all'); // 'all' | 'empty'
  const [isAiResearching, setIsAiResearching] = useState(false);
  const [aiResearchBanner, setAiResearchBanner] = useState(null);
  const [resolvingReportId, setResolvingReportId] = useState(null);

  // Quick Closure Note Modal
  const [closureTarget, setClosureTarget] = useState(null);
  const [closureNoteInput, setClosureNoteInput] = useState('');

  // Confirm Modals
  const [spotToDelete, setSpotToDelete] = useState(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [reportActionTarget, setReportActionTarget] = useState(null);

  // Enlarged Report / Flagged Review Inspection Modal
  const [inspectedReport, setInspectedReport] = useState(null);

  // Media Lightbox Modal (for inspecting attached review photos/videos)
  const [lightbox, setLightbox] = useState(null);

  // Ferry Advisory Form
  const [advisoryStatus, setAdvisoryStatus] = useState(advisory.status);
  const [advisoryHeadline, setAdvisoryHeadline] = useState(advisory.headline);

  // Reviews Moderation State
  const [reviewFilter, setReviewFilter] = useState('all');
  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewsVersion, setReviewsVersion] = useState(0);

  // Reports Moderation State ('Pending' | 'Completed')
  const [reportStatusFilter, setReportStatusFilter] = useState('Pending');
  const [reportTypeFilter, setReportTypeFilter] = useState('all'); // 'all' | 'spot_info' | 'review'

  // Reset public directory navbar mode while on the Admin Dashboard
  useEffect(() => {
    sessionStorage.removeItem('pasigspot_admin_public_view');
    window.dispatchEvent(new Event('pasigspot:public-view-change'));
  }, []);

  // Keep Live Ferry Advisory form aligned when store updates
  useEffect(() => {
    setAdvisoryStatus(advisory.status);
    setAdvisoryHeadline(advisory.headline);
  }, [advisory.status, advisory.headline]);

  // Listen for Navbar "Admin Guide" button click
  useEffect(() => {
    const handleOpenGuideEvent = () => setIsGuideOpen(true);
    window.addEventListener('pasigspot:open-admin-guide', handleOpenGuideEvent);
    return () => {
      window.removeEventListener(
        'pasigspot:open-admin-guide',
        handleOpenGuideEvent
      );
    };
  }, []);

  // Keep admin reviews synced when visitor edits/adds/deletes reviews
  useEffect(() => {
    const syncReviews = () => setReviewsVersion((v) => v + 1);
    window.addEventListener(REVIEWS_EVENT, syncReviews);
    return () => window.removeEventListener(REVIEWS_EVENT, syncReviews);
  }, []);

  // Escape key closes active overlay in priority order
  useEffect(() => {
    if (
      !lightbox &&
      !inspectedReport &&
      !closureTarget &&
      !isEditorOpen &&
      !isGuideOpen
    ) {
      return;
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (lightbox) {
          setLightbox(null);
        } else if (inspectedReport) {
          setInspectedReport(null);
        } else if (closureTarget) {
          setClosureTarget(null);
        } else if (isEditorOpen) {
          setIsEditorOpen(false);
        } else if (isGuideOpen) {
          setIsGuideOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightbox, inspectedReport, closureTarget, isEditorOpen, isGuideOpen]);

  const allReviews = useMemo(() => {
    void reviewsVersion;
    return getAllReviewsForAdmin(spots);
  }, [spots, reviewsVersion]);

  const openSpotsCount = spots.filter((s) => s.status === 'Open').length;
  const closedSpotsCount = spots.length - openSpotsCount;
  const openFerryAccessibleCount = spots.filter(
    (s) => Number(s.is_ferry_accessible) === 1 && s.status === 'Open'
  ).length;
  const userSubmittedReviewsCount = allReviews.filter(
    (r) => r.isUserSubmitted
  ).length;
  const pendingReportsCount = reports.filter(
    (r) => r.status === 'Pending'
  ).length;
  const completedReportsCount = reports.length - pendingReportsCount;

  const ferryStatusShort =
    advisory.status === 'Limited Service' ? 'Limited' : advisory.status;

  const filteredSpots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return spots.filter((spot) => {
      if (categoryFilter !== 'All' && spot.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'All' && spot.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        spot.name.toLowerCase().includes(q) ||
        (spot.barangay || '').toLowerCase().includes(q) ||
        (spot.nearest_ferry_station || '').toLowerCase().includes(q)
      );
    });
  }, [spots, searchQuery, categoryFilter, statusFilter]);

  const filteredReviews = useMemo(() => {
    const q = reviewSearch.trim().toLowerCase();
    return allReviews.filter((r) => {
      if (reviewFilter === 'user' && !r.isUserSubmitted) return false;
      if (reviewFilter === 'seed' && r.isUserSubmitted) return false;
      if (!q) return true;
      return (
        (r.author || '').toLowerCase().includes(q) ||
        (r.spotName || '').toLowerCase().includes(q) ||
        (r.comment || '').toLowerCase().includes(q)
      );
    });
  }, [allReviews, reviewFilter, reviewSearch]);

  const filteredReports = useMemo(() => {
    return reports.filter((rep) => {
      if (reportStatusFilter === 'Pending' && rep.status !== 'Pending') {
        return false;
      }
      if (reportStatusFilter === 'Completed' && rep.status === 'Pending') {
        return false;
      }
      if (reportTypeFilter !== 'all' && rep.type !== reportTypeFilter) {
        return false;
      }
      return true;
    });
  }, [reports, reportStatusFilter, reportTypeFilter]);

  const previewSpot = useMemo(() => {
    const theme = getCategoryTheme(formState.category);
    const hasExistingGallery =
      Array.isArray(formState.gallery) && formState.gallery.length > 0;

    return {
      ...formState,
      name: formState.name.trim() || 'New Pasig Destination',
      gallery: hasExistingGallery
        ? formState.gallery
        : [
            {
              url: formState.image_url || '',
              caption: formState.name.trim() || 'Destination Preview',
              theme,
            },
          ],
    };
  }, [formState]);

  const handleOpenCreateModal = () => {
    setFormState(buildEmptyForm());
    setEditorMode('manual');
    setAiUpdateScope('all');
    setAiResearchBanner(null);
    setResolvingReportId(null);
    setIsEditorOpen(true);
  };

  const handleOpenEditModal = (spot, linkedReportId = null) => {
    setFormState(spotToForm(spot));
    setEditorMode('manual');
    setAiUpdateScope('all');
    setAiResearchBanner(null);
    setResolvingReportId(linkedReportId);
    setIsEditorOpen(true);
  };

  const handleRunAiAutoFill = async (overrideScope) => {
    const targetName = formState.name.trim();
    if (!targetName) {
      showToast({
        type: 'error',
        title: 'Enter a spot name first',
        message: 'Type a Pasig destination name so AI can research its details.',
      });
      return;
    }

    const scopeToUse = overrideScope || aiUpdateScope;
    setIsAiResearching(true);

    try {
      const researched = await researchPasigSpotWithAI(targetName);
      let updatedFieldsCount = 0;

      setFormState((prev) => {
        const shouldFill = (currentVal) => {
          if (scopeToUse === 'all') return true;
          return !String(currentVal || '').trim();
        };

        const next = { ...prev };

        if (shouldFill(prev.barangay)) {
          next.barangay = researched.barangay;
          updatedFieldsCount += 1;
        }
        if (scopeToUse === 'all') {
          next.category = researched.category;
          updatedFieldsCount += 1;
        }
        if (shouldFill(prev.address)) {
          next.address = researched.address;
          updatedFieldsCount += 1;
        }
        if (shouldFill(prev.operating_hours) || scopeToUse === 'all') {
          next.operating_hours = researched.operating_hours;
          updatedFieldsCount += 1;
        }
        if (scopeToUse === 'all') {
          next.entrance_fee = researched.entrance_fee;
          next.entrance_fee_label = researched.entrance_fee_label;
          updatedFieldsCount += 1;
        }
        if (shouldFill(prev.tagline)) {
          next.tagline = researched.tagline;
          updatedFieldsCount += 1;
        }
        if (shouldFill(prev.description)) {
          next.description = researched.description;
          updatedFieldsCount += 1;
        }
        if (shouldFill(prev.highlightsText)) {
          next.highlightsText = researched.highlightsText;
          updatedFieldsCount += 1;
        }
        if (scopeToUse === 'all') {
          next.is_ferry_accessible = researched.is_ferry_accessible;
          next.nearest_ferry_station = researched.nearest_ferry_station;
          updatedFieldsCount += 1;
        }
        if (shouldFill(prev.ferry_guide)) {
          next.ferry_guide = researched.ferry_guide;
          updatedFieldsCount += 1;
        }
        if (shouldFill(prev.jeepney_guide)) {
          next.jeepney_guide = researched.jeepney_guide;
          updatedFieldsCount += 1;
        }

        return next;
      });

      setAiResearchBanner({
        source: researched.sourceLabel,
        count: updatedFieldsCount,
        spotName: researched.name,
      });

      showToast({
        type: 'success',
        title: 'AI details ready for review',
        message: `Researched ${researched.name}. Verify the suggested details before saving.`,
      });
    } finally {
      setIsAiResearching(false);
    }
  };

  const handleSaveSpotSubmit = (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.barangay.trim()) {
      showToast({
        type: 'error',
        title: 'Missing required fields',
        message: 'Please provide both the destination name and barangay.',
      });
      return;
    }

    const highlights = formState.highlightsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const isEditingSpot = Boolean(formState.spot_id);
    const defaultTheme = getCategoryTheme(formState.category);
    const existingGallery =
      Array.isArray(formState.gallery) && formState.gallery.length > 0
        ? formState.gallery
        : [
            {
              url: formState.image_url || '',
              caption: formState.name.trim(),
              theme: defaultTheme,
            },
          ];

    const numericFee = Number(formState.entrance_fee) || 0;
    const rawFeeLabel = formState.entrance_fee_label.trim();
    const resolvedFeeLabel =
      numericFee > 0 && (!rawFeeLabel || rawFeeLabel.toLowerCase() === 'free')
        ? `₱${numericFee.toFixed(2)}`
        : rawFeeLabel || (numericFee === 0 ? 'Free' : `₱${numericFee.toFixed(2)}`);

    const saved = saveSpot({
      ...formState,
      name: formState.name.trim(),
      tagline: formState.tagline.trim(),
      barangay: formState.barangay.trim(),
      address:
        formState.address.trim() ||
        `Brgy. ${formState.barangay.trim()}, Pasig City`,
      entrance_fee: numericFee,
      entrance_fee_label: resolvedFeeLabel,
      highlights,
      image_url: formState.image_url || '',
      gallery: existingGallery,
    });

    if (resolvingReportId) {
      updateReportStatus(resolvingReportId, 'Resolved');
      setResolvingReportId(null);
    }

    setIsEditorOpen(false);
    showToast({
      type: 'success',
      title: isEditingSpot ? 'Destination updated' : 'New destination published',
      message: `${saved.name} is now live across PasigSpot.`,
    });
  };

  const handleStatusButtonClick = (spot) => {
    if (spot.status === 'Open') {
      setClosureTarget(spot);
      setClosureNoteInput(
        spot.closure_note ||
          'Temporarily closed for scheduled maintenance and grounds upkeep.'
      );
    } else {
      toggleSpotStatus(spot.spot_id, '');
      showToast({
        type: 'success',
        title: 'Destination reopened',
        message: `${spot.name} is now marked Open to visitors.`,
      });
    }
  };

  const handleConfirmCloseSpot = (e) => {
    e.preventDefault();
    if (!closureTarget) return;
    toggleSpotStatus(closureTarget.spot_id, closureNoteInput.trim());
    showToast({
      type: 'info',
      title: 'Destination marked Closed',
      message: `Visitors will see your closure notice on ${closureTarget.name}.`,
    });
    setClosureTarget(null);
    setClosureNoteInput('');
  };

  const handleConfirmDeleteSpot = () => {
    if (!spotToDelete) return;
    const removedName = spotToDelete.name;
    deleteSpot(spotToDelete.spot_id);
    setSpotToDelete(null);
    showToast({
      type: 'info',
      title: 'Destination removed',
      message: `${removedName} has been removed from the directory.`,
    });
  };

  const handleConfirmResetDefaults = () => {
    resetSpotsToDefault();
    setIsResetConfirmOpen(false);
    showToast({
      type: 'success',
      title: 'Directory restored',
      message: 'All default Pasig City destinations have been restored.',
    });
  };

  const handlePublishAdvisory = (e) => {
    e.preventDefault();
    const updated = updateFerryAdvisory({
      status: advisoryStatus,
      headline: advisoryHeadline,
    });
    setAdvisoryStatus(updated.status);
    setAdvisoryHeadline(updated.headline);
    showToast({
      type: 'success',
      title: 'Live Ferry Advisory updated',
      message: 'Commuters now see the updated MMDA Pasig Ferry status.',
    });
  };

  const handleConfirmDeleteReview = () => {
    if (!reviewToDelete) return;
    deleteSpotReview(reviewToDelete.spotId, reviewToDelete.id);
    setReviewsVersion((v) => v + 1);
    setReviewToDelete(null);
    showToast({
      type: 'info',
      title: 'Review removed',
      message: `Removed review by ${reviewToDelete.author}.`,
    });
  };

  const handleConfirmReportReviewRemoval = () => {
    if (!reportActionTarget?.report) return;
    const { report } = reportActionTarget;
    if (report.reviewId) {
      deleteSpotReview(report.spotId, report.reviewId);
      setReviewsVersion((v) => v + 1);
    }
    updateReportStatus(report.id, 'Resolved');
    setReportActionTarget(null);
    setInspectedReport(null);
    showToast({
      type: 'success',
      title: 'Review removed & report resolved',
      message: `Removed flagged review by ${report.reviewAuthor || 'visitor'}.`,
    });
  };

  const handleResolveOrDismissReport = (reportId, nextStatus, label) => {
    updateReportStatus(reportId, nextStatus);
    if (inspectedReport?.id === reportId) {
      setInspectedReport(null);
    }
    showToast({
      type: nextStatus === 'Resolved' ? 'success' : 'info',
      title: label,
      message: `Report status updated to ${nextStatus}.`,
    });
  };

  const inputClassName =
    'w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0A2E52] focus:ring-2 focus:ring-[#0A2E52]/10 transition-colors';

  const isEditing = Boolean(formState.spot_id);

  const inspectedLiveReport = inspectedReport
    ? reports.find((r) => r.id === inspectedReport.id) || inspectedReport
    : null;

  const inspectedLiveReview =
    inspectedLiveReport && inspectedLiveReport.type === 'review'
      ? allReviews.find(
          (r) =>
            Number(r.spotId) === Number(inspectedLiveReport.spotId) &&
            r.id === inspectedLiveReport.reviewId
        )
      : null;

  const inspectedTargetSpot = inspectedLiveReport
    ? spots.find(
        (s) => Number(s.spot_id) === Number(inspectedLiveReport.spotId)
      )
    : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* ==================== TOURISM DASHBOARD HEADER WITH CITYSCAPE ==================== */}
      <section className="relative w-full bg-gradient-to-b from-[#F4F9FE] via-[#EEF5FC] to-[#E6F0FA] border-b border-slate-200/80 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 z-0 pointer-events-none opacity-95">
          <PasigCityscapeBanner />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-9">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0A2E52] tracking-tight">
                Tourism dashboard
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Manage Pasig&apos;s destinations and keep every commute informed.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/explore"
                onClick={() => {
                  sessionStorage.setItem('pasigspot_admin_public_view', 'true');
                  window.dispatchEvent(new Event('pasigspot:public-view-change'));
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/95 hover:bg-white border border-slate-200/90 hover:border-[#0A2E52]/35 text-xs sm:text-sm font-semibold text-[#0A2E52] shadow-2xs transition-colors"
              >
                <span>View Public Directory</span>
                <ExternalLink className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={handleOpenCreateModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold shadow-2xs transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Spot</span>
              </button>
            </div>
          </div>

          {/* 5 Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mt-6">
            {/* Total Tourist Spots */}
            <div className="bg-white/95 backdrop-blur-xs rounded-xl border border-slate-200/80 p-4 xl:p-5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2.5">
                <span className="text-xs font-semibold text-slate-500">
                  Total Tourist Spots
                </span>
                <span className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#1D5B96] flex items-center justify-center shrink-0">
                  <LayoutGrid className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-3">
                <span className="text-2xl font-bold text-[#0A2E52] leading-none">
                  {spots.length}
                </span>
                <span className="text-xs text-slate-400 font-medium truncate">
                  Across Pasig City
                </span>
              </div>
            </div>

            {/* Open Destinations */}
            <div className="bg-white/95 backdrop-blur-xs rounded-xl border border-slate-200/80 p-4 xl:p-5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2.5">
                <span className="text-xs font-semibold text-slate-500">
                  Open Destinations
                </span>
                <span className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#1D5B96] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-3">
                <span className="text-2xl font-bold text-[#0A2E52] leading-none">
                  {openSpotsCount}
                </span>
                <span className="text-xs text-slate-400 font-medium truncate">
                  Ready for visitors
                </span>
              </div>
            </div>

            {/* Temporarily Closed */}
            <div className="bg-white/95 backdrop-blur-xs rounded-xl border border-slate-200/80 p-4 xl:p-5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2.5">
                <span className="text-xs font-semibold text-slate-500">
                  Temporarily Closed
                </span>
                <span className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#1D5B96] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-3">
                <span className="text-2xl font-bold text-[#0A2E52] leading-none">
                  {closedSpotsCount}
                </span>
                <span className="text-xs text-slate-400 font-medium truncate">
                  Needs a status update
                </span>
              </div>
            </div>

            {/* Ferry-Accessible */}
            <div className="bg-white/95 backdrop-blur-xs rounded-xl border border-slate-200/80 p-4 xl:p-5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2.5">
                <span className="text-xs font-semibold text-slate-500">
                  Ferry-Accessible
                </span>
                <span className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#1D5B96] flex items-center justify-center shrink-0">
                  <Ship className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-3">
                <span className="text-2xl font-bold text-[#0A2E52] leading-none">
                  {openFerryAccessibleCount}
                </span>
                <span className="text-xs text-slate-400 font-medium truncate">
                  Open ferry-linked spots
                </span>
              </div>
            </div>

            {/* Pasig Ferry Status */}
            <div
              onClick={() => setActiveTab('advisory')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('advisory');
                }
              }}
              className="bg-white/95 backdrop-blur-xs rounded-xl border border-slate-200/80 hover:border-[#0A2E52]/30 p-4 xl:p-5 shadow-2xs flex flex-col justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2.5">
                <span className="text-xs font-semibold text-slate-500">
                  Pasig Ferry Status
                </span>
                <span className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#1D5B96] flex items-center justify-center shrink-0">
                  <Radio className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-3">
                <span className="text-2xl font-bold text-[#0A2E52] leading-none">
                  {ferryStatusShort}
                </span>
                <span className="text-xs text-slate-400 font-medium truncate">
                  MMDA Ferry
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-8">
        {/* Workspace Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <button
            type="button"
            onClick={() => setActiveTab('spots')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'spots'
                ? 'bg-[#0A2E52] text-white shadow-2xs'
                : 'bg-white border border-slate-200/90 text-slate-600 hover:bg-[#EEF4F9] hover:text-[#0A2E52]'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Destinations ({spots.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('advisory')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'advisory'
                ? 'bg-[#0A2E52] text-white shadow-2xs'
                : 'bg-white border border-slate-200/90 text-slate-600 hover:bg-[#EEF4F9] hover:text-[#0A2E52]'
            }`}
          >
            <Ship className="w-4 h-4" />
            <span>Live Ferry Advisory</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'reviews'
                ? 'bg-[#0A2E52] text-white shadow-2xs'
                : 'bg-white border border-slate-200/90 text-slate-600 hover:bg-[#EEF4F9] hover:text-[#0A2E52]'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Review Moderation ({allReviews.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'reports'
                ? 'bg-[#0A2E52] text-white shadow-2xs'
                : 'bg-white border border-slate-200/90 text-slate-600 hover:bg-[#EEF4F9] hover:text-[#0A2E52]'
            }`}
          >
            <Flag className="w-4 h-4" />
            <span>Visitor Reports</span>
            {pendingReportsCount > 0 && (
              <span
                className={`px-2 py-0.5 rounded-md text-xs font-bold ${
                  activeTab === 'reports'
                    ? 'bg-amber-400 text-[#0A2E52]'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {pendingReportsCount}
              </span>
            )}
          </button>
        </div>

        {/* ==================== TAB 1: DESTINATIONS DIRECTORY ==================== */}
        {activeTab === 'spots' && (
          <div className="space-y-6">
            {/* Search & Filter Toolbar */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search spot name, barangay, or ferry station..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0A2E52]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filter by category"
                  className="px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:border-[#0A2E52]"
                >
                  <option value="All">All Categories</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by status"
                  className="px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:border-[#0A2E52]"
                >
                  <option value="All">All Statuses</option>
                  <option value="Open">Open Only</option>
                  <option value="Closed">Closed Only</option>
                </select>

                <button
                  type="button"
                  onClick={() => setIsResetConfirmOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-[#0A2E52] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Defaults</span>
                </button>
              </div>
            </div>

            {/* Destinations Table */}
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
              {filteredSpots.length === 0 ? (
                <div className="py-16 px-4 text-center">
                  <p className="text-base font-bold text-[#0A2E52]">
                    No matching destinations
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-5">
                    Try clearing your filters or add a new Pasig City spot.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCategoryFilter('All');
                      setStatusFilter('All');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#EEF4F9] text-[#0A2E52] text-xs font-semibold hover:bg-[#E1ECF7] cursor-pointer"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200/80 bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-5">Destination</th>
                        <th className="py-3.5 px-4">Category</th>
                        <th className="py-3.5 px-4">Nearest Ferry</th>
                        <th className="py-3.5 px-4">Admission</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredSpots.map((spot) => {
                        const isOpen = spot.status === 'Open';
                        const hasFerry = Number(spot.is_ferry_accessible) === 1;

                        return (
                          <tr
                            key={spot.spot_id}
                            className="hover:bg-[#F8FAFC]/80 transition-colors"
                          >
                            <td className="py-4 px-5">
                              <div className="flex items-center gap-3.5">
                                <div className="w-14 h-11 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                                  <SpotImage
                                    spot={spot}
                                    theme={getCategoryTheme(spot.category)}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <Link
                                    to={`/spots/${spot.spot_id}`}
                                    className="font-bold text-[#0A2E52] hover:underline block truncate max-w-[260px]"
                                  >
                                    {spot.name}
                                  </Link>
                                  <p className="text-xs text-slate-500 truncate max-w-[260px]">
                                    Brgy. {spot.barangay} •{' '}
                                    {spot.operating_hours}
                                  </p>
                                  {!isOpen && spot.closure_note && (
                                    <p className="text-[11px] text-red-600 mt-0.5 truncate max-w-[260px]">
                                      Note: {spot.closure_note}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="py-4 px-4">
                              <span className="inline-block px-2.5 py-1 rounded-md bg-[#EEF4F9] text-[#0A2E52] text-xs font-semibold whitespace-nowrap">
                                {spot.category}
                              </span>
                            </td>

                            <td className="py-4 px-4 text-xs text-slate-600 whitespace-nowrap">
                              {hasFerry ? (
                                <span className="inline-flex items-center gap-1.5 font-medium text-[#1D5B96]">
                                  <Ship className="w-3.5 h-3.5" />
                                  {spot.nearest_ferry_station}
                                </span>
                              ) : (
                                <span className="text-slate-400">
                                  Jeepney / Trike
                                </span>
                              )}
                            </td>

                            <td className="py-4 px-4 text-xs font-semibold text-slate-700 whitespace-nowrap">
                              {Number(spot.entrance_fee) === 0
                                ? spot.entrance_fee_label || 'Free'
                                : `₱${Number(spot.entrance_fee).toFixed(2)}`}
                            </td>

                            <td className="py-4 px-4 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleStatusButtonClick(spot)}
                                title={
                                  isOpen
                                    ? 'Click to mark temporarily Closed'
                                    : 'Click to reopen destination'
                                }
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                                  isOpen
                                    ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                    : 'bg-red-50 text-red-700 hover:bg-red-100'
                                }`}
                              >
                                {isOpen ? (
                                  <>
                                    <Unlock className="w-3 h-3" />
                                    <span>Open</span>
                                  </>
                                ) : (
                                  <>
                                    <Lock className="w-3 h-3" />
                                    <span>Closed</span>
                                  </>
                                )}
                              </button>
                            </td>

                            <td className="py-4 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditModal(spot)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#0A2E52] hover:bg-[#EEF4F9] transition-colors cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setSpotToDelete(spot)}
                                  aria-label={`Delete ${spot.name}`}
                                  className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 hover:bg-red-50/70 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 2: LIVE FERRY ADVISORY ==================== */}
        {activeTab === 'advisory' && (
          <div className="w-full bg-white rounded-xl border border-slate-200/90 p-6 sm:p-10 shadow-2xs">
            <div className="flex items-start justify-between gap-6 pb-7 border-b border-slate-100">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#0A2E52]">
                  MMDA Pasig River Ferry Service Advisory
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                  Broadcast live ferry operating updates and weather notices
                  across the commuter guide.
                </p>
              </div>
              <Ship className="w-6 h-6 text-[#1D5B96] shrink-0" />
            </div>

            <form onSubmit={handlePublishAdvisory} className="mt-8 space-y-7">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Quick Status Templates
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {ADVISORY_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setAdvisoryStatus(preset.status);
                        setAdvisoryHeadline(preset.headline);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-[#0A2E52]/40 hover:bg-[#EEF4F9]/60 text-xs sm:text-sm font-semibold text-[#0A2E52] transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0A2E52] mb-2.5">
                  Operational Status
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {['Operating', 'Limited Service', 'Suspended'].map((st) => {
                    const active = advisoryStatus === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setAdvisoryStatus(st)}
                        className={`py-3 px-4 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0A2E52] border-[#0A2E52] text-white'
                            : 'bg-[#F8FAFC] border-slate-200 text-slate-700 hover:border-[#0A2E52]/40'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0A2E52] mb-2.5">
                  Public Advisory Banner Message
                </label>
                <textarea
                  rows={4}
                  value={advisoryHeadline}
                  onChange={(e) => setAdvisoryHeadline(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed focus:outline-none focus:border-[#0A2E52]"
                  placeholder="Enter live ferry schedule or weather advisory..."
                />
              </div>

              <div className="w-full rounded-xl bg-[#EEF4F9] border border-[#DCE8F5] p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D5B96] mb-2">
                  Live Commuter Banner Preview
                </p>
                <div className="flex items-start gap-3 text-xs sm:text-sm text-[#0A2E52] font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{advisoryHeadline}</span>
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  className="px-7 py-3 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  Publish Advisory
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ==================== TAB 3: REVIEW MODERATION ==================== */}
        {activeTab === 'reviews' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={reviewSearch}
                  onChange={(e) => setReviewSearch(e.target.value)}
                  placeholder="Search by author, destination, or review text..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#0A2E52]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: `All (${allReviews.length})` },
                  {
                    id: 'user',
                    label: `Visitor Posts (${userSubmittedReviewsCount})`,
                  },
                  {
                    id: 'seed',
                    label: `Verified Seed (${
                      allReviews.length - userSubmittedReviewsCount
                    })`,
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setReviewFilter(opt.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      reviewFilter === opt.id
                        ? 'bg-[#0A2E52] text-white'
                        : 'bg-[#F8FAFC] text-slate-600 hover:bg-[#EEF4F9]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/90 divide-y divide-slate-100 shadow-2xs">
              {filteredReviews.length === 0 ? (
                <div className="py-14 px-4 text-center text-sm text-slate-500">
                  No reviews match your filter.
                </div>
              ) : (
                filteredReviews.map((review) => (
                  <div
                    key={`${review.spotId}-${review.id}`}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#0A2E52]">
                          {review.author}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            review.isUserSubmitted
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-[#EEF4F9] text-[#1D5B96]'
                          }`}
                        >
                          {review.isUserSubmitted
                            ? 'Visitor Submission'
                            : 'Verified Seed'}
                        </span>
                        <span className="text-xs text-slate-400">•</span>
                        <Link
                          to={`/spots/${review.spotId}`}
                          className="text-xs font-semibold text-[#1D5B96] hover:underline"
                        >
                          {review.spotName}
                        </Link>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {Number(review.rating).toFixed(1)}
                        </span>
                        <span>• {review.date}</span>
                        {review.editedAt && (
                          <span className="font-medium text-slate-600">
                            • (Edited)
                          </span>
                        )}
                        {review.commuteMode && (
                          <span>• {review.commuteMode}</span>
                        )}
                      </div>

                      {review.comment && (
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                          {review.comment}
                        </p>
                      )}

                      <MediaThumbnailStrip
                        mediaList={review.media}
                        onOpenLightbox={setLightbox}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setReviewToDelete(review)}
                      className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50/70 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 4: VISITOR REPORTS QUEUE ==================== */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            {/* Filter Toolbar: Types on Left, Pending / Resolved & Dismissed on Right */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 sm:px-5 sm:py-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Left: Report Types */}
              <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#F8FAFC] border border-slate-200/80 w-fit">
                {[
                  { id: 'all', label: 'All Types' },
                  { id: 'spot_info', label: 'Outdated Info' },
                  { id: 'review', label: 'Flagged Reviews' },
                ].map((t) => {
                  const active = reportTypeFilter === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setReportTypeFilter(t.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-white text-[#0A2E52] shadow-2xs border border-slate-200/80'
                          : 'text-slate-600 hover:text-[#0A2E52]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* Right: Status Toggle (Pending & Resolved / Dismissed only) */}
              <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#F8FAFC] border border-slate-200/80 w-fit">
                {[
                  { id: 'Pending', label: `Pending (${pendingReportsCount})` },
                  {
                    id: 'Completed',
                    label: `Resolved / Dismissed (${completedReportsCount})`,
                  },
                ].map((opt) => {
                  const active = reportStatusFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setReportStatusFilter(opt.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0A2E52] text-white shadow-2xs'
                          : 'text-slate-600 hover:text-[#0A2E52]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean Clickable Reports List */}
            <div className="bg-white rounded-xl border border-slate-200/90 divide-y divide-slate-100 shadow-2xs overflow-hidden">
              {filteredReports.length === 0 ? (
                <div className="py-16 px-4 text-center">
                  <p className="text-base font-bold text-[#0A2E52]">
                    No reports in this view
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Visitor flags for outdated spot info or inappropriate
                    reviews will appear here.
                  </p>
                </div>
              ) : (
                filteredReports.map((report) => {
                  const isSpotInfo = report.type === 'spot_info';
                  const liveFlaggedReview = !isSpotInfo
                    ? allReviews.find(
                        (r) =>
                          Number(r.spotId) === Number(report.spotId) &&
                          r.id === report.reviewId
                      )
                    : null;

                  const reviewText =
                    liveFlaggedReview?.comment || report.reviewComment;

                  return (
                    <div
                      key={report.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setInspectedReport(report)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setInspectedReport(report);
                        }
                      }}
                      className="p-5 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors cursor-pointer group"
                    >
                      {/* Left Content */}
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm sm:text-[15px] font-bold text-[#0A2E52] group-hover:text-[#1D5B96] transition-colors">
                            {report.spotName}
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="text-xs sm:text-sm font-medium text-slate-600">
                            {report.category}
                          </span>
                        </div>

                        {isSpotInfo ? (
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                            {report.suggestedCorrection ? (
                              <>
                                <span className="font-semibold text-emerald-700">
                                  Suggested update:
                                </span>{' '}
                                {report.suggestedCorrection}
                              </>
                            ) : (
                              report.details
                            )}
                          </p>
                        ) : (
                          <div className="space-y-1">
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                              <span className="font-semibold text-slate-800">
                                {report.reviewAuthor || 'Visitor'}
                                {report.reviewRating
                                  ? ` (${Number(report.reviewRating).toFixed(
                                      1
                                    )} ★)`
                                  : ''}
                                :
                              </span>{' '}
                              {reviewText ? (
                                <span>&ldquo;{reviewText}&rdquo;</span>
                              ) : (
                                <span className="italic text-slate-400">
                                  No written comment
                                </span>
                              )}
                            </p>

                            {liveFlaggedReview?.media?.length > 0 && (
                              <MediaThumbnailStrip
                                mediaList={liveFlaggedReview.media}
                                onOpenLightbox={setLightbox}
                              />
                            )}
                          </div>
                        )}

                        <p className="text-[11px] text-slate-400 pt-0.5">
                          Reported by {report.reporterName} • {report.createdAt}
                        </p>
                      </div>

                      {/* Right Badges & Open Indicator */}
                      <div className="shrink-0 flex items-center gap-2 self-start sm:self-center">
                        <span
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                            isSpotInfo
                              ? 'bg-[#EEF4F9] text-[#1D5B96]'
                              : 'bg-amber-50 text-amber-800 border border-amber-200/80'
                          }`}
                        >
                          {isSpotInfo ? 'Outdated Spot Info' : 'Flagged Review'}
                        </span>

                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            report.status === 'Pending'
                              ? 'bg-amber-100 text-amber-800'
                              : report.status === 'Resolved'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {report.status}
                        </span>

                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#0A2E52] group-hover:translate-x-0.5 transition-all ml-0.5" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </main>

      {/* ==================== ENLARGED REPORT & FLAGGED REVIEW MODAL ==================== */}
      {inspectedLiveReport && (
        <div
          onClick={() => setInspectedReport(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspected-report-modal-title"
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[640px] max-h-[90vh] flex flex-col bg-white rounded-xl border border-slate-200/90 shadow-2xl overflow-hidden my-auto"
          >
            {/* Modal Header */}
            <div className="px-6 sm:px-7 pt-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h2
                  id="inspected-report-modal-title"
                  className="text-lg sm:text-xl font-bold text-[#0A2E52] tracking-tight"
                >
                  {inspectedLiveReport.spotName}
                </h2>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Reason:{' '}
                  <span className="font-semibold text-slate-700">
                    {inspectedLiveReport.category}
                  </span>{' '}
                  • Reported by {inspectedLiveReport.reporterName} on{' '}
                  {inspectedLiveReport.createdAt}
                  {inspectedLiveReport.resolvedAt
                    ? ` • ${inspectedLiveReport.status} ${inspectedLiveReport.resolvedAt}`
                    : ''}
                </p>

                {/* Mobile Badges */}
                <div className="flex sm:hidden flex-wrap items-center gap-1.5 mt-2.5">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                      inspectedLiveReport.type === 'spot_info'
                        ? 'bg-[#EEF4F9] text-[#1D5B96]'
                        : 'bg-amber-50 text-amber-800 border border-amber-200/80'
                    }`}
                  >
                    {inspectedLiveReport.type === 'spot_info'
                      ? 'Outdated Spot Info'
                      : 'Flagged Review'}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      inspectedLiveReport.status === 'Pending'
                        ? 'bg-amber-100 text-amber-800'
                        : inspectedLiveReport.status === 'Resolved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {inspectedLiveReport.status}
                  </span>
                </div>
              </div>

              {/* Desktop Badges + Close X */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="hidden sm:flex items-center gap-1.5">
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                      inspectedLiveReport.type === 'spot_info'
                        ? 'bg-[#EEF4F9] text-[#1D5B96]'
                        : 'bg-amber-50 text-amber-800 border border-amber-200/80'
                    }`}
                  >
                    {inspectedLiveReport.type === 'spot_info'
                      ? 'Outdated Spot Info'
                      : 'Flagged Review'}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      inspectedLiveReport.status === 'Pending'
                        ? 'bg-amber-100 text-amber-800'
                        : inspectedLiveReport.status === 'Resolved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {inspectedLiveReport.status}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setInspectedReport(null)}
                  aria-label="Close enlarged report view"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer sm:ml-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Enlarged Content Body */}
            <div className="px-6 sm:px-7 py-5 overflow-y-auto space-y-4">
              {inspectedLiveReport.type === 'review' ? (
                <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/90 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-base font-bold text-[#0A2E52]">
                        {inspectedLiveReport.reviewAuthor || 'Visitor'}
                      </p>
                      {(inspectedLiveReview?.date ||
                        inspectedLiveReview?.commuteMode) && (
                        <p className="text-xs text-slate-400 mt-0.5">
                          {inspectedLiveReview?.date || ''}
                          {inspectedLiveReview?.editedAt ? ' (Edited)' : ''}
                          {inspectedLiveReview?.commuteMode
                            ? ` • Arrived via: ${inspectedLiveReview.commuteMode}`
                            : ''}
                        </p>
                      )}
                    </div>

                    {inspectedLiveReport.reviewRating && (
                      <div className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-50 border border-amber-200/80 text-amber-600 text-sm font-bold">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        <span>
                          {Number(inspectedLiveReport.reviewRating).toFixed(1)}{' '}
                          / 5.0
                        </span>
                      </div>
                    )}
                  </div>

                  {inspectedLiveReview?.comment ||
                  inspectedLiveReport.reviewComment ? (
                    <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                      &ldquo;
                      {inspectedLiveReview?.comment ||
                        inspectedLiveReport.reviewComment}
                      &rdquo;
                    </p>
                  ) : (
                    <p className="text-sm italic text-slate-400">
                      (No written comment provided)
                    </p>
                  )}

                  {inspectedLiveReview?.media?.length > 0 && (
                    <div className="pt-1">
                      <p className="text-xs font-bold text-[#0A2E52] mb-1.5">
                        Attached Media (click to inspect full screen)
                      </p>
                      <MediaThumbnailStrip
                        mediaList={inspectedLiveReview.media}
                        onOpenLightbox={setLightbox}
                      />
                    </div>
                  )}

                  {!inspectedLiveReview && (
                    <p className="text-xs font-medium text-slate-400 pt-1">
                      Note: This review has already been removed from the
                      public listing.
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/90 p-5 space-y-3">
                  {inspectedLiveReport.suggestedCorrection && (
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
                        Suggested Update
                      </p>
                      <p className="text-sm sm:text-base font-semibold text-[#0A2E52] leading-relaxed">
                        {inspectedLiveReport.suggestedCorrection}
                      </p>
                    </div>
                  )}

                  {inspectedLiveReport.details && (
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Visitor Details
                      </p>
                      <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                        {inspectedLiveReport.details}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {inspectedLiveReport.type === 'review' &&
                inspectedLiveReport.details && (
                  <div className="rounded-xl bg-amber-50/60 border border-amber-200/80 p-4">
                    <p className="text-xs font-bold text-amber-900 mb-1">
                      Additional Reporter Context
                    </p>
                    <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed whitespace-pre-line">
                      {inspectedLiveReport.details}
                    </p>
                  </div>
                )}
            </div>

            {/* Modal Footer Actions */}
            <div className="px-6 sm:px-7 py-4 border-t border-slate-100 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
              <Link
                to={`/spots/${inspectedLiveReport.spotId}`}
                onClick={() => {
                  sessionStorage.setItem('pasigspot_admin_public_view', 'true');
                  window.dispatchEvent(new Event('pasigspot:public-view-change'));
                  setInspectedReport(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D5B96] hover:underline"
              >
                <span>Open Destination Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <div className="flex flex-wrap items-center gap-2">
                {inspectedLiveReport.status === 'Pending' ? (
                  <>
                    {inspectedLiveReport.type === 'spot_info' &&
                      inspectedTargetSpot && (
                        <button
                          type="button"
                          onClick={() => {
                            const reportId = inspectedLiveReport.id;
                            setInspectedReport(null);
                            handleOpenEditModal(inspectedTargetSpot, reportId);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit Spot &amp; Resolve</span>
                        </button>
                      )}

                    {inspectedLiveReport.type === 'review' &&
                      inspectedLiveReview && (
                        <button
                          type="button"
                          onClick={() =>
                            setReportActionTarget({
                              report: inspectedLiveReport,
                              removeReview: true,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove Review &amp; Resolve</span>
                        </button>
                      )}

                    <button
                      type="button"
                      onClick={() =>
                        handleResolveOrDismissReport(
                          inspectedLiveReport.id,
                          'Resolved',
                          'Report marked resolved'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Resolved</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleResolveOrDismissReport(
                          inspectedLiveReport.id,
                          'Dismissed',
                          'Report dismissed'
                        )
                      }
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        handleResolveOrDismissReport(
                          inspectedLiveReport.id,
                          'Pending',
                          'Report reopened'
                        )
                      }
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Reopen
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteReport(inspectedLiveReport.id);
                        setInspectedReport(null);
                        showToast({
                          type: 'info',
                          title: 'Report entry deleted',
                          message:
                            'The report entry has been removed from the log.',
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-red-50/70 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Entry</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== FULL-SCREEN MEDIA LIGHTBOX ==================== */}
      {lightbox && lightbox.items[lightbox.index] && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full flex flex-col items-center"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close media viewer"
              className="self-end mb-2.5 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative w-full max-h-[78vh] rounded-xl overflow-hidden bg-black flex items-center justify-center">
              {lightbox.items[lightbox.index].type === 'image' ? (
                <img
                  src={lightbox.items[lightbox.index].url}
                  alt={
                    lightbox.items[lightbox.index].name || 'Review attachment'
                  }
                  className="max-h-[78vh] w-auto object-contain"
                />
              ) : (
                <video
                  src={lightbox.items[lightbox.index].url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[78vh] w-full object-contain"
                />
              )}

              {lightbox.items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) => ({
                        ...prev,
                        index:
                          prev.index === 0
                            ? prev.items.length - 1
                            : prev.index - 1,
                      }))
                    }
                    aria-label="Previous attachment"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-md cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) => ({
                        ...prev,
                        index:
                          prev.index === prev.items.length - 1
                            ? 0
                            : prev.index + 1,
                      }))
                    }
                    aria-label="Next attachment"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-md cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <p className="mt-2.5 text-xs text-white/75">
              {lightbox.index + 1} of {lightbox.items.length}
            </p>
          </div>
        </div>
      )}

      {/* ==================== PASIGSPOT ADMIN GUIDE MODAL ==================== */}
      {isGuideOpen && (
        <div
          onClick={() => setIsGuideOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pasigspot-admin-guide-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl border border-slate-200/90 shadow-2xl w-full max-w-[540px] max-h-[92vh] flex flex-col overflow-hidden my-auto"
          >
            {/* Header */}
            <div className="px-6 sm:px-7 pt-6 sm:pt-7 pb-3 flex items-start justify-between gap-4">
              <div>
                <h2
                  id="pasigspot-admin-guide-title"
                  className="text-xl font-bold text-[#0A2E52] tracking-tight"
                >
                  PasigSpot admin guide
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-500 mt-1.5 leading-relaxed">
                  New administrator? Follow these steps to keep the directory and
                  commuter information up to date.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsGuideOpen(false)}
                aria-label="Close admin guide"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Steps Body */}
            <div className="px-6 sm:px-7 pt-2 pb-6 sm:pb-7 overflow-y-auto space-y-3.5">
              {/* Step 1 */}
              <div className="rounded-xl bg-[#F4F7FB] border border-slate-200/70 p-4 sm:p-5">
                <h3 className="text-sm font-bold text-[#0A2E52]">
                  1. Add a tourist spot
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed mt-1.5">
                  Select Add New Spot. Enter the name, barangay, category,
                  entrance fee, operating hours, description, status, and
                  commute information. If you use AI auto-fill, review the
                  suggested details before saving the listing.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsGuideOpen(false);
                    handleOpenCreateModal();
                  }}
                  className="w-full mt-3.5 py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-xs font-bold text-[#0A2E52] text-center shadow-2xs transition-colors cursor-pointer"
                >
                  Add a new spot →
                </button>
              </div>

              {/* Step 2 */}
              <div className="rounded-xl bg-[#F4F7FB] border border-slate-200/70 p-4 sm:p-5">
                <h3 className="text-sm font-bold text-[#0A2E52]">
                  2. Update or remove a listing
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed mt-1.5">
                  In the dashboard, find a destination and select Edit. Update
                  its details, fees, or hours, and set its status to Open or
                  Temporarily Closed as needed. Save your changes. For outdated
                  entries, select Delete and review the confirmation before
                  proceeding.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsGuideOpen(false);
                    setActiveTab('spots');
                  }}
                  className="w-full mt-3.5 py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-xs font-bold text-[#0A2E52] text-center shadow-2xs transition-colors cursor-pointer"
                >
                  Open dashboard →
                </button>
              </div>

              {/* Step 3 */}
              <div className="rounded-xl bg-[#F4F7FB] border border-slate-200/70 p-4 sm:p-5">
                <h3 className="text-sm font-bold text-[#0A2E52]">
                  3. Review visitor reports &amp; advisories
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed mt-1.5">
                  Check the Visitor Reports tab to act on outdated spot hours or
                  fees, and moderate flagged reviews. Use Live Ferry Advisory to
                  broadcast schedule updates to commuters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsGuideOpen(false);
                    setActiveTab('reports');
                  }}
                  className="w-full mt-3.5 py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-xs font-bold text-[#0A2E52] text-center shadow-2xs transition-colors cursor-pointer"
                >
                  Open visitor reports →
                </button>
              </div>

              {/* Footer Reminder */}
              <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
                Before you publish: Verify destination details and commuter
                advisories. Always review AI-generated information.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ADD / EDIT DESTINATION MODAL ==================== */}
      {isEditorOpen && (
        <div
          onClick={() => setIsEditorOpen(false)}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl border border-slate-200/90 shadow-2xl w-full max-w-[620px] max-h-[90vh] flex flex-col overflow-hidden my-auto"
          >
            {/* Clean Modal Header */}
            <div className="px-6 sm:px-8 pt-6 sm:pt-7 pb-3 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-[22px] font-bold text-[#0A2E52] tracking-tight">
                  {isEditing ? 'Edit Destination' : 'Add New Tourist Spot'}
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
                  {resolvingReportId
                    ? 'Saving your changes will automatically mark the visitor report as Resolved.'
                    : isEditing
                    ? 'Choose whether to update destination details manually or let AI research and update them.'
                    : 'Add a place worth discovering—and help visitors get there.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form
              onSubmit={handleSaveSpotSubmit}
              className="px-6 sm:px-8 pt-2 pb-6 sm:pb-7 overflow-y-auto space-y-4 text-sm"
            >
              {/* Mode Switcher: Manual vs. AI Research & Auto-Fill / Update */}
              <div className="rounded-xl bg-[#F4F7FB] border border-slate-200/80 p-3.5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-[#1D5B96]" />
                    <span className="text-xs font-bold text-[#0A2E52]">
                      {isEditing ? 'Update Method' : 'Entry Method'}
                    </span>
                  </div>

                  <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
                    <button
                      type="button"
                      onClick={() => setEditorMode('manual')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        editorMode === 'manual'
                          ? 'bg-[#0A2E52] text-white'
                          : 'text-slate-600 hover:text-[#0A2E52]'
                      }`}
                    >
                      Manual
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorMode('ai')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        editorMode === 'ai'
                          ? 'bg-[#0A2E52] text-white'
                          : 'text-slate-600 hover:text-[#0A2E52]'
                      }`}
                    >
                      {isEditing ? 'AI Update' : 'AI Auto-Fill'}
                    </button>
                  </div>
                </div>

                {editorMode === 'ai' && (
                  <div className="pt-2.5 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-slate-600">Scope:</span>
                      <button
                        type="button"
                        onClick={() => setAiUpdateScope('all')}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                          aiUpdateScope === 'all'
                            ? 'bg-[#EEF4F9] border-[#1D5B96] text-[#0A2E52]'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        {isEditing ? 'Update all details' : 'Fill all details'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAiUpdateScope('empty')}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                          aiUpdateScope === 'empty'
                            ? 'bg-[#EEF4F9] border-[#1D5B96] text-[#0A2E52]'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        Fill empty fields only
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={isAiResearching}
                      onClick={() => handleRunAiAutoFill()}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {isAiResearching ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Researching...</span>
                        </>
                      ) : (
                        <span>
                          {isEditing
                            ? 'Research & Update'
                            : 'Research & Auto-Fill'}
                        </span>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* AI Verification Banner when AI has populated details */}
              {aiResearchBanner && (
                <div className="rounded-xl bg-[#EEF4F9] border border-[#DCE8F5] px-4 py-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#0A2E52]">
                      {aiResearchBanner.source} • {aiResearchBanner.count} fields
                      populated
                    </p>
                    <p className="text-xs text-[#1D5B96] mt-0.5">
                      Review the suggested details below and edit any field
                      manually before saving.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAiResearchBanner(null)}
                    aria-label="Dismiss AI notice"
                    className="text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Spot Name */}
              <div>
                <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                  Spot Name *
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) =>
                    setFormState({ ...formState, name: e.target.value })
                  }
                  placeholder="e.g., Capitol Commons Park"
                  className={inputClassName}
                />
              </div>

              {/* Barangay & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                    Barangay *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.barangay}
                    onChange={(e) =>
                      setFormState({ ...formState, barangay: e.target.value })
                    }
                    placeholder="e.g., Oranbo"
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                    Category
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState({ ...formState, category: e.target.value })
                    }
                    className={inputClassName}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Street Address */}
              <div>
                <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                  Street Address
                </label>
                <input
                  type="text"
                  value={formState.address}
                  onChange={(e) =>
                    setFormState({ ...formState, address: e.target.value })
                  }
                  placeholder="e.g., Meralco Ave. cor. Shaw Blvd., Brgy. Oranbo, Pasig City"
                  className={inputClassName}
                />
              </div>

              {/* Entrance Fee & Operating Hours */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                    Entrance Fee (₱, 0 = Free)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formState.entrance_fee}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        entrance_fee: e.target.value,
                      })
                    }
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                    Operating Hours
                  </label>
                  <input
                    type="text"
                    value={formState.operating_hours}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        operating_hours: e.target.value,
                      })
                    }
                    placeholder="e.g., 6:00 AM – 10:00 PM (Daily)"
                    className={inputClassName}
                  />
                </div>
              </div>

              {/* Status & Admission Policy Label */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                    Status
                  </label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState({ ...formState, status: e.target.value })
                    }
                    className={inputClassName}
                  >
                    <option value="Open">Open</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                    Admission Policy Label
                  </label>
                  <input
                    type="text"
                    value={formState.entrance_fee_label}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        entrance_fee_label: e.target.value,
                      })
                    }
                    placeholder="e.g., Free | Paid Amenities"
                    className={inputClassName}
                  />
                </div>
              </div>

              {/* Conditional Closure Note */}
              {formState.status === 'Closed' && (
                <div>
                  <label className="block text-xs font-bold text-red-700 mb-1.5">
                    Temporary Closure Advisory Note
                  </label>
                  <input
                    type="text"
                    value={formState.closure_note}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        closure_note: e.target.value,
                      })
                    }
                    placeholder="Explain reason or expected reopening date..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-red-50/70 border border-red-200 text-sm text-red-900 focus:outline-none focus:border-red-400"
                  />
                </div>
              )}

              {/* Spot Details Visual Preview */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-[#0A2E52]">
                    Spot Details Visual
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <ImageIcon className="w-3.5 h-3.5 text-[#1D5B96]" />
                    Auto-aligned with Spot Details
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 flex items-center gap-3.5">
                  <div className="w-24 h-16 rounded-lg overflow-hidden border border-slate-200 bg-white shrink-0">
                    <SpotImage
                      spot={previewSpot}
                      theme={getCategoryTheme(formState.category)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0A2E52]">
                      {isEditing &&
                      (formState.image_url ||
                        (Array.isArray(formState.gallery) &&
                          formState.gallery.some((g) => g.url)))
                        ? 'Curated Spot Gallery Active'
                        : `${formState.category} Visual Theme`}
                    </p>
                    <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                      Image uploads are disabled. Visuals on the Spot Details
                      page automatically match this destination&apos;s category
                      and curated directory gallery.
                    </p>
                  </div>
                </div>
              </div>

              {/* Tagline */}
              <div>
                <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                  Tagline
                </label>
                <input
                  type="text"
                  value={formState.tagline}
                  onChange={(e) =>
                    setFormState({ ...formState, tagline: e.target.value })
                  }
                  placeholder="Short one-line summary..."
                  className={inputClassName}
                />
              </div>

              {/* Destination Overview */}
              <div>
                <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                  Destination Overview
                </label>
                <textarea
                  rows={3}
                  value={formState.description}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      description: e.target.value,
                    })
                  }
                  placeholder="Describe the history, vibe, and visitor experience..."
                  className={inputClassName}
                />
              </div>

              {/* Highlights / Attractions */}
              <div>
                <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                  Highlights / Attractions (comma-separated)
                </label>
                <input
                  type="text"
                  value={formState.highlightsText}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      highlightsText: e.target.value,
                    })
                  }
                  placeholder="e.g., Heritage Gallery, River Promenade, Guided Tours"
                  className={inputClassName}
                />
              </div>

              {/* Grouped Sakay & Ferry Section Card */}
              <div className="rounded-xl bg-[#EEF4F9]/80 border border-[#DCE8F5] p-4 sm:p-5 space-y-4">
                <p className="text-xs font-bold text-[#0A2E52]">
                  Sakay &amp; Ferry Commute Guide
                </p>

                <div
                  className={`grid grid-cols-1 ${
                    Number(formState.is_ferry_accessible) === 1
                      ? 'sm:grid-cols-2'
                      : ''
                  } gap-4`}
                >
                  <div>
                    <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                      Pasig River Ferry Access
                    </label>
                    <select
                      value={formState.is_ferry_accessible}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          is_ferry_accessible: Number(e.target.value),
                        })
                      }
                      className={inputClassName}
                    >
                      <option value={1}>Accessible via Pasig Ferry</option>
                      <option value={0}>Not directly ferry-accessible</option>
                    </select>
                  </div>

                  {Number(formState.is_ferry_accessible) === 1 && (
                    <div>
                      <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                        Nearest Ferry Terminal
                      </label>
                      <select
                        value={formState.nearest_ferry_station}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            nearest_ferry_station: e.target.value,
                          })
                        }
                        className={inputClassName}
                      >
                        {FERRY_STATIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {Number(formState.is_ferry_accessible) === 1 && (
                  <div>
                    <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                      Ferry Commuter Instructions
                    </label>
                    <textarea
                      rows={2}
                      value={formState.ferry_guide}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          ferry_guide: e.target.value,
                        })
                      }
                      placeholder="e.g., Alight at San Joaquin Station, then take a Pasig Palengke jeepney. Fare: ₱13."
                      className={inputClassName}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#0A2E52] mb-1.5">
                    Jeepney &amp; Tricycle Commuter Instructions
                  </label>
                  <textarea
                    rows={2}
                    value={formState.jeepney_guide}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        jeepney_guide: e.target.value,
                      })
                    }
                    placeholder="e.g., From MRT Shaw Crossing, ride a Pasig Palengke jeepney. Fare: ₱15."
                    className={inputClassName}
                  />
                </div>
              </div>

              {/* Clean Footer Action Row */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-6 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold shadow-2xs transition-colors cursor-pointer"
                >
                  {isEditing ? 'Save Destination' : 'Save Tourist Spot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== TEMPORARY CLOSURE NOTE MODAL ==================== */}
      {closureTarget && (
        <div
          onClick={() => setClosureTarget(null)}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-2xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6"
          >
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0A2E52]">
                  Mark {closureTarget.name} as Closed?
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add a brief notice explaining why the spot is temporarily
                  closed to visitors.
                </p>
              </div>
            </div>

            <form onSubmit={handleConfirmCloseSpot} className="space-y-4">
              <textarea
                rows={3}
                value={closureNoteInput}
                onChange={(e) => setClosureNoteInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#0A2E52]"
                placeholder="e.g., Closed for scheduled grounds maintenance until Monday."
              />

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setClosureTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm Closure
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Destination Confirm Modal */}
      <ConfirmModal
        isOpen={Boolean(spotToDelete)}
        title="Delete this destination?"
        description={
          spotToDelete
            ? `${spotToDelete.name} will be permanently removed from the PasigSpot directory.`
            : ''
        }
        confirmLabel="Delete destination"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDeleteSpot}
        onCancel={() => setSpotToDelete(null)}
      />

      {/* Reset Defaults Confirm Modal */}
      <ConfirmModal
        isOpen={isResetConfirmOpen}
        title="Restore default Pasig destinations?"
        description="This will reset all custom edits, added spots, and closure statuses back to the original Pasig City directory."
        confirmLabel="Restore defaults"
        cancelLabel="Cancel"
        onConfirm={handleConfirmResetDefaults}
        onCancel={() => setIsResetConfirmOpen(false)}
      />

      {/* Delete Review Confirm Modal */}
      <ConfirmModal
        isOpen={Boolean(reviewToDelete)}
        title="Remove this review?"
        description={
          reviewToDelete
            ? `The review by ${reviewToDelete.author} on ${reviewToDelete.spotName} will be removed.`
            : ''
        }
        confirmLabel="Remove review"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDeleteReview}
        onCancel={() => setReviewToDelete(null)}
      />

      {/* Remove Flagged Review & Resolve Report Confirm Modal */}
      <ConfirmModal
        isOpen={Boolean(reportActionTarget)}
        title="Remove flagged review and resolve report?"
        description={
          reportActionTarget?.report
            ? `The review by ${
                reportActionTarget.report.reviewAuthor || 'this visitor'
              } on ${
                reportActionTarget.report.spotName
              } will be removed and the report will be marked Resolved.`
            : ''
        }
        confirmLabel="Remove review & resolve"
        cancelLabel="Cancel"
        onConfirm={handleConfirmReportReviewRemoval}
        onCancel={() => setReportActionTarget(null)}
      />
    </div>
  );
}