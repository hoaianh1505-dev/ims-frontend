import React from 'react';
import { Edit3, Trash2, Truck, Loader2, Mail, MapPin, Phone } from 'lucide-react';
import { Supplier } from '../../types/supplier.types';
import { ToggleSwitch } from '../users/ToggleSwitch';

interface SupplierTableProps {
  suppliers: Supplier[];
  loading: boolean;
  isManagerOrAdmin: boolean;
  onRowClick: (supplier: Supplier) => void;
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
  onToggleStatus: (supplier: Supplier) => void;
}

export const SupplierTable: React.FC<SupplierTableProps> = ({
  suppliers,
  loading,
  isManagerOrAdmin,
  onRowClick,
  onEdit,
  onDelete,
  onToggleStatus,
}) => {
  if (loading && suppliers.length === 0) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400 h-full">
        <Loader2 className="w-7 h-7 animate-spin text-slate-600" />
        <span className="text-sm font-medium">Đang tải danh sách nhà cung cấp...</span>
      </div>
    );
  }

  if (suppliers.length === 0) {
    return (
      <div className="py-20 text-center text-slate-400 space-y-3 h-full flex flex-col items-center justify-center">
        <Truck className="w-12 h-12 mx-auto text-slate-300 stroke-1" />
        <div className="text-base font-bold text-slate-800">Không tìm thấy nhà cung cấp nào</div>
        <p className="text-sm text-slate-500 max-w-sm mx-auto">
          Thử thay đổi từ khóa tìm kiếm hoặc bấm "Thêm nhà cung cấp" để tạo mới đối tác.
        </p>
      </div>
    );
  }

  return (
    <>
      <table className="suppliers-table hidden xl:table w-full min-w-[1060px] table-fixed text-left border-collapse text-sm">
        <thead>
          <tr className="sticky top-0 bg-slate-50 z-10 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-xs select-none shadow-2xs">
          <th className="py-3 px-3 lg:px-4 w-[23%]">Nhà cung cấp</th>
          <th className="py-3 px-3 lg:px-4 w-[14%]">Người liên hệ</th>
          <th className="py-3 px-3 lg:px-4 w-[20%]">Liên hệ</th>
          <th className="py-3 px-3 lg:px-4 w-[23%]">Địa chỉ</th>
          <th className="py-3 px-3 lg:px-4 w-[14%]">Trạng thái</th>
          {isManagerOrAdmin && (
            <th className="py-3 px-3 lg:px-4 w-[6%] min-w-[72px] text-right whitespace-nowrap">Thao tác</th>
          )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700 animate-tab-enter">
          {suppliers.map((s) => (
          <tr
            key={s.id}
            onClick={() => onRowClick(s)}
            className="hover:bg-[#f1f5f2] transition-colors group cursor-pointer"
          >
            {/* Supplier Name & Code */}
            <td className="py-3 px-3 lg:px-4 min-w-0">
              <div className="min-w-0">
                <div
                  className="font-semibold text-slate-800 group-hover:text-[#294238] transition-colors text-sm line-clamp-2 leading-snug"
                  title={s.name}
                >
                  {s.name}
                </div>
                {s.code && (
                  <span className="font-mono text-xs font-medium text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded-sm border border-slate-300 inline-block mt-1">
                    {s.code}
                  </span>
                )}
              </div>
            </td>

            {/* Contact Person */}
            <td className="py-3 px-3 lg:px-4 text-slate-800">
              {s.contact_name ? (
                <span className="font-medium text-sm">
                  {s.contact_name}
                </span>
              ) : (
                <span className="text-slate-500 italic text-xs">Chưa cập nhật</span>
              )}
            </td>

            {/* Contact info: Phone & Email */}
            <td className="py-3 px-3 lg:px-4 min-w-0">
              <div className="min-w-0">
                <div className="text-sm text-slate-800 truncate" title={s.email || undefined}>
                  {s.email || <span className="text-slate-400 italic text-xs">Chưa có email</span>}
                </div>
                {s.phone && (
                  <div className="text-xs text-slate-700 font-mono mt-1" title={s.phone}>
                    {s.phone}
                  </div>
                )}
              </div>
            </td>

            {/* Address */}
            <td className="py-3 px-3 lg:px-4 text-slate-700">
              <span className="line-clamp-2 text-sm leading-relaxed" title={s.address || undefined}>
                {s.address || <span className="text-slate-400 italic text-xs">Chưa có địa chỉ</span>}
              </span>
            </td>

            {/* Active Status Switch */}
            <td className="py-3 px-3 lg:px-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-2">
                <ToggleSwitch
                  checked={s.is_active}
                  disabled={!isManagerOrAdmin}
                  onChange={() => onToggleStatus(s)}
                  title={s.is_active ? 'Bấm để tạm ngưng giao dịch' : 'Bấm để kích hoạt giao dịch'}
                />
                <span
                  className={`text-xs font-medium w-24 text-left ${
                    s.is_active ? 'text-emerald-800' : 'text-slate-600'
                  }`}
                >
                  {s.is_active ? 'Đang hợp tác' : 'Tạm ngưng'}
                </span>
              </div>
            </td>

            {/* Actions */}
            {isManagerOrAdmin && (
              <td
                className="py-3 px-2 text-right whitespace-nowrap"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="inline-flex items-center justify-end gap-0.5">
                  <button
                    onClick={() => onEdit(s)}
                    className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-sm transition-colors cursor-pointer"
                    title="Chỉnh sửa đối tác"
                    aria-label="Chỉnh sửa đối tác"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onDelete(s)}
                    className="p-1.5 text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-sm transition-colors cursor-pointer"
                    title="Xóa nhà cung cấp"
                    aria-label="Xóa nhà cung cấp"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            )}
          </tr>
          ))}
        </tbody>
      </table>

      <div className="suppliers-mobile-list xl:hidden divide-y divide-slate-200">
        {suppliers.map((s) => (
          <article
            key={`mobile-${s.id}`}
            onClick={() => onRowClick(s)}
            className="suppliers-mobile-card p-3 sm:p-4 space-y-3 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-semibold text-slate-800 text-sm leading-snug" title={s.name}>
                  {s.name}
                </h2>
                {s.code && (
                  <span className="mt-1 inline-block border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-medium text-slate-700">
                    {s.code}
                  </span>
                )}
              </div>
              {isManagerOrAdmin && (
                <div
                  className="inline-flex shrink-0 items-center gap-0.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => onEdit(s)}
                    className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-sm transition-colors cursor-pointer"
                    title="Chỉnh sửa đối tác"
                    aria-label="Chỉnh sửa đối tác"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(s)}
                    className="p-1.5 text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-sm transition-colors cursor-pointer"
                    title="Xóa nhà cung cấp"
                    aria-label="Xóa nhà cung cấp"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="grid gap-2 sm:grid-cols-2 text-xs">
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  Người liên hệ
                </div>
                <div className="mt-0.5 text-sm font-medium text-slate-800">
                  {s.contact_name || 'Chưa cập nhật'}
                </div>
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex min-w-0 items-center gap-1.5 text-slate-700">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span className="truncate" title={s.email || undefined}>
                    {s.email || 'Chưa có email'}
                  </span>
                </div>
                {s.phone && (
                  <div className="flex items-center gap-1.5 font-mono text-slate-700">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    <span>{s.phone}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-start gap-1.5 text-sm text-slate-700">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <span className="break-words" title={s.address || undefined}>
                {s.address || <span className="text-slate-500 italic text-xs">Chưa có địa chỉ</span>}
              </span>
            </div>

            <div
              className="flex items-center gap-2 border-t border-slate-200 pt-2"
              onClick={(e) => e.stopPropagation()}
            >
              <ToggleSwitch
                checked={s.is_active}
                disabled={!isManagerOrAdmin}
                onChange={() => onToggleStatus(s)}
                title={s.is_active ? 'Bấm để tạm ngưng giao dịch' : 'Bấm để kích hoạt giao dịch'}
              />
              <span className={`text-xs font-semibold ${
                s.is_active ? 'text-emerald-800' : 'text-slate-600'
              }`}>
                {s.is_active ? 'Đang hợp tác' : 'Tạm ngưng'}
              </span>
            </div>
          </article>
        ))}
      </div>
    </>
  );
};

