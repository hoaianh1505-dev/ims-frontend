import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import {
  X,
  Camera,
  ScanBarcode,
  RefreshCw,
  ImageUp,
  Keyboard,
  CheckCircle2,
  AlertCircle,
  Volume2,
  VolumeX,
} from 'lucide-react';

export interface BarcodeScannerModalProps {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
  /** Chế độ quét liên tục (giữ modal mở để bắn nhiều sản phẩm liên tiếp trong Nhập/Xuất/Kiểm kê) */
  continuous?: boolean;
  /** Thông báo phản hồi gần nhất hiển thị ngay trong modal khi quét liên tục */
  lastFeedback?: {
    type: 'success' | 'error';
    message: string;
    code: string;
  } | null;
  onScan: (decodedText: string) => void;
  onClose: () => void;
}

const SUPPORTED_FORMATS = [
  Html5QrcodeSupportedFormats.EAN_13,
  Html5QrcodeSupportedFormats.EAN_8,
  Html5QrcodeSupportedFormats.CODE_128,
  Html5QrcodeSupportedFormats.CODE_39,
  Html5QrcodeSupportedFormats.UPC_A,
  Html5QrcodeSupportedFormats.UPC_E,
  Html5QrcodeSupportedFormats.QR_CODE,
];

function playBeepSound(success = true) {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = success ? 'sine' : 'sawtooth';
    osc.frequency.setValueAtTime(success ? 1180 : 320, ctx.currentTime);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (success ? 0.14 : 0.22));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (success ? 0.15 : 0.23));
    setTimeout(() => ctx.close().catch(() => {}), 300);
  } catch {
    // Bỏ qua nếu trình duyệt chặn audio tự động
  }
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  title = 'Quét mã vạch sản phẩm',
  subtitle = 'Đưa mã vạch EAN-13 / SKU vào khung hình hoặc dùng máy quét USB',
  continuous = false,
  lastFeedback = null,
  onScan,
  onClose,
}) => {
  const readerIdRef = useRef(`ims-barcode-reader-${Math.random().toString(36).slice(2, 8)}`);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastScanRef = useRef<{ code: string; time: number }>({ code: '', time: 0 });
  const onScanRef = useRef(onScan);
  const onCloseRef = useRef(onClose);

  const [cameras, setCameras] = useState<Array<{ id: string; label: string }>>([]);
  const [activeCameraIdx, setActiveCameraIdx] = useState(0);
  const [cameraStatus, setCameraStatus] = useState<'starting' | 'running' | 'error'>('starting');
  const [errorMessage, setErrorMessage] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [manualCode, setManualCode] = useState('');
  const [scanCount, setScanCount] = useState(0);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const stopScanner = useCallback(async () => {
    const inst = scannerRef.current;
    scannerRef.current = null;
    if (!inst) return;
    try {
      if (inst.isScanning) {
        await inst.stop();
      }
    } catch {
      // ignore stop errors when camera already stopped
    }
    try {
      inst.clear();
    } catch {
      // ignore clear errors
    }
  }, []);

  const handleDecoded = useCallback(
    (rawText: string) => {
      const code = rawText.trim();
      if (!code) return;

      const now = Date.now();
      // Chống quét đúp cùng 1 mã trong vòng 1.4 giây ở chế độ quét liên tục
      if (
        lastScanRef.current.code === code &&
        now - lastScanRef.current.time < 1400
      ) {
        return;
      }
      lastScanRef.current = { code, time: now };

      if (soundEnabledRef.current) {
        playBeepSound(true);
      }
      setScanCount((c) => c + 1);
      onScanRef.current(code);

      if (!continuous) {
        stopScanner().finally(() => onCloseRef.current());
      }
    },
    [continuous, stopScanner]
  );

  const startCamera = useCallback(
    async (preferredIdx?: number) => {
      await stopScanner();
      setCameraStatus('starting');
      setErrorMessage('');

      try {
        const availableCameras = await Html5Qrcode.getCameras().catch(() => []);
        setCameras(availableCameras);

        const qr = new Html5Qrcode(readerIdRef.current, {
          formatsToSupport: SUPPORTED_FORMATS,
          verbose: false,
        });
        scannerRef.current = qr;

        const config = {
          fps: 12,
          qrbox: { width: 270, height: 150 },
          aspectRatio: 1.5,
        };

        if (availableCameras.length > 0) {
          let idx = preferredIdx;
          if (idx === undefined) {
            // Ưu tiên camera sau trên điện thoại
            const backIdx = availableCameras.findIndex((c) =>
              /back|rear|environment|sau/i.test(c.label)
            );
            idx = backIdx >= 0 ? backIdx : 0;
          }
          const safeIdx = idx % availableCameras.length;
          setActiveCameraIdx(safeIdx);
          await qr.start(
            availableCameras[safeIdx].id,
            config,
            handleDecoded,
            () => {}
          );
        } else {
          await qr.start(
            { facingMode: 'environment' },
            config,
            handleDecoded,
            () => {}
          );
        }

        setCameraStatus('running');
      } catch (err: any) {
        setCameraStatus('error');
        const msg = String(err?.message || err || '');
        if (/NotAllowedError|Permission/i.test(msg)) {
          setErrorMessage(
            'Trình duyệt chưa được cấp quyền truy cập Camera. Vui lòng cho phép quyền Camera hoặc dùng nút "Tải ảnh mã vạch" / ô nhập bên dưới.'
          );
        } else if (/NotFoundError|Requested device not found/i.test(msg)) {
          setErrorMessage(
            'Không tìm thấy Camera trên thiết bị này. Bạn có thể chọn ảnh mã vạch hoặc dùng máy quét USB / nhập tay bên dưới.'
          );
        } else {
          setErrorMessage(
            'Không thể khởi động Camera. Hãy kiểm tra kết nối HTTPS/quyền Camera hoặc dùng tải ảnh mã vạch bên dưới.'
          );
        }
      }
    },
    [handleDecoded, stopScanner]
  );

  useEffect(() => {
    if (!isOpen) {
      stopScanner();
      return;
    }
    setScanCount(0);
    setManualCode('');
    lastScanRef.current = { code: '', time: 0 };

    const timer = setTimeout(() => {
      startCamera();
    }, 120);

    return () => {
      clearTimeout(timer);
      stopScanner();
    };
  }, [isOpen, startCamera, stopScanner]);

  const handleSwitchCamera = () => {
    if (cameras.length < 2) return;
    const nextIdx = (activeCameraIdx + 1) % cameras.length;
    startCamera(nextIdx);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      await stopScanner();
      const tempScanner = new Html5Qrcode(readerIdRef.current, {
        formatsToSupport: SUPPORTED_FORMATS,
        verbose: false,
      });
      const decoded = await tempScanner.scanFile(file, false);
      tempScanner.clear();
      handleDecoded(decoded);
      if (continuous) {
        startCamera(activeCameraIdx);
      }
    } catch {
      if (soundEnabled) playBeepSound(false);
      setErrorMessage('Không đọc được mã vạch từ ảnh vừa chọn. Hãy thử ảnh rõ nét hơn.');
      setCameraStatus('error');
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualCode.trim();
    if (!cleaned) return;
    handleDecoded(cleaned);
    setManualCode('');
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] bg-slate-900/65 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-2 sm:p-4"
      onClick={() => {
        stopScanner().finally(onClose);
      }}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#161b22] rounded-2xl border border-slate-200 dark:border-[#30363d] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-[#30363d] bg-slate-50/80 dark:bg-[#0d1117] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#294238] text-white flex items-center justify-center shrink-0 shadow-xs">
              <ScanBarcode className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                {title}
              </h3>
              <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              title={soundEnabled ? 'Tắt tiếng bíp' : 'Bật tiếng bíp'}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-[#21262d] transition-colors cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            {cameras.length > 1 && (
              <button
                type="button"
                onClick={handleSwitchCamera}
                title="Đổi camera (Trước / Sau)"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-[#21262d] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                stopScanner().finally(onClose);
              }}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-[#21262d] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-3.5 sm:p-5 space-y-3 overflow-y-auto">
          {/* Camera viewport */}
          <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-300 dark:border-[#30363d] min-h-[215px] sm:min-h-[250px] flex items-center justify-center">
            <div id={readerIdRef.current} className="w-full" />

            {cameraStatus === 'starting' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-300 bg-slate-950/90 text-xs">
                <Camera className="w-7 h-7 animate-pulse text-emerald-400" />
                <span>Đang khởi động Camera quét mã vạch...</span>
              </div>
            )}

            {cameraStatus === 'error' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center bg-slate-900/95 text-slate-200">
                <AlertCircle className="w-8 h-8 text-amber-400" />
                <p className="text-xs leading-relaxed max-w-sm">{errorMessage}</p>
                <button
                  type="button"
                  onClick={() => startCamera()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#294238] hover:bg-[#1f332b] text-white text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Thử bật lại Camera
                </button>
              </div>
            )}
          </div>

          {/* Continuous feedback banner */}
          {continuous && lastFeedback && (
            <div
              className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center gap-2.5 ${
                lastFeedback.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200'
              }`}
            >
              {lastFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
              <div className="min-w-0 flex-1">
                <span className="font-semibold">{lastFeedback.message}</span>
                <span className="ml-1.5 font-mono text-[11px] opacity-80">
                  ({lastFeedback.code})
                </span>
              </div>
            </div>
          )}

          {/* Upload image + USB / Manual input */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
            <form onSubmit={handleManualSubmit} className="relative flex items-center gap-1.5">
              <div className="relative flex-1">
                <Keyboard className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Hoặc bắn máy quét USB / gõ mã EAN-13, SKU..."
                  className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-[#30363d] rounded-lg text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-[#527565]"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-[#294238] hover:bg-[#1f332b] text-white text-xs font-semibold shrink-0 cursor-pointer transition-colors"
              >
                Xác nhận
              </button>
            </form>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-[#30363d] bg-white dark:bg-[#21262d] hover:bg-slate-50 dark:hover:bg-[#30363d] text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
              >
                <ImageUp className="w-3.5 h-3.5 text-[#527565]" />
                <span>Tải ảnh mã vạch</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 dark:border-[#30363d] bg-slate-50/70 dark:bg-[#0d1117] flex items-center justify-between text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            {continuous
              ? `Chế độ quét liên tục · Đã quét ${scanCount} lần`
              : 'Hỗ trợ: EAN-13 (893...), Code-128, UPC, QR'}
          </span>
          <button
            type="button"
            onClick={() => {
              stopScanner().finally(onClose);
            }}
            className="px-3.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-[#21262d] dark:hover:bg-[#30363d] text-slate-800 dark:text-slate-100 font-semibold cursor-pointer transition-colors"
          >
            {continuous ? 'Hoàn tất quét' : 'Đóng'}
          </button>
        </div>
      </div>
    </div>
  );
};
