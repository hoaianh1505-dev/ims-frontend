import React from 'react';
import { Edit3, Trash2, Users, Loader2, Mail, MapPin, Phone } from 'lucide-react';
import { Customer, CustomerType } from '../../types/customer.types';
import { ToggleSwitch } from '../users/ToggleSwitch';

interface CustomerTableProps {
  customers: Customer[];
  loading: boolean;
  isManagerOrAdmin: boolean;
  onRowClick: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
  onToggleStatus: (customer: Customer) => void;
}

const TYPE_CONFIG: Record<CustomerType, { label: string; badgeClass: string }> = {
  RETAIL: {
    label: 'Khách lẻ',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
  },
  WHOLESALE: {
    label: 'Khách sỉ',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-300',
  },
  DISTRIBUTOR: {
    label: 'Đại lý phân phối',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-300',
  },
};

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(val || 0);

export const CustomerTable: React.FC<CustomerTableProps> = ({
  customers,
  loading,
  isManagerOrAdmin,
  onRowClick,
  onEdit,
  onDelete,
  onToggleStatus,
}) => {
  if (loading && customers.length === 0) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400 h-full">
        <Loader2 className="w-7 h-7 animate-spin text-slate-600" />
        <span className="text-sm font-medium">Đang tải danh sách khách hàng...</span>
      </div>
    );
  }

  if (customers.length === 0) {
    return (
      <div className="py-20 text-center text-slate-400 space-y-3 h-full flex flex-col items-center justify-center">
        <Users className="w-12 h-12 mx-auto text-slate-300 stroke-1" />
        <div className="text-base font-bold text-slate-800">Không tìm thấy khách hàng nào</div>
        <p className="text-sm text-slate-500 max-w-sm mx-auto">
          Thử thay đổi từ khóa tìm kiếm hoặc bấm "Thêm khách hàng" để tạo mới đối tác xuất kho.
        </p>
      </div>
    );
  }

  return (
    <>
      <table className="customers-table hidden xl:table w-full min-w-[1120px] table-fixed text-left border-collapse text-sm">
        <thead>
          <tr className="sticky top-0 bg-slate-50 z-10 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-xs select-none shadow-2xs">
            <th className="py-3 px-3 lg:px-4 w-[20%]">Khách hàng / Đối tác</th>
            <th className="py-3 px-3 lg:px-4 w-[13%]">Phân loại</th>
            <th className="py-3 px-3 lg:px-4 w-[17%]">Thông tin liên hệ</th>
            <th className="py-3 px-3 lg:px-4 w-[19%]">Địa chỉ / MST</th>
            <th className="py-3 px-3 lg:px-4 w-[15%] text-right">Công nợ / Hạn mức</th>
            <th className="py-3 px-3 lg:px-4 w-[10%]">Trạng thái</th>
            {isManagerOrAdmin && (
              <th className="py-3 px-3 lg:px-4 w-[6%] min-w-[72px] text-right whitespace-nowrap">Thao tác</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700 animate-tab-enter">
          {customers.map((c) => {
            const typeCfg = TYPE_CONFIG[c.type] || TYPE_CONFIG.RETAIL;

            return (
              <tr
                key={c.id}
                onClick={() => onRowClick(c)}
                className="hover:bg-[#f1f5f2] transition-colors group cursor-pointer"
              >
                <td className="py-3 px-3 lg:px-4 min-w-0">
                  <div
                    className="font-semibold text-slate-800 group-hover:text-[#294238] transition-colors text-sm line-clamp-2 leading-snug"
                    title={c.name}
                  >
                    {c.name}
                  </div>
                  {c.code && (
                    <span className="font-mono text-xs font-medium text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded-sm border border-slate-300 inline-block mt-1">
                      {c.code}
                    </span>
                  )}
                </td>

                <td className="py-3 px-3 lg:px-4">
                  <span className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-semibold border ${typeCfg.badgeClass}`}>
                    {typeCfg.label}
                  </span>
                </td>

                <td className="py-3 px-3 lg:px-4 min-w-0">
                  <div className="text-sm text-slate-800 truncate" title={c.phone || undefined}>
                    {c.phone ? (
                      <span className="font-mono font-medium">{c.phone}</span>
                    ) : (
                      <span className="text-slate-500 italic text-xs">Chưa có SĐT</span>
                    )}
                  </div>
                  {c.email && (
                    <div className="text-xs text-slate-700 truncate mt-1" title={c.email}>
                      {c.email}
                    </div>
                  )}
                </td>

                <td className="py-3 px-3 lg:px-4 text-slate-700 min-w-0">
                  <div className="line-clamp-2 text-sm leading-relaxed" title={c.address || undefined}>
                    {c.address || (
                      <span className="text-slate-500 italic text-xs">Chưa có địa chỉ</span>
                    )}
                  </div>
                  {c.tax_id && (
                    <div className="text-xs text-slate-700 font-mono mt-1" title={`MST: ${c.tax_id}`}>
                      MST: {c.tax_id}
                    </div>
                  )}
                </td>

                <td className="py-3 px-3 lg:px-4 text-right whitespace-nowrap">
                  <div className="font-mono font-bold text-slate-900 text-sm">
                    {formatCurrency(c.current_debt)}
                  </div>
                  <div className="text-[11px] text-slate-600 font-mono mt-1">
                    HM: {formatCurrency(c.debt_limit)}
                  </div>
                </td>

                <td className="py-3 px-3 lg:px-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center gap-2">
                    <ToggleSwitch
                      checked={c.is_active}
                      disabled={!isManagerOrAdmin}
                      onChange={() => onToggleStatus(c)}
                      title={
                        c.is_active ? 'Bấm để tạm ngưng giao dịch' : 'Bấm để kích hoạt giao dịch'
                      }
                    />
                    <span className={`text-xs font-semibold ${
                      c.is_active ? 'text-emerald-800' : 'text-slate-600'
                    }`}>
                      {c.is_active ? 'Đang hợp tác' : 'Tạm ngưng'}
                    </span>
                  </div>
                </td>

                {isManagerOrAdmin && (
                  <td
                    className="py-3 px-2 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center justify-end gap-0.5">
                      <button
                        onClick={() => onEdit(c)}
                        className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-sm transition-colors cursor-pointer"
                        title="Chỉnh sửa thông tin khách hàng"
                        aria-label="Chỉnh sửa thông tin khách hàng"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(c)}
                        className="p-1.5 text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-sm transition-colors cursor-pointer"
                        title="Xóa khách hàng"
                        aria-label="Xóa khách hàng"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="customers-mobile-list xl:hidden divide-y divide-slate-200">
        {customers.map((c) => {
          const typeCfg = TYPE_CONFIG[c.type] || TYPE_CONFIG.RETAIL;

          return (
            <article
              key={`mobile-${c.id}`}
              onClick={() => onRowClick(c)}
              className="customers-mobile-card p-3 sm:p-4 space-y-3 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-semibold text-slate-800 text-sm leading-snug" title={c.name}>
                    {c.name}
                  </h2>
                  {c.code && (
                    <span className="mt-1 inline-block border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-medium text-slate-700">
                      {c.code}
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className={`inline-flex border px-2 py-1 text-[11px] font-semibold ${typeCfg.badgeClass}`}>
                    {typeCfg.label}
                  </span>
                  {isManagerOrAdmin && (
                    <div
                      className="inline-flex items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => onEdit(c)}
                        className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-sm transition-colors cursor-pointer"
                        title="Chỉnh sửa thông tin khách hàng"
                        aria-label="Chỉnh sửa thông tin khách hàng"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(c)}
                        className="p-1.5 text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-sm transition-colors cursor-pointer"
                        title="Xóa khách hàng"
                        aria-label="Xóa khách hàng"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 text-xs">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-slate-700">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    <span>{c.phone || 'Chưa có SĐT'}</span>
                  </div>
                  {c.email && (
                    <div className="flex min-w-0 items-center gap-1.5 text-slate-700">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      <span className="truncate" title={c.email}>{c.email}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-start gap-1.5 text-slate-700">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <div className="min-w-0">
                    <div className="break-words" title={c.address || undefined}>
                      {c.address || 'Chưa có địa chỉ'}
                    </div>
                    {c.tax_id && (
                      <div className="mt-1 font-mono text-slate-700">MST: {c.tax_id}</div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-2">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    Công nợ
                  </div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-slate-900">
                    {formatCurrency(c.current_debt)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    Hạn mức
                  </div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-slate-700">
                    {formatCurrency(c.debt_limit)}
                  </div>
                </div>
              </div>

              <div
                className="flex items-center gap-2 border-t border-slate-200 pt-2"
                onClick={(e) => e.stopPropagation()}
              >
                <ToggleSwitch
                  checked={c.is_active}
                  disabled={!isManagerOrAdmin}
                  onChange={() => onToggleStatus(c)}
                  title={c.is_active ? 'Bấm để tạm ngưng giao dịch' : 'Bấm để kích hoạt giao dịch'}
                />
                <span className={`text-xs font-semibold ${
                  c.is_active ? 'text-emerald-800' : 'text-slate-600'
                }`}>
                  {c.is_active ? 'Đang hợp tác' : 'Tạm ngưng'}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
};

