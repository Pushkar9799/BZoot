import React, { useEffect, useState, ChangeEvent, FormEvent } from 'react';
import DataTable from '../../components/Admin/DataTable';
import { showSuccess, showError } from "@/utils/toastService";

interface Coupon {
  _id?: string;
  code: string;
  description?: string;
  type: 'percentage' | 'fixed';
  value: number | string;
  minimumOrderAmount?: number | string;
  maximumDiscountAmount?: number | string;
  usageLimit?: number | string;
  userUsageLimit?: number | string;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
  isFirstTimeUser: boolean;
  createdBy: string;
}

const CouponsPage: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [formData, setFormData] = useState<Coupon>({
    code: '',
    description: '',
    type: 'percentage',
    value: '',
    minimumOrderAmount: '',
    maximumDiscountAmount: '',
    usageLimit: '',
    userUsageLimit: '1',
    validFrom: '',
    validUntil: '',
    isActive: true,
    isFirstTimeUser: false,
    createdBy: localStorage.getItem("adminId") || '',
  });

  const fetchCoupons = async () => {
    try {
      const res = await fetch('https://api.bzoot.com/api/admin/coupons');
      const data = await res.json();
      if (data.success) setCoupons(data.coupons);
    } catch (err) {
      console.error('Failed to fetch coupons:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleDelete = async (id: string | undefined) => {
    if (!id || !window.confirm('Delete this coupon?')) return;
    try {
      const res = await fetch(`https://api.bzoot.com/api/admin/coupons/${id}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (result.success) {
        setCoupons((prev) => prev.filter((c) => c._id !== id));
      }
    } catch (err) {
      console.error('Error deleting coupon:', err);
    }
  };

  const handleOpenModal = (coupon: Coupon | null = null) => {
    if (coupon) {
      setEditingCoupon(coupon);
      setFormData({
        code: coupon.code || '',
        description: coupon.description || '',
        type: coupon.type || 'percentage',
        value: coupon.value || '',
        minimumOrderAmount: coupon.minimumOrderAmount || '',
        maximumDiscountAmount: coupon.maximumDiscountAmount || '',
        usageLimit: coupon.usageLimit || '',
        userUsageLimit: coupon.userUsageLimit || '1',
        validFrom: coupon.validFrom?.slice(0, 10) || '',
        validUntil: coupon.validUntil?.slice(0, 10) || '',
        isActive: coupon.isActive ?? true,
        isFirstTimeUser: coupon.isFirstTimeUser ?? false,
        createdBy: coupon.createdBy || localStorage.getItem("adminId") || '',
      });
    } else {
      setEditingCoupon(null);
      setFormData({
        code: '',
        description: '',
        type: 'percentage',
        value: '',
        minimumOrderAmount: '',
        maximumDiscountAmount: '',
        usageLimit: '',
        userUsageLimit: '1',
        validFrom: '',
        validUntil: '',
        isActive: true,
        isFirstTimeUser: false,
        createdBy: localStorage.getItem("adminId") || '',
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingCoupon(null);
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, type, value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const method = editingCoupon ? 'PUT' : 'POST';
    const url = editingCoupon
      ? `https://api.bzoot.com/api/admin/coupons/${editingCoupon._id}`
      : 'https://api.bzoot.com/api/admin/coupons';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const result = await res.json();
      if (result.success) {
        await fetchCoupons();
        handleCloseModal();
      } else {
        alert(result.message || 'Operation failed.');
      }
    } catch (err) {
      console.error('Submit error:', err);
      alert('Something went wrong.');
    }
  };

  const columns = [
    { key: 'code', label: 'Code' },
    { key: 'type', label: 'Type' },
    { key: 'value', label: 'Value' },
    { key: 'minimumOrderAmount', label: 'Min Order' },
    {
      key: 'validUntil',
      label: 'Expires',
      render: (val: string) => (val ? new Date(val).toLocaleDateString() : '-'),
    },
    { key: 'isActive', label: 'Active', render: (val: boolean) => (val ? '✅' : '❌') },
  ];

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between mb-6 gap-4">
        <h2 className="text-2xl font-semibold">All Coupons</h2>
        <button
          onClick={() => handleOpenModal()}
          className="bg-black text-white px-5 py-2 rounded hover:bg-gray-900 transition"
        >
          + Add Coupon
        </button>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-600">Loading coupons...</div>
      ) : (
        <DataTable
          columns={columns}
          data={coupons}
          onEdit={handleOpenModal}
          onDelete={handleDelete}
        />
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4">
              {editingCoupon ? 'Update Coupon' : 'Add Coupon'}
            </h2>
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="COUPON2025"
                required
                className="border px-3 py-2 rounded w-full"
              />
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Description"
                className="border px-3 py-2 rounded w-full"
              />
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed</option>
              </select>
              <input
                type="number"
                name="value"
                value={formData.value}
                onChange={handleChange}
                placeholder="Discount value"
                required
                className="border px-3 py-2 rounded w-full"
              />
              <input
                type="number"
                name="minimumOrderAmount"
                value={formData.minimumOrderAmount}
                onChange={handleChange}
                placeholder="Min Order Amount"
                className="border px-3 py-2 rounded w-full"
              />
              <input
                type="number"
                name="maximumDiscountAmount"
                value={formData.maximumDiscountAmount}
                onChange={handleChange}
                placeholder="Max Discount Amount"
                className="border px-3 py-2 rounded w-full"
              />
              <input
                type="number"
                name="usageLimit"
                value={formData.usageLimit}
                onChange={handleChange}
                placeholder="Usage Limit"
                className="border px-3 py-2 rounded w-full"
              />
              <input
                type="number"
                name="userUsageLimit"
                value={formData.userUsageLimit}
                onChange={handleChange}
                placeholder="User Usage Limit"
                className="border px-3 py-2 rounded w-full"
              />
              <input
                type="date"
                name="validFrom"
                value={formData.validFrom}
                onChange={handleChange}
                required
                className="border px-3 py-2 rounded w-full"
              />
              <input
                type="date"
                name="validUntil"
                value={formData.validUntil}
                onChange={handleChange}
                required
                className="border px-3 py-2 rounded w-full"
              />
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                />
                Active
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isFirstTimeUser"
                  checked={formData.isFirstTimeUser}
                  onChange={handleChange}
                />
                First-time User Only
              </label>

              <div className="col-span-1 sm:col-span-2 flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 border rounded hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-black text-white px-4 py-2 rounded hover:bg-gray-900 transition"
                >
                  {editingCoupon ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CouponsPage;
