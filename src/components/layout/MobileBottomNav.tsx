import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ScanBarcode,
  ArrowLeftRight,
  ClipboardCheck,
} from 'lucide-react';
import { BarcodeScannerModal } from '../common/BarcodeScannerModal';

export const MobileBottomNav: React.FC = () => {
  const navigate = useNavigate();
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 text-[10px] font-semibold transition-colors ${
      isActive
        ? 'text-[#294238] dark:text-emerald-400'
        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
    }`;

  return (
    <>
      <nav
        aria-label="Điều hướng nhanh di động"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 dark:bg-[#161b22]/95 backdrop-blur-md border-t border-slate-200 dark:border-[#30363d] grid grid-cols-5 items-center px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
      >
        <NavLink to="/dashboard" className={navItemClass}>
          <LayoutDashboard className="w-5 h-5" />
          <span className="truncate">Tổng quan</span>
        </NavLink>

        <NavLink to="/products" className={navItemClass}>
          <Package className="w-5 h-5" />
          <span className="truncate">Sản phẩm</span>
        </NavLink>

        {/* Nút trung tâm nổi bật: Quét mã vạch 1 chạm */}
        <div className="flex flex-col items-center justify-center -mt-4">
          <button
            type="button"
            onClick={() => setIsScannerOpen(true)}
            aria-label="Quét mã vạch sản phẩm"
            className="w-12 h-12 rounded-2xl bg-[#294238] hover:bg-[#1f332b] active:scale-95 text-white flex items-center justify-center shadow-lg border-2 border-white dark:border-[#161b22] transition-transform cursor-pointer"
          >
            <ScanBarcode className="w-5 h-5" />
          </button>
          <span className="text-[10px] font-bold text-[#294238] dark:text-emerald-400 mt-0.5">
            Quét mã
          </span>
        </div>

        <NavLink to="/stock-transactions" className={navItemClass}>
          <ArrowLeftRight className="w-5 h-5" />
          <span className="truncate">Xuất/Nhập</span>
        </NavLink>

        <NavLink to="/stocktaking" className={navItemClass}>
          <ClipboardCheck className="w-5 h-5" />
          <span className="truncate">Kiểm kê</span>
        </NavLink>
      </nav>

      <BarcodeScannerModal
        isOpen={isScannerOpen}
        title="Quét mã vạch sản phẩm nhanh"
        subtitle="Đưa tem mã vạch EAN-13 / SKU vào khung hình để mở ngay thông tin & kệ hàng"
        onScan={(code) => {
          setIsScannerOpen(false);
          navigate(`/products?scan=${encodeURIComponent(code)}`);
        }}
        onClose={() => setIsScannerOpen(false)}
      />
    </>
  );
};
