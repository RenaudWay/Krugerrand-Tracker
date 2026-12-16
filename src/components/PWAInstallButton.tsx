import React, { useState, useEffect } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Smartphone, Download, Check, Copy, ExternalLink, X, QrCode, ShieldCheck, AlertCircle } from 'lucide-react';

interface PWAInstallButtonProps {
  isDark?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ isDark = true }) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);

  // The app's own address, opened outside any editor frame (set VITE_APP_URL to override)
  const standaloneUrl = (import.meta as any).env?.VITE_APP_URL || window.location.origin;

  useEffect(() => {
    try {
      setIsInIframe(window.self !== window.top);
    } catch {
      setIsInIframe(true);
    }
  }, []);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(standaloneUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleDirectInstall = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome) {
        setShowModal(false);
        return;
      }
    }
    setShowModal(true);
  };

  const handleOpenStandalone = () => {
    window.open(standaloneUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      {/* Install / Phone Link Button in Header */}
      <button
        onClick={() => {
          if (isInstallable && !isInIframe) {
            handleDirectInstall();
          } else {
            setShowModal(true);
          }
        }}
        className={`group relative flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-md active:scale-95 cursor-pointer ${
          isInstalled
            ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
            : 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-500/40 text-amber-300 hover:from-amber-500/30 hover:to-yellow-500/30 hover:border-amber-400'
        }`}
        title="Install as Android App or open in Chrome"
      >
        {isInstalled ? (
          <>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline font-mono">App Installed</span>
          </>
        ) : (
          <>
            <Smartphone className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
            <span>Install App</span>
            <span className="hidden sm:inline-block text-[10px] uppercase font-mono px-1 py-0.2 rounded bg-amber-400/20 text-amber-300">
              Samsung / Android
            </span>
          </>
        )}
      </button>

      {/* Modal with QR Code, Copy Link, and Standalone Chrome Installation Steps */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className={`relative w-full max-w-xl rounded-2xl p-6 shadow-2xl border transition-colors max-h-[90vh] overflow-y-auto ${
              isDark ? 'bg-[#0f1219] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-300 p-0.5 shadow-md flex-shrink-0">
                  <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                    <Smartphone className="w-5 h-5 text-amber-400" />
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-base text-amber-300">
                    Install Krugerrand App on Samsung / Android
                  </h3>
                  <p className="text-xs font-mono text-slate-400">
                    Standalone phone app with dedicated coin icon
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {/* Important Explanation: Why did the shortcut go to AI Studio? */}
              <div className={`p-4 rounded-xl border ${isDark ? 'bg-amber-950/30 border-amber-500/40 text-amber-200' : 'bg-amber-50 border-amber-300 text-amber-900'}`}>
                <div className="flex items-start space-x-2.5">
                  <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-amber-300">
                      Why did your shortcut open Google AI Studio?
                    </p>
                    <p className="leading-relaxed opacity-90">
                      When you tap "Add to Home screen" while viewing the app inside the AI Studio editor, your browser bookmarks the <em>AI Studio website</em> instead of the app itself.
                    </p>
                    <p className="font-semibold text-amber-300 pt-1">
                      To fix this, open the app in its own dedicated browser tab first using the button below:
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={handleOpenStandalone}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-bold text-xs flex items-center justify-center space-x-2 shadow-lg transition active:scale-95 cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Standalone in Chrome</span>
                  </button>
                </div>
              </div>

              {/* Step 1: Open direct link on your Samsung phone */}
              <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                    Direct Link for Samsung Phone
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">Chrome / Samsung Browser</span>
                </div>
                <p className="text-xs text-slate-300 mb-3">
                  Open this exact address in <strong>Chrome</strong> on your Samsung phone:
                </p>

                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    readOnly
                    value={standaloneUrl}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-mono border select-all focus:outline-none ${
                      isDark ? 'bg-slate-950 border-slate-700 text-slate-200' : 'bg-white border-slate-300 text-slate-800'
                    }`}
                  />
                  <button
                    onClick={handleCopy}
                    className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold font-mono transition-all ${
                      copied
                        ? 'bg-emerald-500 text-white'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold'
                    }`}
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* Step 2: Instant QR Scan with Samsung Phone Camera */}
              <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-center gap-4 ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
                <div className="bg-white p-2 rounded-xl shadow-md flex-shrink-0">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=${encodeURIComponent(standaloneUrl)}&margin=1`}
                    alt="Scan to open on Samsung Phone"
                    className="w-28 h-28 object-contain"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                </div>
                <div className="text-left space-y-1">
                  <div className="flex items-center space-x-1.5 text-amber-400 text-xs font-bold font-mono">
                    <QrCode className="w-4 h-4" />
                    <span>Scan with Samsung Phone Camera</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Point your Samsung camera right here at the screen. Tap the popup link to open the standalone app in Chrome instantly!
                  </p>
                </div>
              </div>

              {/* Step 3: Exact 3-step instructions on phone */}
              <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 font-mono flex items-center space-x-1.5 mb-2.5">
                  <Download className="w-3.5 h-3.5" />
                  <span>How to Add the Shortcut / Android App:</span>
                </span>
                
                <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside leading-relaxed font-sans">
                  <li>
                    In Chrome, make sure you are on <strong>{standaloneUrl.replace(/^https?:\/\//, '')}</strong> (NOT ai.studio).
                  </li>
                  <li>
                    Tap the <strong>three dots menu (⋮)</strong> in the top right corner of Chrome.
                  </li>
                  <li>
                    Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.
                  </li>
                  <li>
                    Confirm <strong>Install</strong>.
                  </li>
                </ol>
                <p className="text-xs text-emerald-400 font-mono mt-3">
                  ✓ It will now save as <strong>"Krugerrand Value Tracker"</strong> with the golden coin icon!
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
