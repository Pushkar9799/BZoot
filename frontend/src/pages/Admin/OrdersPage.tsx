import React, { useEffect, useState } from 'react';
import DataTable from '../../components/Admin/DataTable';
//import { showSuccess, showError } from "../../utils/toastService";
import { showSuccess, showError } from "@/utils/toastService";

interface TrackingEntry {
  status: string;
  message?: string;
  location?: string;
  timestamp: string;
}

interface Order {
  _id: string;
  orderNumber: string;
  customerInfo?: {
    phone?: string;
  };
  paymentInfo?: {
    status?: string;
  };
  totalPrice?: number;
  createdAt: string;
  tracking?: TrackingEntry[];
}

interface StatusForm {
  status: string;
  message: string;
  location: string;
  trackingNumber: string;
  shippingCarrier: string;
}

const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [statusForm, setStatusForm] = useState<StatusForm>({
    status: '',
    message: '',
    location: '',
    trackingNumber: '',
    shippingCarrier: '',
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch('https://api.bzoot.com/api/admin/orders', {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setOrders(data);
      } else {
        showError('Unexpected orders format:', data);
      }
    } catch (err) {
      showError('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!selectedOrder) return;

    try {
      const res = await fetch(
        `https://api.bzoot.com/api/admin/orders/${selectedOrder._id}/status`,
        {
          method: 'PUT',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(statusForm),
        }
      );

      const result = await res.json();
      if (result.success) {
        showSuccess('Order status updated successfully.');
        setShowModal(false);
        setSelectedOrder(null);
        setStatusForm({
          status: '',
          message: '',
          location: '',
          trackingNumber: '',
          shippingCarrier: '',
        });
        fetchOrders();
      } else {
        showError(result.message || 'Status update failed.');
      }
    } catch (err) {
      showError('Error updating order status:', err);
      showError('Something went wrong. Try again.');
    }
  };

  const columns = [
    { key: 'orderNumber', label: 'Order ID' },
    {
      key: 'customerInfo.phone',
      label: 'Phone',
      render: (_: any, row: Order) => row?.customerInfo?.phone || 'N/A',
    },
    {
      key: 'paymentInfo.status',
      label: 'Payment',
      render: (_: any, row: Order) => (
        <span
          className={
            row?.paymentInfo?.status?.toLowerCase() === 'pending'
              ? 'text-red-600 font-semibold'
              : 'text-green-600 font-medium'
          }
        >
          {row?.paymentInfo?.status || 'Unpaid'}
        </span>
      ),
    },
    {
      key: 'totalPrice',
      label: 'Amount',
      render: (_: any, row: Order) => `₹${row.totalPrice || 0}`,
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (val: string) => new Date(val).toLocaleDateString(),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_: any, row: Order) => (
        <button
          onClick={() => {
            setSelectedOrder(row);
            setShowModal(true);
          }}
          className="text-blue-600 hover:underline"
        >
          Update Status
        </button>
      ),
    },
  ];

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">All Orders</h2>

      {loading ? (
        <p className="text-gray-500">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="text-red-500">No orders found.</p>
      ) : (
        <DataTable
          columns={columns}
          data={orders}
          rowClassName={(row: Order) =>
            row?.paymentInfo?.status?.toLowerCase() === 'pending' ? 'bg-red-100' : ''
          }
        />
      )}

      {showModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Update Order Status</h3>

            {selectedOrder.tracking?.length > 0 && (
              <div className="mb-4 border rounded p-3 bg-gray-50 max-h-48 overflow-y-auto">
                <h4 className="font-semibold mb-2">Tracking History</h4>
                <ul className="text-sm space-y-2">
                  {selectedOrder.tracking.map((entry, idx) => (
                    <li key={idx} className="border-b pb-1">
                      <div><strong>Status:</strong> {entry.status}</div>
                      {entry.message && <div><strong>Message:</strong> {entry.message}</div>}
                      {entry.location && <div><strong>Location:</strong> {entry.location}</div>}
                      <div className="text-gray-500 text-xs">
                        {new Date(entry.timestamp).toLocaleString()}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-3">
              {(['status', 'message', 'location', 'trackingNumber', 'shippingCarrier'] as const).map((field) => (
                <input
                  key={field}
                  type="text"
                  className="w-full border p-2 rounded"
                  placeholder={field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  value={statusForm[field]}
                  onChange={(e) =>
                    setStatusForm((prev) => ({ ...prev, [field]: e.target.value }))
                  }
                />
              ))}
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedOrder(null);
                  setStatusForm({
                    status: '',
                    message: '',
                    location: '',
                    trackingNumber: '',
                    shippingCarrier: '',
                  });
                }}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusUpdate}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
