import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2 } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import SpotCard from '../components/SpotCard';
import { usePasigSpots } from '../data/pasigSpotsStore';

export default function SavedSpotsPage({
  savedIds = [],
  onToggleSave,
  onRequestRemove,
  onClearAll,
}) {
  const [showClearModal, setShowClearModal] = useState(false);
  const { spots, error } = usePasigSpots();
  const savedSpots = spots.filter((spot) => savedIds.includes(spot.spot_id));

  return (
    <main className="min-h-screen bg-[#F6F8FB] px-4 pb-16 pt-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0A2E52] sm:text-3xl">
              My Saved Spots
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {savedSpots.length} saved{' '}
              {savedSpots.length === 1 ? 'spot' : 'spots'}
            </p>
          </div>
          {savedSpots.length > 0 && (
            <button
              type="button"
              onClick={() => setShowClearModal(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
              Clear list
            </button>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {savedSpots.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {savedSpots.map((spot) => (
              <SpotCard
                key={spot.spot_id}
                spot={spot}
                isSaved
                onToggleSave={onToggleSave}
                onRequestRemove={onRequestRemove}
              />
            ))}
          </div>
        ) : (
          <section className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
            <Bookmark className="mx-auto mb-4 h-10 w-10 text-slate-300" />
            <h2 className="text-lg font-bold text-[#0A2E52]">
              Your list is empty
            </h2>
            <p className="mx-auto mb-5 mt-1 max-w-md text-sm text-slate-500">
              Browse the directory and bookmark spots you want to remember.
            </p>
            <Link
              to="/explore"
              className="inline-flex rounded-xl bg-[#0A2E52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#07213C]"
            >
              Explore spots
            </Link>
          </section>
        )}
      </div>

      <ConfirmModal
        isOpen={showClearModal}
        title="Clear your saved list?"
        description="All bookmarked tourist spots will be removed from your personal list."
        confirmLabel="Clear list"
        cancelLabel="Cancel"
        onConfirm={() => {
          setShowClearModal(false);
          onClearAll?.();
        }}
        onCancel={() => setShowClearModal(false)}
      />
    </main>
  );
}
