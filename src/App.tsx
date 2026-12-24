/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useState} from 'react';
import {Check, Copy, Download, Share2, Smartphone, WifiOff, X} from 'lucide-react';
import {registerSW} from 'virtual:pwa-register';

export default function App() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [isInstallOpen, setIsInstallOpen] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const isIOS =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !('MSStream' in window);

  const apkCmd =
    'npm install && npm run build && npm install --no-save @capacitor/core @capacitor/cli @capacitor/android && npx cap add android && npx cap sync android && npx cap open android';

  useEffect(() => {
    registerSW({
      immediate: true,
    });

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & {standalone?: boolean}).standalone === true;
    setIsInstalled(isStandalone);

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setIsInstallOpen(false);
      window.showToast?.('Đã cài đặt Nomonchi lên thiết bị!');
    };

    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    window.openNomonchiInstallModal = () => setIsInstallOpen(true);
    window.closeNomonchiInstallModal = () => setIsInstallOpen(false);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      delete window.openNomonchiInstallModal;
      delete window.closeNomonchiInstallModal;
    };
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setDeferredPrompt(null);
      setIsInstallOpen(false);
    }
  };

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(apkCmd);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      window.showToast?.('Không thể tự động sao chép, vui lòng bôi đen lệnh thủ công.', 'warning');
    }
  };

  return (
    <>
      {!isOnline && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[120] px-3.5 py-1.5 rounded-full bg-amber-950/95 border border-amber-400/50 text-amber-100 text-[11px] font-semibold flex items-center gap-1.5 shadow-lg backdrop-blur-md">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>Đang ngoại tuyến — đang dùng dữ liệu đã lưu</span>
        </div>
      )}

      {isInstallOpen && (
        <div
          className="fixed inset-0 z-[130] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsInstallOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#14161f] border border-white/15 shadow-2xl overflow-hidden text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-pink-500/15 to-purple-500/15">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="Nomonchi"
                  className="w-9 h-9 rounded-xl border border-white/15"
                />
                <div>
                  <h3 className="font-display font-bold text-sm text-white">Tải ứng dụng Nomonchi</h3>
                  <p className="text-[11px] text-gray-300">Cài đặt PWA &amp; Đóng gói Android APK</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsInstallOpen(false)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-gray-300 transition cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs leading-relaxed">
              {/* Section 1: Instant PWA Install */}
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2.5">
                <div className="flex items-center gap-2 font-bold text-pink-200">
                  <Smartphone className="w-4 h-4 shrink-0" />
                  <span>1. Cài ngay lên điện thoại (PWA)</span>
                </div>
                {isInstalled ? (
                  <p className="text-emerald-300 font-medium">
                    Nomonchi đã được cài đặt ở chế độ ứng dụng trên thiết bị này.
                  </p>
                ) : deferredPrompt ? (
                  <>
                    <p className="text-gray-300">
                      Cài đặt trực tiếp để mở toàn màn hình, hỗ trợ ngoại tuyến và có biểu tượng riêng như ứng dụng gốc.
                    </p>
                    <button
                      type="button"
                      onClick={handleInstallPwa}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-95 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-pink-500/20 transition cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Cài đặt Nomonchi ngay</span>
                    </button>
                  </>
                ) : isIOS ? (
                  <div className="space-y-1.5 text-gray-300">
                    <p className="flex items-center gap-1.5">
                      <Share2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                      <span>Trên Safari iPhone/iPad:</span>
                    </p>
                    <ol className="list-decimal pl-5 space-y-1 text-[11px] text-gray-300">
                      <li>Bấm nút <strong className="text-white">Chia sẻ</strong> ở thanh dưới.</li>
                      <li>Chọn <strong className="text-white">Thêm vào MH chính</strong>.</li>
                      <li>Bấm <strong className="text-white">Thêm</strong> để hoàn tất.</li>
                    </ol>
                  </div>
                ) : (
                  <p className="text-gray-300">
                    Mở trên Chrome/Edge Android, bấm menu <strong className="text-white">⋮</strong> rồi chọn{' '}
                    <strong className="text-white">Cài đặt ứng dụng</strong> / <strong className="text-white">Thêm vào màn hình chính</strong>.
                  </p>
                )}
              </div>

              {/* Section 2: Capacitor + GitHub Actions APK */}
              <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-400/25 space-y-2.5">
                <div className="flex items-center gap-2 font-bold text-cyan-200">
                  <Download className="w-4 h-4 shrink-0" />
                  <span>2. Xuất file cài đặt Android (.APK)</span>
                </div>
                <p className="text-gray-300">
                  Dự án đã cấu hình sẵn <strong className="text-white">Capacitor</strong> (<code className="text-cyan-200">capacitor.config.json</code>) và{' '}
                  <strong className="text-white">GitHub Actions</strong> (<code className="text-cyan-200">.github/workflows/build-apk.yml</code>) để tự động biên dịch file <strong className="text-white">app-debug.apk</strong> khi đẩy mã lên GitHub.
                </p>
                <div className="rounded-xl bg-black/50 border border-white/10 p-2.5 flex items-center gap-2">
                  <code className="text-[10px] text-cyan-200 flex-1 break-all">{apkCmd}</code>
                  <button
                    type="button"
                    onClick={handleCopyCommand}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0 transition cursor-pointer"
                    title="Sao chép lệnh"
                  >
                    {copiedCmd ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-[11px] text-amber-200/90">
                  Lưu ý: Trong WebView Android, đăng nhập Google bị hạn chế — người dùng nên chọn <strong className="text-white">Tiếp tục với Email</strong> hoặc mở bản web/PWA.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
