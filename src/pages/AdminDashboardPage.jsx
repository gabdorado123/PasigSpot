import { useEffect, useMemo, useState } from 'react';
import {
  Flag,
  MapPin,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
  ImagePlus,
} from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import PasigCityscapeBanner from '../components/PasigCityscapeBanner';
import { useToast } from '../context/useToast';
import {
  deleteSpot,
  saveSpot,
  uploadSpotImage,
  updateReport,
  usePasigReports,
  usePasigSpots,
} from '../data/pasigSpotsStore';
import {
  deleteSpotReview,
  getAllReviewsForAdmin,
} from '../data/pasigReviewsData';

const CATEGORIES = [
  'Nature & Parks',
  'Heritage & Culture',
  'Food & Lifestyle',
  'Religious',
];

const EMPTY_SPOT = {
  spot_id: null,
  name: '',
  barangay: '',
  address: '',
  category: 'Heritage & Culture',
  entrance_fee: '',
  operating_hours: '',
  description: '',
  status: 'Open',
  image_url: '',
  gallery_urls: [],
  closed_reason: '',
  contact_phone: '',
  facebook_url: '',
  contact_email: '',
};

const WEEKDAYS = [
  { value: 'Mon', label: 'Mon' },
  { value: 'Tue', label: 'Tue' },
  { value: 'Wed', label: 'Wed' },
  { value: 'Thu', label: 'Thu' },
  { value: 'Fri', label: 'Fri' },
  { value: 'Sat', label: 'Sat' },
  { value: 'Sun', label: 'Sun' },
];
const MAX_GALLERY_IMAGES = 12;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const fieldClassName =
  'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0A2E52] focus:outline-none focus:ring-2 focus:ring-[#0A2E52]/10';

function formatFee(value) {
  if (value == null || value === '') return 'Not listed';
  return Number(value) > 0 ? `₱${Number(value).toFixed(2)}` : 'Free';
}

function to24HourTime(value) {
  const match = value.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return '';
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === 'PM') hour += 12;
  return `${String(hour).padStart(2, '0')}:${match[2]}`;
}

function parseOperatingHours(value = '') {
  if (/open\s*24\s*hours/i.test(value)) {
    return { enabled: true, days: WEEKDAYS.map((day) => day.value), allDay: true, opensAt: '', closesAt: '' };
  }
  const times = value.match(
    /(\d{1,2}:\d{2}\s*(?:AM|PM))\s*(?:-|–|to)\s*(\d{1,2}:\d{2}\s*(?:AM|PM))/i
  );
  if (!times) {
    return { enabled: false, days: [], allDay: false, opensAt: '', closesAt: '' };
  }

  const dayText = value.replace(
    /\d{1,2}:\d{2}\s*(?:AM|PM)/gi,
    ''
  );
  let days = [];
  const range = dayText.match(
    /\b(mon|tue|wed|thu|fri|sat|sun)\w*\s*(?:-|–|to|through)\s*(mon|tue|wed|thu|fri|sat|sun)\w*/i
  );
  if (/daily|every day/i.test(dayText)) {
    days = WEEKDAYS.map((day) => day.value);
  } else if (range) {
    const start = WEEKDAYS.findIndex((day) =>
      day.value.toLowerCase().startsWith(range[1].slice(0, 3).toLowerCase())
    );
    const end = WEEKDAYS.findIndex((day) =>
      day.value.toLowerCase().startsWith(range[2].slice(0, 3).toLowerCase())
    );
    if (start >= 0 && end >= 0) {
      for (let index = start; ; index = (index + 1) % WEEKDAYS.length) {
        days.push(WEEKDAYS[index].value);
        if (index === end) break;
      }
    }
  } else {
    days = WEEKDAYS.filter((day) =>
      new RegExp(`\\b${day.value}\\w*\\b`, 'i').test(dayText)
    ).map((day) => day.value);
  }

  return {
    enabled: true,
    days: days.length ? days : WEEKDAYS.map((day) => day.value),
    allDay: false,
    opensAt: to24HourTime(times[1]),
    closesAt: to24HourTime(times[2]),
  };
}

function to12HourTime(value) {
  const [hourText, minutes] = value.split(':');
  const hour = Number(hourText);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  return `${hour % 12 || 12}:${minutes} ${suffix}`;
}

function getImageFileError(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    return 'Choose a PNG, JPEG, or WebP image.';
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return 'Image files must be 5 MB or smaller.';
  }
  return '';
}

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const { spots, error: spotsError } = usePasigSpots();
  const { reports, error: reportsError } = usePasigReports();
  const [activeTab, setActiveTab] = useState('spots');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [reportFilter, setReportFilter] = useState('Pending');
  const [reviews, setReviews] = useState([]);
  const [reviewsError, setReviewsError] = useState('');
  const [reviewsVersion, setReviewsVersion] = useState(0);
  const [showEditor, setShowEditor] = useState(false);
  const [spotForm, setSpotForm] = useState(EMPTY_SPOT);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleDays, setScheduleDays] = useState([]);
  const [scheduleModified, setScheduleModified] = useState(false);
  const [opensAt, setOpensAt] = useState('');
  const [closesAt, setClosesAt] = useState('');
  const [openAllDay, setOpenAllDay] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [linkedReportId, setLinkedReportId] = useState(null);
  const [spotToDelete, setSpotToDelete] = useState(null);
  const [reviewToHide, setReviewToHide] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let active = true;
    getAllReviewsForAdmin()
      .then((nextReviews) => {
        if (!active) return;
        setReviews(nextReviews);
        setReviewsError('');
      })
      .catch((error) => {
        if (active) setReviewsError(error.message);
      });

    return () => {
      active = false;
    };
  }, [reviewsVersion]);

  useEffect(() => {
    const refresh = () => setReviewsVersion((current) => current + 1);
    window.addEventListener('pasigspot:reviews-updated', refresh);
    return () =>
      window.removeEventListener('pasigspot:reviews-updated', refresh);
  }, []);

  const filteredSpots = useMemo(() => {
    const query = search.trim().toLowerCase();
    return spots.filter((spot) => {
      if (categoryFilter !== 'All' && spot.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'All' && spot.status !== statusFilter) return false;
      return (
        !query ||
        spot.name.toLowerCase().includes(query) ||
        spot.barangay.toLowerCase().includes(query)
      );
    });
  }, [spots, search, categoryFilter, statusFilter]);

  const visibleReviews = reviews.filter(
    (review) => Number(review.isHidden) !== 1
  );
  const filteredReports = reports.filter(
    (report) => reportFilter === 'All' || report.status === reportFilter
  );
  const pendingCount = reports.filter(
    (report) => report.status === 'Pending'
  ).length;

  const openNewSpot = () => {
    setSpotForm(EMPTY_SPOT);
    setScheduleEnabled(false);
    setScheduleDays([]);
    setScheduleModified(false);
    setOpensAt('');
    setClosesAt('');
    setOpenAllDay(false);
    setLinkedReportId(null);
    setActionError('');
    setShowEditor(true);
  };

  const openEditSpot = (spot, reportId = null) => {
    setSpotForm({
      ...EMPTY_SPOT,
      ...spot,
      gallery_urls: (spot.gallery || []).map((image) => image.url),
    });
    const schedule = parseOperatingHours(spot.operating_hours);
    setScheduleEnabled(schedule.enabled);
    setScheduleDays(schedule.days);
    setScheduleModified(false);
    setOpensAt(schedule.opensAt);
    setClosesAt(schedule.closesAt);
    setOpenAllDay(schedule.allDay);
    setLinkedReportId(reportId);
    setActionError('');
    setShowEditor(true);
  };

  const openReportSpot = (report) => {
    const spot = spots.find(
      (item) => Number(item.spot_id) === Number(report.spotId)
    );
    if (!spot) {
      setActionError('This tourist spot is no longer in the directory.');
      return;
    }
    openEditSpot(spot, report.id);
  };

  const handleSaveSpot = async (event) => {
    event.preventDefault();
    setActionError('');
    if (scheduleEnabled && scheduleDays.length === 0) {
      setActionError('Choose at least one day for the operating schedule.');
      return;
    }
    if (scheduleEnabled && !openAllDay && (!opensAt || !closesAt)) {
      setActionError('Choose both opening and closing times.');
      return;
    }
    const dayLabel =
      scheduleDays.length === WEEKDAYS.length
        ? 'Daily'
        : scheduleDays.join(', ');
    const operatingHours = !scheduleEnabled
      ? scheduleModified
        ? ''
        : spotForm.operating_hours || ''
      : openAllDay
        ? `${dayLabel} | Open 24 Hours`
        : `${dayLabel} | ${to12HourTime(opensAt)} - ${to12HourTime(closesAt)}`;
    const entranceFee =
      spotForm.entrance_fee === '' || spotForm.entrance_fee == null
        ? null
        : Number(spotForm.entrance_fee);
    try {
      if (linkedReportId) {
        await updateReport(linkedReportId, {
          status: 'Resolved',
          spotUpdate: {
            name: spotForm.name,
            barangay: spotForm.barangay,
            address: spotForm.address || null,
            category: spotForm.category,
            entrance_fee: entranceFee,
            operating_hours: operatingHours,
            description: spotForm.description,
            status: spotForm.status,
            image_url: spotForm.image_url || null,
            gallery_urls: spotForm.gallery_urls,
            closed_reason:
              spotForm.status === 'Closed' ? spotForm.closed_reason : null,
            contact_phone: spotForm.contact_phone || null,
            facebook_url: spotForm.facebook_url || null,
            contact_email: spotForm.contact_email || null,
          },
        });
      } else {
        await saveSpot({
          ...spotForm,
          entrance_fee: entranceFee,
          operating_hours: operatingHours,
          gallery_urls: spotForm.gallery_urls,
        });
      }
      setShowEditor(false);
      showToast({
        type: 'success',
        title: spotForm.spot_id ? 'Tourist spot updated' : 'Tourist spot added',
        message: `${spotForm.name} was saved to the directory.`,
      });
    } catch (error) {
      setActionError(error.message);
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setActionError('');
    const fileError = getImageFileError(file);
    if (fileError) {
      setActionError(fileError);
      event.target.value = '';
      return;
    }

    setUploadingImage(true);
    try {
      const imageUrl = await uploadSpotImage(file);
      setSpotForm((current) => ({ ...current, image_url: imageUrl }));
    } catch (error) {
      setActionError(error.message);
    } finally {
      setUploadingImage(false);
      event.target.value = '';
    }
  };

  const handleGalleryUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setActionError('');
    if (spotForm.gallery_urls.length + files.length > MAX_GALLERY_IMAGES) {
      setActionError(`A spot gallery can contain at most ${MAX_GALLERY_IMAGES} images.`);
      event.target.value = '';
      return;
    }
    const fileError = files.map(getImageFileError).find(Boolean);
    if (fileError) {
      setActionError(fileError);
      event.target.value = '';
      return;
    }

    setUploadingImage(true);
    const uploadedUrls = [];
    try {
      for (const file of files) {
        uploadedUrls.push(await uploadSpotImage(file));
      }
      setSpotForm((current) => ({
        ...current,
        gallery_urls: [...current.gallery_urls, ...uploadedUrls],
      }));
    } catch (error) {
      if (uploadedUrls.length) {
        setSpotForm((current) => ({
          ...current,
          gallery_urls: [...current.gallery_urls, ...uploadedUrls],
        }));
        setActionError(
          `Uploaded ${uploadedUrls.length} image(s), but another image failed: ${error.message}`
        );
      } else {
        setActionError(error.message);
      }
    } finally {
      setUploadingImage(false);
      event.target.value = '';
    }
  };

  const handleDeleteSpot = async () => {
    if (!spotToDelete) return;
    try {
      await deleteSpot(spotToDelete.spot_id);
      showToast({
        type: 'success',
        title: 'Tourist spot removed',
        message: `${spotToDelete.name} was removed from the directory.`,
      });
      setSpotToDelete(null);
    } catch (error) {
      setActionError(error.message);
      setSpotToDelete(null);
    }
  };

  const handleReportStatus = async (report, status, removeReview = false) => {
    setActionError('');
    try {
      await updateReport(report.id, { status, removeReview });
      showToast({
        type: status === 'Resolved' ? 'success' : 'info',
        title: status === 'Resolved' ? 'Report resolved' : 'Report dismissed',
        message: `${report.spotName}: ${report.category}`,
      });
    } catch (error) {
      setActionError(error.message);
    }
  };

  const handleHideReview = async () => {
    if (!reviewToHide) return;
    try {
      await deleteSpotReview(reviewToHide.id);
      setReviewToHide(null);
      setReviewsVersion((current) => current + 1);
      showToast({
        type: 'success',
        title: 'Review removed',
        message: 'The review is no longer shown to visitors.',
      });
    } catch (error) {
      setActionError(error.message);
      setReviewToHide(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#F6F8FB] px-4 pb-16 pt-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="relative mb-7 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0A2E52] to-[#1D5B96] px-5 py-6 text-white sm:px-7">
          <PasigCityscapeBanner className="absolute inset-x-0 bottom-0 z-0 opacity-25" />
          <div className="relative z-10">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-100">
              PasigSpot
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-blue-100">
              Manage tourist spot listings, reviews, and visitor reports.
            </p>
          </div>
        </header>

        {(spotsError || reportsError || reviewsError || actionError) && (
          <p
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {actionError || spotsError || reportsError || reviewsError}
          </p>
        )}

        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('spots')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
              activeTab === 'spots'
                ? 'bg-[#0A2E52] text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <MapPin className="h-4 w-4" />
            Tourist Spots
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
              activeTab === 'reviews'
                ? 'bg-[#0A2E52] text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            Review Moderation
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
              activeTab === 'reports'
                ? 'bg-[#0A2E52] text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Flag className="h-4 w-4" />
            Visitor Reports
            {pendingCount > 0 && (
              <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-xs text-amber-900">
                {pendingCount}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'spots' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0A2E52]">
                  Tourist Spot Records
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add, update, or remove Pasig tourist spots.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewSpot}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0A2E52] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#07213C]"
              >
                <Plus className="h-4 w-4" />
                Add spot
              </button>
            </div>

            <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
              <label className="relative">
                <span className="sr-only">Search tourist spots</span>
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or barangay"
                  className={`${fieldClassName} mt-0 pl-10`}
                />
              </label>
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700"
              >
                <option value="All">All categories</option>
                {CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700"
              >
                <option value="All">All status</option>
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
                <option value="Unverified">Unverified</option>
              </select>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-[#F8FAFC] text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Spot</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Entrance fee</th>
                    <th className="px-4 py-3 font-semibold">Hours</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSpots.map((spot) => (
                    <tr key={spot.spot_id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#0A2E52]">
                          {spot.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Barangay {spot.barangay}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {spot.category}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatFee(spot.entrance_fee)}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {spot.operating_hours || 'Not listed'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            spot.status === 'Open'
                              ? 'bg-emerald-50 text-emerald-700'
                              : spot.status === 'Closed'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {spot.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditSpot(spot)}
                            aria-label={`Edit ${spot.name}`}
                            className="rounded-lg border border-slate-200 p-2 text-[#0A2E52] hover:bg-slate-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSpotToDelete(spot)}
                            aria-label={`Delete ${spot.name}`}
                            className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredSpots.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        No tourist spots match these filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'reviews' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#0A2E52]">
                Review Moderation
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Review visitor feedback and remove content that violates the
                rules.
              </p>
            </div>
            {visibleReviews.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
                There are no visible reviews to moderate.
              </p>
            ) : (
              <div className="space-y-3">
                {visibleReviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#0A2E52]">
                          {review.spotName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {review.author || 'Account removed'} ·{' '}
                          {review.rating}/5
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReviewToHide(review)}
                        className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        Remove review
                      </button>
                    </div>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'reports' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0A2E52]">
                  Visitor Reports
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Review corrections and flagged visitor reviews.
                </p>
              </div>
              <select
                aria-label="Filter reports by status"
                value={reportFilter}
                onChange={(event) => setReportFilter(event.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700"
              >
                <option value="Pending">Pending</option>
                <option value="Resolved">Resolved</option>
                <option value="Dismissed">Dismissed</option>
                <option value="All">All reports</option>
              </select>
            </div>

            {filteredReports.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
                No {reportFilter === 'All' ? '' : reportFilter.toLowerCase()}{' '}
                reports.
              </p>
            ) : (
              <div className="space-y-3">
                {filteredReports.map((report) => (
                  <article
                    key={report.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            report.type === 'review'
                              ? 'bg-purple-50 text-purple-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {report.type === 'review'
                            ? 'Flagged review'
                            : 'Spot information'}
                        </span>
                        <h3 className="mt-2 font-bold text-[#0A2E52]">
                          {report.spotName}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {report.category} · Reported by{' '}
                          {report.reporterName || 'Pasig visitor'}
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {report.status}
                      </span>
                    </div>

                    {report.suggestedCorrection && (
                      <p className="mt-3 text-sm text-slate-700">
                        <strong>Suggested correction:</strong>{' '}
                        {report.suggestedCorrection}
                      </p>
                    )}
                    {report.details && (
                      <p className="mt-2 whitespace-pre-line text-sm text-slate-600">
                        {report.details}
                      </p>
                    )}
                    {report.type === 'review' && report.reviewId && (
                      <blockquote className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
                        <p className="mb-1 text-xs font-semibold text-slate-500">
                          {report.reviewAuthor || 'Visitor'} ·{' '}
                          {report.reviewRating}/5
                        </p>
                        {report.reviewComment || 'Review content is unavailable.'}
                      </blockquote>
                    )}

                    {report.status === 'Pending' && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {report.type === 'spot_info' ? (
                          <button
                            type="button"
                            onClick={() => openReportSpot(report)}
                            className="rounded-lg bg-[#0A2E52] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#07213C]"
                          >
                            Edit spot and resolve
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              handleReportStatus(report, 'Resolved', true)
                            }
                            className="rounded-lg bg-[#0A2E52] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#07213C]"
                          >
                            Remove review and resolve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            handleReportStatus(report, 'Dismissed')
                          }
                          className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {showEditor && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4"
          onClick={() => setShowEditor(false)}
        >
          <section
            className="my-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#0A2E52]">
                  {spotForm.spot_id ? 'Edit tourist spot' : 'Add tourist spot'}
                </h2>
                {linkedReportId && (
                  <p className="mt-1 text-sm text-slate-500">
                    Saving the update will resolve the linked report.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                aria-label="Close spot form"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {actionError && (
              <p role="alert" className="mb-4 text-sm text-red-700">
                {actionError}
              </p>
            )}

            <form onSubmit={handleSaveSpot} className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-600">
                Spot name *
                <input
                  required
                  value={spotForm.name}
                  onChange={(event) =>
                    setSpotForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Barangay *
                <input
                  required
                  value={spotForm.barangay}
                  onChange={(event) =>
                    setSpotForm((current) => ({
                      ...current,
                      barangay: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600 sm:col-span-2">
                Address
                <input
                  maxLength={255}
                  value={spotForm.address || ''}
                  onChange={(event) =>
                    setSpotForm((current) => ({
                      ...current,
                      address: event.target.value,
                    }))
                  }
                  placeholder="Street or landmark address, if known"
                  className={fieldClassName}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Category *
                <select
                  required
                  value={spotForm.category}
                  onChange={(event) =>
                    setSpotForm((current) => ({
                      ...current,
                      category: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Entrance fee (₱; leave blank if unknown)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={spotForm.entrance_fee ?? ''}
                  onChange={(event) =>
                    setSpotForm((current) => ({
                      ...current,
                      entrance_fee: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                />
              </label>
              <fieldset className="text-xs font-semibold text-slate-600 sm:col-span-2">
                <legend>Operating hours</legend>
                <label className="mt-2 inline-flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={scheduleEnabled}
                    onChange={(event) => {
                      setScheduleEnabled(event.target.checked);
                      setScheduleModified(true);
                    }}
                    className="h-4 w-4 accent-[#0A2E52]"
                  />
                  Add an operating schedule
                </label>
                {!scheduleEnabled && spotForm.operating_hours && (
                  <p className="mt-2 font-normal text-slate-500">
                    Current saved schedule: {spotForm.operating_hours}
                  </p>
                )}
                {scheduleEnabled && (
                  <div className="mt-3 rounded-xl border border-slate-200 p-3">
                    <p className="mb-2 font-semibold">Open days</p>
                    <div className="flex flex-wrap gap-2">
                      {WEEKDAYS.map((day) => (
                        <label
                          key={day.value}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium"
                        >
                          <input
                            type="checkbox"
                            checked={scheduleDays.includes(day.value)}
                            onChange={(event) => {
                              setScheduleModified(true);
                              setScheduleDays((current) =>
                                event.target.checked
                                  ? [...current, day.value]
                                  : current.filter((value) => value !== day.value)
                              );
                            }}
                            className="h-3.5 w-3.5 accent-[#0A2E52]"
                          />
                          {day.label}
                        </label>
                      ))}
                    </div>
                    <label className="mt-3 inline-flex items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        checked={openAllDay}
                        onChange={(event) => {
                          setOpenAllDay(event.target.checked);
                          setScheduleModified(true);
                        }}
                        className="h-4 w-4 accent-[#0A2E52]"
                      />
                      Open 24 hours
                    </label>
                    {!openAllDay && (
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <label>
                          Opens at
                          <input
                            type="time"
                            value={opensAt}
                            onChange={(event) => {
                              setOpensAt(event.target.value);
                              setScheduleModified(true);
                            }}
                            className={fieldClassName}
                          />
                        </label>
                        <label>
                          Closes at
                          <input
                            type="time"
                            value={closesAt}
                            onChange={(event) => {
                              setClosesAt(event.target.value);
                              setScheduleModified(true);
                            }}
                            className={fieldClassName}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                )}
              </fieldset>
              <label className="text-xs font-semibold text-slate-600">
                Status
                <select
                  value={spotForm.status}
                  onChange={(event) =>
                    setSpotForm((current) => ({
                      ...current,
                      status: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                >
                  <option>Open</option>
                  <option>Closed</option>
                  <option>Unverified</option>
                </select>
              </label>
              {spotForm.status === 'Closed' && (
                <label className="text-xs font-semibold text-slate-600 sm:col-span-2">
                  Reason for closure *
                  <textarea
                    required
                    rows={2}
                    maxLength={500}
                    value={spotForm.closed_reason}
                    onChange={(event) =>
                      setSpotForm((current) => ({
                        ...current,
                        closed_reason: event.target.value,
                      }))
                    }
                    className={fieldClassName}
                  />
                </label>
              )}
              <div className="text-xs font-semibold text-slate-600 sm:col-span-2">
                Spot image
                <div className="mt-1.5 flex flex-wrap items-center gap-4">
                  {spotForm.image_url ? (
                    <img
                      src={spotForm.image_url}
                      alt="Tourist spot preview"
                      className="h-24 w-36 rounded-lg border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-24 w-36 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                      <ImagePlus className="h-6 w-6" />
                    </div>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#0A2E52] hover:bg-slate-50">
                    <ImagePlus className="h-4 w-4" />
                    {uploadingImage ? 'Uploading…' : 'Choose image'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="sr-only"
                    />
                  </label>
                  <p className="text-xs font-normal text-slate-500">
                    PNG, JPEG, or WebP; maximum 5 MB.
                  </p>
                </div>
              </div>
              <div className="text-xs font-semibold text-slate-600 sm:col-span-2">
                Photo gallery
                <p className="mt-1 font-normal text-slate-500">
                  Add up to {MAX_GALLERY_IMAGES} photos. Visitors can open each
                  photo larger from the spot page.
                </p>
                {spotForm.gallery_urls.length > 0 ? (
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {spotForm.gallery_urls.map((imageUrl, index) => (
                      <div
                        key={imageUrl}
                        className="relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                      >
                        <img
                          src={imageUrl}
                          alt={`${spotForm.name || 'Spot'} gallery photo ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setSpotForm((current) => ({
                              ...current,
                              gallery_urls: current.gallery_urls.filter(
                                (url) => url !== imageUrl
                              ),
                            }))
                          }
                          aria-label={`Remove gallery photo ${index + 1}`}
                          className="absolute right-2 top-2 rounded-full bg-white/95 p-1.5 text-slate-600 shadow hover:text-red-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 rounded-lg border border-dashed border-slate-300 px-3 py-5 text-center font-normal text-slate-500">
                    No gallery photos added yet.
                  </p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label
                    className={`inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#0A2E52] ${
                      uploadingImage ||
                      spotForm.gallery_urls.length >= MAX_GALLERY_IMAGES
                        ? 'cursor-not-allowed opacity-50'
                        : 'cursor-pointer hover:bg-slate-50'
                    }`}
                  >
                    <ImagePlus className="h-4 w-4" />
                    {uploadingImage ? 'Uploading…' : 'Add gallery photos'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      multiple
                      onChange={handleGalleryUpload}
                      disabled={
                        uploadingImage ||
                        spotForm.gallery_urls.length >= MAX_GALLERY_IMAGES
                      }
                      className="sr-only"
                    />
                  </label>
                  <span className="font-normal text-slate-500">
                    {spotForm.gallery_urls.length}/{MAX_GALLERY_IMAGES} photos
                  </span>
                </div>
              </div>
              <label className="text-xs font-semibold text-slate-600">
                Contact phone
                <input
                  type="tel"
                  maxLength={40}
                  value={spotForm.contact_phone || ''}
                  onChange={(event) =>
                    setSpotForm((current) => ({
                      ...current,
                      contact_phone: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Contact email
                <input
                  type="email"
                  maxLength={254}
                  value={spotForm.contact_email || ''}
                  onChange={(event) =>
                    setSpotForm((current) => ({
                      ...current,
                      contact_email: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600 sm:col-span-2">
                Facebook page URL
                <input
                  type="url"
                  maxLength={512}
                  value={spotForm.facebook_url || ''}
                  onChange={(event) =>
                    setSpotForm((current) => ({
                      ...current,
                      facebook_url: event.target.value,
                    }))
                  }
                  placeholder="https://www.facebook.com/..."
                  className={fieldClassName}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600 sm:col-span-2">
                Description
                <textarea
                  rows={4}
                  value={spotForm.description}
                  onChange={(event) =>
                    setSpotForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                />
              </label>
              <div className="flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingImage}
                  className="rounded-xl bg-[#0A2E52] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#07213C] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Save spot
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(spotToDelete)}
        title="Remove this tourist spot?"
        description={
          spotToDelete
            ? `${spotToDelete.name} will be removed from the directory.`
            : ''
        }
        confirmLabel="Remove spot"
        cancelLabel="Cancel"
        onConfirm={handleDeleteSpot}
        onCancel={() => setSpotToDelete(null)}
      />

      <ConfirmModal
        isOpen={Boolean(reviewToHide)}
        title="Remove this review?"
        description="The review will no longer appear to visitors."
        confirmLabel="Remove review"
        cancelLabel="Cancel"
        onConfirm={handleHideReview}
        onCancel={() => setReviewToHide(null)}
      />
    </main>
  );
}
