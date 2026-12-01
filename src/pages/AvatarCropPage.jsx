import { useState, useRef } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Upload,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Check,
  Trash2,
  Move,
} from 'lucide-react';
import { useToast } from '../context/useToast';

const VIEWPORT_SIZE = 272;
const OUTPUT_SIZE = 256;

export default function AvatarCropPage({ user, onUpdateUser }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const returnTo = location.state?.from || '/profile';

  const [imageSrc, setImageSrc] = useState(user?.avatar || '');
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');

  const imgRef = useRef(null);
  const dragStartRef = useRef({ pointerX: 0, pointerY: 0, x: 0, y: 0 });

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const displayName = (user.full_name || user.name || '').trim();
  const parts = displayName.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : (displayName || user.email || 'U').slice(0, 2).toUpperCase();

  // Base scale fits the smaller image side to the circular viewport
  const baseScale =
    naturalSize.width > 0 && naturalSize.height > 0
      ? VIEWPORT_SIZE / Math.min(naturalSize.width, naturalSize.height)
      : 1;

  const totalScale = baseScale * zoom;
  const scaledWidth = naturalSize.width * totalScale;
  const scaledHeight = naturalSize.height * totalScale;

  const clampOffset = (nextX, nextY, targetZoom = zoom) => {
    if (!naturalSize.width || !naturalSize.height) return { x: 0, y: 0 };
    const scale = baseScale * targetZoom;
    const maxX = Math.max(0, (naturalSize.width * scale - VIEWPORT_SIZE) / 2);
    const maxY = Math.max(0, (naturalSize.height * scale - VIEWPORT_SIZE) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, nextX)),
      y: Math.min(maxY, Math.max(-maxY, nextY)),
    };
  };

  const clampedOffset = clampOffset(offset.x, offset.y, zoom);
  const imgLeft = VIEWPORT_SIZE / 2 + clampedOffset.x - scaledWidth / 2;
  const imgTop = VIEWPORT_SIZE / 2 + clampedOffset.y - scaledHeight / 2;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(String(reader.result || ''));
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    reader.onerror = () => {
      setError('Could not read the selected image. Please try another.');
    };
    reader.readAsDataURL(file);
  };

  const handleImageLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    setNaturalSize({ width: naturalWidth, height: naturalHeight });
    setOffset({ x: 0, y: 0 });
  };

  const handleZoomChange = (nextZoom) => {
    const clampedZoom = Math.min(3, Math.max(1, Number(nextZoom.toFixed(2))));
    setZoom(clampedZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, clampedZoom));
  };

  const handlePointerDown = (e) => {
    if (!imageSrc) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      x: clampedOffset.x,
      y: clampedOffset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    setOffset(
      clampOffset(dragStartRef.current.x + dx, dragStartRef.current.y + dy)
    );
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleSaveCroppedAvatar = () => {
    if (!imgRef.current || !naturalSize.width) return;

    try {
      const canvas = document.createElement('canvas');
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const ctx = canvas.getContext('2d');

      const ratio = OUTPUT_SIZE / VIEWPORT_SIZE;
      ctx.fillStyle = '#0A2E52';
      ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

      ctx.drawImage(
        imgRef.current,
        imgLeft * ratio,
        imgTop * ratio,
        scaledWidth * ratio,
        scaledHeight * ratio
      );

      const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
      const updatedUser = {
        ...user,
        avatar: croppedDataUrl,
      };

      let storageQuotaExceeded = false;
      try {
        localStorage.setItem('pasigspot_user', JSON.stringify(updatedUser));
      } catch {
        storageQuotaExceeded = true;
      }

      onUpdateUser?.(updatedUser);

      if (storageQuotaExceeded) {
        showToast({
          type: 'warning',
          title: 'Browser storage full',
          message:
            'Your new avatar is active for this session, but browser storage is full so it may not persist after a page refresh.',
        });
      } else {
        showToast({
          type: 'success',
          title: 'Profile photo updated',
          message: 'Your new avatar has been saved.',
        });
      }

      navigate(returnTo, { replace: true });
    } catch {
      setError('Unable to crop this image. Please try uploading a new file.');
    }
  };

  const handleRemoveAvatar = () => {
    const updatedUser = {
      ...user,
      avatar: '',
    };

    try {
      localStorage.setItem('pasigspot_user', JSON.stringify(updatedUser));
    } catch {
      // Ignore storage errors
    }

    onUpdateUser?.(updatedUser);
    showToast({
      type: 'info',
      title: 'Profile photo removed',
      message: 'Your avatar has been reset to your initials.',
    });
    navigate(returnTo, { replace: true });
  };

  // Preview scale factor for live circular avatar preview (72px circle)
  const previewScale = 72 / VIEWPORT_SIZE;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 space-y-6">
        {/* Back Link & Title */}
        <div>
          <Link
            to={returnTo}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1D5B96] hover:text-[#0A2E52] mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </Link>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#0A2E52] tracking-tight">
            Profile Photo
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Upload a photo, then drag and zoom to fit your circular profile
            avatar.
          </p>
        </div>

        {/* Main Crop & Preview Card */}
        <section className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs">
          {/* File Upload Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-slate-100">
            <div>
              <p className="text-sm font-bold text-[#0A2E52]">
                Choose an image
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Supports JPG, PNG, or WEBP photos
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EEF4F9] hover:bg-[#E1ECF7] text-[#0A2E52] text-xs sm:text-sm font-semibold transition-colors cursor-pointer">
                <Upload className="w-4 h-4 text-[#1D5B96]" />
                <span>{imageSrc ? 'Choose Another Photo' : 'Select Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              {user.avatar && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-red-200 hover:bg-red-50/70 text-xs font-semibold text-slate-600 hover:text-red-600 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600 mb-4">{error}</p>
          )}

          {!imageSrc ? (
            /* Empty Upload Dropzone */
            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 hover:border-[#0A2E52]/45 bg-[#F8FAFC] py-14 px-6 text-center transition-colors cursor-pointer">
              <div className="w-12 h-12 rounded-full bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center mb-3">
                <Upload className="w-5 h-5" />
              </div>
              <p className="text-sm font-bold text-[#0A2E52]">
                Click to upload a profile photo
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                After selecting an image, you will be able to preview and crop
                it inside the avatar circle.
              </p>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          ) : (
            /* Interactive Circular Cropper + Live Preview */
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              {/* Left 7 Cols: Circular Crop Viewport & Zoom Controls */}
              <div className="md:col-span-7 flex flex-col items-center">
                <div
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{ width: VIEWPORT_SIZE, height: VIEWPORT_SIZE }}
                  className={`relative rounded-xl overflow-hidden bg-slate-900 select-none touch-none border border-slate-200 ${
                    isDragging ? 'cursor-grabbing' : 'cursor-grab'
                  }`}
                >
                  <img
                    ref={imgRef}
                    src={imageSrc}
                    alt="Crop preview"
                    onLoad={handleImageLoad}
                    draggable={false}
                    style={{
                      position: 'absolute',
                      left: `${imgLeft}px`,
                      top: `${imgTop}px`,
                      width: `${scaledWidth || VIEWPORT_SIZE}px`,
                      height: `${scaledHeight || VIEWPORT_SIZE}px`,
                      maxWidth: 'none',
                    }}
                  />

                  {/* Circular Avatar Cutout Mask */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-white/95 shadow-[0_0_0_9999px_rgba(15,23,42,0.58)]"
                  />
                </div>

                <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 mt-3">
                  <Move className="w-3.5 h-3.5" />
                  <span>Drag photo to center inside the circle</span>
                </p>

                {/* Zoom Slider & Reset Controls */}
                <div className="w-full max-w-[272px] mt-4 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleZoomChange(zoom - 0.15)}
                      disabled={zoom <= 1}
                      aria-label="Zoom out"
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>

                    <input
                      type="range"
                      min="1"
                      max="3"
                      step="0.02"
                      value={zoom}
                      onChange={(e) => handleZoomChange(Number(e.target.value))}
                      aria-label="Zoom level"
                      className="flex-1 accent-[#0A2E52] cursor-pointer"
                    />

                    <button
                      type="button"
                      onClick={() => handleZoomChange(zoom + 0.15)}
                      disabled={zoom >= 3}
                      aria-label="Zoom in"
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Zoom: {Math.round(zoom * 100)}%</span>
                    <button
                      type="button"
                      onClick={() => {
                        setZoom(1);
                        setOffset({ x: 0, y: 0 });
                      }}
                      className="inline-flex items-center gap-1 font-medium text-[#1D5B96] hover:text-[#0A2E52] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset position</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: Live Avatar Circle Preview */}
              <div className="md:col-span-5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-5 text-center space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Avatar Preview
                </p>

                {/* 72px Circular Preview */}
                <div className="relative w-[72px] h-[72px] rounded-full overflow-hidden bg-[#0A2E52] mx-auto ring-2 ring-white shadow-sm">
                  {naturalSize.width > 0 ? (
                    <img
                      src={imageSrc}
                      alt={displayName}
                      style={{
                        position: 'absolute',
                        left: `${imgLeft * previewScale}px`,
                        top: `${imgTop * previewScale}px`,
                        width: `${scaledWidth * previewScale}px`,
                        height: `${scaledHeight * previewScale}px`,
                        maxWidth: 'none',
                      }}
                    />
                  ) : (
                    <span className="w-full h-full flex items-center justify-center text-white font-bold">
                      {initials}
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-sm font-bold text-[#0A2E52] truncate">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Shown on your profile &amp; top menu
                  </p>
                </div>

                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={handleSaveCroppedAvatar}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Profile Photo</span>
                  </button>

                  <Link
                    to={returnTo}
                    className="block w-full py-2 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 transition-colors"
                  >
                    Cancel
                  </Link>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}