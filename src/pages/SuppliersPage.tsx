import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Supplier, FilterSupplierParams } from '../types/supplier.types';
import { suppliersService } from '../services/suppliers.service';
import { useAuthStore } from '../stores/auth.store';
import { showToast } from '../utils/toast.util';
import { SupplierTable } from '../components/suppliers/SupplierTable';
import { SupplierFormModal } from '../components/suppliers/SupplierFormModal';
import { DeleteSupplierModal } from '../components/suppliers/DeleteSupplierModal';
import { SupplierDetailDrawer } from '../components/suppliers/SupplierDetailDrawer';

export const SuppliersPage: React.FC = () => {
  const { user } = useAuthStore();
  const isManagerOrAdmin = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  // Data state
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

  // Modal / Drawer state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [deletingSupplier, setDeletingSupplier] = useState<Supplier | null>(null);
  const [activeDrawerSupplier, setActiveDrawerSupplier] = useState<Supplier | null>(null);

  // Fetch Suppliers
  const fetchSuppliers = useCallback(async () => {
    setLoading(true);
    try {
      const params: FilterSupplierParams = {
        page,
        limit,
        search: search.trim() || undefined,
        is_active:
          statusFilter === 'ACTIVE' ? true : statusFilter === 'INACTIVE' ? false : undefined,
      };
      const res = await suppliersService.getAll(params);
      setSuppliers(res.data || []);
      setTotal(res.meta?.total || 0);
    } catch (err: any) {
      console.error(err);
      showToast.error('Không thể tải danh sách nhà cung cấp');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter]);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  // Debounced search reset page
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [total, limit]);

  // Handlers
  const handleOpenCreate = () => {
    setEditingSupplier(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (s: Supplier) => {
    setEditingSupplier(s);
    setIsFormModalOpen(true);
  };

  const handleOpenDelete = (s: Supplier) => {
    setDeletingSupplier(s);
  };

  const handleToggleStatus = async (s: Supplier) => {
    const nextStatus = !s.is_active;
    try {
      const updated = await suppliersService.update(s.id, {
        is_active: nextStatus,
      });
      const resolvedSupplier = { ...s, ...updated, is_active: nextStatus };
      setSuppliers((prev) =>
        prev.map((item) => (item.id === s.id ? resolvedSupplier : item))
      );
      if (activeDrawerSupplier?.id === s.id) {
        setActiveDrawerSupplier(resolvedSupplier);
      }
      showToast.success(
        nextStatus
          ? `Đã kích hoạt hợp tác với "${s.name}"`
          : `Đã tạm ngưng hợp tác với "${s.name}"`
      );
    } catch (err: any) {
      console.error(err);
      showToast.error('Không thể thay đổi trạng thái nhà cung cấp');
      fetchSuppliers();
    }
  };

  return (
    <div className="suppliers-page min-w-0 flex-1 flex flex-col min-h-0 px-3 sm:px-6 lg:px-8 py-4 max-w-[1560px] w-full mx-auto space-y-3.5">
      {/* PAGE HEADER */}
      <div className="suppliers-page-header shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 min-h-[52px]">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-slate-900 tracking-tight">
            Nhà cung cấp
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Quản lý danh sách đối tác cung ứng và thông tin liên hệ nhập hàng
          </p>
        </div>

        {isManagerOrAdmin && (
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#294238] hover:bg-[#20372e] text-white rounded-sm text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Thêm nhà cung cấp</span>
          </button>
        )}
      </div>

      {/* TOOLBAR */}
      <div className="suppliers-toolbar shrink-0 bg-white p-3 sm:p-3.5 border border-slate-200 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 min-h-[58px]">
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 flex-1 min-w-0">
          {/* Search Input */}
          <div className="relative w-full sm:w-80 max-w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên đối tác, mã NCC, SĐT..."
              className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-300 rounded-sm text-sm font-medium text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#527565]/20 focus:border-[#527565] focus:bg-white transition-colors"
            />
          </div>

          {/* Status Filter Tabs */}
          <div className="suppliers-status-tabs flex w-full sm:w-auto items-center gap-1 bg-slate-100 p-1 rounded-sm text-xs sm:text-sm font-medium overflow-x-auto">
            <button
              onClick={() => setStatusFilter('ALL')}
              aria-pressed={statusFilter === 'ALL'}
              className={`px-2.5 sm:px-3 py-2 whitespace-nowrap rounded-sm transition-colors cursor-pointer ${
                statusFilter === 'ALL'
                  ? 'bg-[#294238] text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả ({total})
            </button>
            <button
              onClick={() => setStatusFilter('ACTIVE')}
              aria-pressed={statusFilter === 'ACTIVE'}
              className={`px-2.5 sm:px-3 py-2 whitespace-nowrap rounded-sm transition-colors cursor-pointer ${
                statusFilter === 'ACTIVE'
                  ? 'bg-[#294238] text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Đang hợp tác
            </button>
            <button
              onClick={() => setStatusFilter('INACTIVE')}
              aria-pressed={statusFilter === 'INACTIVE'}
              className={`px-2.5 sm:px-3 py-2 whitespace-nowrap rounded-sm transition-colors cursor-pointer ${
                statusFilter === 'INACTIVE'
                  ? 'bg-[#294238] text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tạm ngưng
            </button>
          </div>
        </div>

        {/* Refresh button */}
        <button
          onClick={fetchSuppliers}
          className="p-2.5 self-end sm:self-auto text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-sm transition-colors cursor-pointer border border-slate-300 bg-white"
          title="Làm mới dữ liệu"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-slate-700' : ''}`} />
        </button>
      </div>

      {/* MAIN TABLE CONTAINER */}
      <div className="suppliers-table-shell flex-1 min-h-[380px] bg-white border border-slate-200 overflow-hidden flex flex-col">
        <div className="flex-1 min-h-0 min-w-0 overflow-auto custom-scrollbar">
          <SupplierTable
            suppliers={suppliers}
            loading={loading}
            isManagerOrAdmin={isManagerOrAdmin}
            onRowClick={(s) => setActiveDrawerSupplier(s)}
            onEdit={handleOpenEdit}
            onDelete={handleOpenDelete}
            onToggleStatus={handleToggleStatus}
          />
        </div>

        {/* PAGINATION FOOTER */}
        <div className="suppliers-pagination shrink-0 px-3 sm:px-5 py-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <span>Hiển thị</span>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 bg-white border border-slate-300 rounded-sm text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#294238] cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <span>trên tổng số <strong className="text-slate-900">{total}</strong> đối tác</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              title="Trang trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold px-2 text-slate-800">
              {page} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              title="Trang sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* MODALS & DRAWERS */}
      <SupplierFormModal
        isOpen={isFormModalOpen}
        supplier={editingSupplier}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingSupplier(null);
        }}
        onSuccess={fetchSuppliers}
      />

      <DeleteSupplierModal
        supplier={deletingSupplier}
        onClose={() => setDeletingSupplier(null)}
        onSuccess={fetchSuppliers}
      />

      <SupplierDetailDrawer
        supplier={activeDrawerSupplier}
        onClose={() => setActiveDrawerSupplier(null)}
        onEdit={(s) => {
          setActiveDrawerSupplier(null);
          handleOpenEdit(s);
        }}
        isManagerOrAdmin={isManagerOrAdmin}
      />
    </div>
  );
};

