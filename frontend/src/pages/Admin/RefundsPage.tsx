import React, { useEffect, useState } from 'react';
import DataTable from '../../components/Admin/DataTable';
//import { showError, showSuccess } from "../../utils/toastService";
import { showSuccess, showError } from "@/utils/toastService";

const RefundsPage = () => {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch all refund requests
  const fetchRefunds = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://api.bzoot.com/api/admin/refunds', {
        method: 'GET',
        credentials: 'include',
      });
      const data = await res.json();
      setRefunds(data);
    } catch (err) {
      console.error(err);
      showError('Failed to fetch refunds');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRefunds();
  }, []);

  // Handle refund status update
  const handleUpdateStatus = async (refundId, status) => {
    try {
      const res = await fetch(`https://api.bzoot.com/api/admin/refunds/${refundId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        showSuccess(`Refund ${status.toLowerCase()} successfully`);
        fetchRefunds();
      } else {
        showError(data.message || 'Failed to update refund status');
      }
    } catch (err) {
      console.error(err);
      showError('Something went wrong while updating refund status');
    }
  };

  // Table columns with action buttons
  const columns = [
    { key: 'orderId', label: 'Order ID' },
    { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Status' },
    {
      key: 'createdAt',
      label: 'Requested',
      render: (val) => new Date(val).toLocaleDateString(),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (refund) => (
        <div className="flex gap-2">
          <button
            className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
            onClick={() => handleUpdateStatus(refund._id, 'Approved')}
          >
            Approve
          </button>
          <button
            className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
            onClick={() => handleUpdateStatus(refund._id, 'Rejected')}
          >
            Reject
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 sm:p-6">
      <h2 className="text-xl sm:text-2xl font-semibold mb-4">Refund Requests</h2>
      {loading ? (
        <div className="text-gray-500">Loading refunds...</div>
      ) : (
        <DataTable columns={columns} data={refunds} />
      )}
    </div>
  );
};

export default RefundsPage;
