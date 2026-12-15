import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { CertificateModalAsset } from '../types';

interface CertificatePreviewModalProps {
  asset: CertificateModalAsset | null;
  onClose: () => void;
}

export function CertificatePreviewModal({ asset, onClose }: CertificatePreviewModalProps) {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setZoom(1);
    setLoadError(false);
  }, [asset]);

  useEffect(() => {
    if (!asset) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))));
      }
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [asset, onClose]);

  const toggleFullscreen = async () => {
    if (!modalRef.current) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (modalRef.current.requestFullscreen) {
        await modalRef.current.requestFullscreen();
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  return (
    <AnimatePresence>
      {asset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-ink/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          onClick={onClose}
        >
          <motion.div
            ref={modalRef}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`relative flex flex-col bg-ivory border border-hairline shadow-editorial overflow-hidden ${
              isFullscreen
                ? 'w-screen h-screen rounded-none'
                : 'w-full max-w-5xl max-h-[92vh] rounded-2xl'
            }`}
          >
            {/* Header & Toolbar */}
            <div className="px-4 sm:px-7 py-4 bg-surface border-b border-hairline flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="pr-8 sm:pr-0">
                <p className="text-[11px] uppercase tracking-editorial text-accent font-semibold">
                  {asset.issuer}
                  {asset.date ? ` · ${asset.date}` : ''}
                </p>
                <h3
                  id="cert-modal-title"
                  className="mt-0.5 font-serif text-lg sm:text-xl font-medium text-ink leading-snug"
                >
                  {asset.title}
                </h3>
                {asset.subtitle && (
                  <p className="text-xs text-muted mt-0.5">{asset.subtitle}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="inline-flex items-center rounded-full border border-hairline bg-ivory p-0.5">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                    aria-label="Zoom out"
                    className="p-1.5 rounded-full text-muted hover:text-ink hover:bg-surface transition-colors"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2 text-[11px] font-mono text-ink-soft min-w-[46px] text-center">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                    aria-label="Zoom in"
                    className="p-1.5 rounded-full text-muted hover:text-ink hover:bg-surface transition-colors"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  {zoom !== 1 && (
                    <button
                      type="button"
                      onClick={() => setZoom(1)}
                      aria-label="Reset zoom"
                      className="p-1.5 rounded-full text-muted hover:text-ink hover:bg-surface transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  aria-label={isFullscreen ? 'Exit full screen' : 'View full screen'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-hairline bg-ivory text-xs font-medium text-ink hover:border-ink transition-colors"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden md:inline">
                    {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                  </span>
                </button>

                {asset.verificationUrl && (
                  <a
                    href={asset.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-hairline bg-ivory text-xs font-medium text-accent-deep hover:border-accent transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Verify</span>
                  </a>
                )}

                <a
                  href={asset.filePath}
                  download={asset.downloadFilename}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-ink text-ivory text-xs font-medium hover:bg-accent-deep transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close certificate preview"
                  className="p-2 rounded-full border border-hairline bg-ivory text-muted hover:text-ink transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Viewport */}
            <div className="flex-1 overflow-auto bg-ivory-soft/75 p-4 sm:p-6 flex items-center justify-center min-h-[55vh]">
              {loadError ? (
                <div className="max-w-md bg-surface border border-hairline rounded-2xl p-6 text-center space-y-3">
                  <AlertCircle className="w-8 h-8 text-red-700 mx-auto" />
                  <p className="font-serif text-lg font-medium text-ink">
                    Certificate Preview Unavailable
                  </p>
                  <p className="text-xs text-muted">
                    The certificate file could not be loaded inline. You can still download or open the original file directly.
                  </p>
                  <a
                    href={asset.filePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-ink text-ivory text-xs font-medium"
                  >
                    Open Original File
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : asset.fileType === 'pdf' ? (
                <div className="w-full h-full flex flex-col items-center gap-3">
                  <div
                    style={{
                      transform: `scale(${zoom})`,
                      transformOrigin: 'top center',
                    }}
                    className="w-full max-w-4xl h-[65vh] sm:h-[70vh] bg-surface border border-hairline rounded-xl overflow-hidden shadow-card transition-transform duration-150"
                  >
                    <iframe
                      src={asset.filePath}
                      title={asset.title}
                      onError={() => setLoadError(true)}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted">
                    <span>On mobile browsers, tap Open PDF if inline scrolling is restricted:</span>
                    <a
                      href={asset.filePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-accent-deep underline"
                    >
                      Open PDF
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="w-full flex items-center justify-center overflow-auto">
                  <img
                    src={asset.filePath}
                    alt={`${asset.title} — ${asset.issuer}`}
                    onError={() => setLoadError(true)}
                    style={{
                      transform: `scale(${zoom})`,
                      transformOrigin: 'center center',
                    }}
                    className="max-h-[72vh] w-auto max-w-full object-contain rounded-lg border border-hairline bg-surface shadow-card transition-transform duration-150"
                  />
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
