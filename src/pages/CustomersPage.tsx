import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Store,
  Building,
  ShoppingBag,
} from 'lucide-react';
import {
  Customer,
  CustomerType,
  FilterCustomerParams,
} from '../types/customer.types';
import { customersService } from '../services/customers.service';
import { useAuthStore } from '../stores/auth.store';
import { showToast } from '../utils/toast.util';
import { CustomerTable } from '../components/customers/CustomerTable';
import { CustomerFormModal } from '../components/customers/CustomerFormModal';
import { DeleteCustomerModal } from '../components/customers/DeleteCustomerModal';
import { CustomerDetailDrawer } from '../components/customers/CustomerDetailDrawer';

export const CustomersPage: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const isManagerOrAdmin = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  // Data state
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | CustomerType>('ALL');

  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

  // Modal / Drawer state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);
  const [activeDrawerCustomer, setActiveDrawerCustomer] = useState<Customer | null>(null);

  // Fetch Customers
  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params: FilterCustomerParams = {
        page,
        limit,
        search: search.trim() || undefined,
        type: typeFilter === 'ALL' ? undefined : typeFilter,
        is_active:
          statusFilter === 'ACTIVE' ? true : statusFilter === 'INACTIVE' ? false : undefined,
      };
      const res = await customersService.getAll(params);
      setCustomers(res.data || []);
      setTotal(res.meta?.total || 0);
    } catch (err: any) {
      console.error(err);
      showToast.error('Không thể tải danh sách khách hàng');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter, typeFilter]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Debounced search / filter reset page
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, typeFilter]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [total, limit]);

  // Handlers
  const handleOpenCreate = () => {
    setEditingCustomer(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (c: Customer) => {
    setEditingCustomer(c);
    setIsFormModalOpen(true);
  };

  const handleOpenDelete = (c: Customer) => {
    setDeletingCustomer(c);
  };

  const handleToggleStatus = async (c: Customer) => {
    const nextStatus = !c.is_active;
    try {
      const updated = await customersService.update(c.id, {
        is_active: nextStatus,
      });
      const resolvedCustomer = { ...c, ...updated, is_active: nextStatus };
      setCustomers((prev) =>
        prev.map((item) => (item.id === c.id ? resolvedCustomer : item))
      );
      if (activeDrawerCustomer?.id === c.id) {
        setActiveDrawerCustomer(resolvedCustomer);
      }
      showToast.success(
        nextStatus
          ? `Đã kích hoạt hợp tác với "${c.name}"`
          : `Đã tạm ngưng hợp tác với "${c.name}"`
      );
    } catch (err: any) {
      console.error(err);
      showToast.error('Không thể thay đổi trạng thái khách hàng');
      fetchCustomers();
    }
  };

  const handleNewExportOrder = (c: Customer) => {
    setActiveDrawerCustomer(null);
    navigate(`/stock-transactions?action=export&customer_id=${c.id}`);
  };

  return (
    <div className="customers-page min-w-0 flex-1 flex flex-col min-h-0 px-3 sm:px-6 lg:px-8 py-4 max-w-[1560px] w-full mx-auto space-y-3.5">
      {/* PAGE HEADER */}
      <div className="customers-page-header shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 min-h-[52px]">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-slate-900 tracking-tight">
            Khách hàng & Đại lý
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Quản lý danh sách đối tác khách hàng, nhà phân phối, hạn mức công nợ và xuất bán hàng hóa
          </p>
        </div>

        {isManagerOrAdmin && (
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#294238] hover:bg-[#20372e] text-white rounded-sm text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Thêm khách hàng</span>
          </button>
        )}
      </div>

      {/* TOOLBAR */}
      <div className="customers-toolbar shrink-0 bg-white p-3 sm:p-3.5 border border-slate-200 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 min-h-[58px]">
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 flex-1 min-w-0">
          {/* Search Input */}
          <div className="relative w-full sm:w-72 max-w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên khách, mã KH, SĐT..."
              className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-300 rounded-sm text-sm font-medium text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#527565]/20 focus:border-[#527565] focus:bg-white transition-colors"
            />
          </div>

          {/* Customer Type Filter */}
          <div className="customers-type-tabs flex w-full sm:w-auto items-center gap-1 bg-slate-100 p-1 rounded-sm text-xs font-medium overflow-x-auto">
            <button
              onClick={() => setTypeFilter('ALL')}
              aria-pressed={typeFilter === 'ALL'}
              className={`px-2.5 py-2 whitespace-nowrap rounded-sm transition-colors cursor-pointer ${
                typeFilter === 'ALL'
                  ? 'bg-[#294238] text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả loại
            </button>
            <button
              onClick={() => setTypeFilter('RETAIL')}
              aria-pressed={typeFilter === 'RETAIL'}
              className={`px-2.5 py-2 whitespace-nowrap rounded-sm transition-colors cursor-pointer flex items-center gap-1.5 ${
                typeFilter === 'RETAIL'
                  ? 'bg-[#294238] text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShoppingBag className={`w-3.5 h-3.5 ${typeFilter === 'RETAIL' ? 'text-white' : 'text-blue-700'}`} />
              <span>Khách lẻ</span>
            </button>
            <button
              onClick={() => setTypeFilter('WHOLESALE')}
              aria-pressed={typeFilter === 'WHOLESALE'}
              className={`px-2.5 py-2 whitespace-nowrap rounded-sm transition-colors cursor-pointer flex items-center gap-1.5 ${
                typeFilter === 'WHOLESALE'
                  ? 'bg-[#294238] text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Store className={`w-3.5 h-3.5 ${typeFilter === 'WHOLESALE' ? 'text-white' : 'text-indigo-700'}`} />
              <span>Khách buôn / sỉ</span>
            </button>
            <button
              onClick={() => setTypeFilter('DISTRIBUTOR')}
              aria-pressed={typeFilter === 'DISTRIBUTOR'}
              className={`px-2.5 py-2 whitespace-nowrap rounded-sm transition-colors cursor-pointer flex items-center gap-1.5 ${
                typeFilter === 'DISTRIBUTOR'
                  ? 'bg-[#294238] text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building className={`w-3.5 h-3.5 ${typeFilter === 'DISTRIBUTOR' ? 'text-white' : 'text-purple-700'}`} />
              <span>Đại lý phân phối</span>
            </button>
          </div>

          {/* Status Filter Tabs */}
          <div className="customers-status-tabs flex w-full sm:w-auto items-center gap-1 bg-slate-100 p-1 rounded-sm text-xs sm:text-sm font-medium overflow-x-auto">
            <button
              onClick={() => setStatusFilter('ALL')}
              aria-pressed={statusFilter === 'ALL'}
              className={`px-2.5 sm:px-3 py-2 whitespace-nowrap rounded-sm transition-colors cursor-pointer ${
                statusFilter === 'ALL'
                  ? 'bg-[#294238] text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả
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
          onClick={() => fetchCustomers()}
          disabled={loading}
          title="Làm mới danh sách"
          className="p-2.5 self-end sm:self-auto border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 rounded-sm transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* TABLE CONTAINER */}
      <div className="customers-table-shell flex-1 min-h-0 bg-white border border-slate-200 flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 min-w-0 overflow-auto custom-scrollbar">
          <CustomerTable
            customers={customers}
            loading={loading}
            isManagerOrAdmin={isManagerOrAdmin}
            onRowClick={(c) => setActiveDrawerCustomer(c)}
            onEdit={handleOpenEdit}
            onDelete={handleOpenDelete}
            onToggleStatus={handleToggleStatus}
          />
        </div>

        {/* PAGINATION FOOTER */}
        <div className="customers-pagination shrink-0 px-3 sm:px-5 py-2.5 border-t border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <span>Hiển thị</span>
            <select
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="bg-white border border-slate-300 rounded-sm px-2 py-1 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <span>trên tổng số <strong className="text-slate-900">{total}</strong> khách hàng</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">
              Trang {page} / {totalPages}
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-white shadow-2xs overflow-hidden">
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 border-r border-slate-100 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODALS & DRAWERS */}
      <CustomerFormModal
        isOpen={isFormModalOpen}
        customer={editingCustomer}
        onClose={() => setIsFormModalOpen(false)}
        onSuccess={() => {
          fetchCustomers();
          if (activeDrawerCustomer && editingCustomer?.id === activeDrawerCustomer.id) {
            customersService.getById(editingCustomer.id).then((fresh) => {
              setActiveDrawerCustomer(fresh);
            });
          }
        }}
      />

      <DeleteCustomerModal
        customer={deletingCustomer}
        onClose={() => setDeletingCustomer(null)}
        onSuccess={() => {
          if (activeDrawerCustomer?.id === deletingCustomer?.id) {
            setActiveDrawerCustomer(null);
          }
          fetchCustomers();
        }}
      />

      <CustomerDetailDrawer
        customer={activeDrawerCustomer}
        isManagerOrAdmin={isManagerOrAdmin}
        onClose={() => setActiveDrawerCustomer(null)}
        onEdit={(c) => {
          handleOpenEdit(c);
        }}
        onToggleStatus={handleToggleStatus}
        onNewExportOrder={handleNewExportOrder}
      />
    </div>
  );
};
