import React, { useEffect, useState } from 'react';
import DataTable from '../../components/Admin/DataTable';
//import { showSuccess, showError } from "../../utils/toastService";
import { showSuccess, showError } from "@/utils/toastService";

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    role: 'user',
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://api.bzoot.com/api/admin/users', {
        credentials: 'include',
      });
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      showError(`Fetch users failed: ${err.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || 'user',
      phone: user.phone || '',
      role: user.role || 'user',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!selectedUser) return;
    setSaving(true);
    try {
      const res = await fetch(`https://api.bzoot.com/api/admin/users/${selectedUser._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
        credentials: 'include',
      });

      const result = await res.json();
      if (res.ok) {
        setUsers(prev =>
          prev.map(u => (u._id === selectedUser._id ? result.data : u))
        );
        closeModal();
        showSuccess('User updated successfully');
      } else {
        showError(result.message || 'Update failed');
      }
    } catch (err) {
      showError(`Save failed: ${err.message || err}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      const res = await fetch(`https://api.bzoot.com/api/admin/users/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (res.ok) {
        setUsers(prev => prev.filter(u => u._id !== id));
        showSuccess('User deleted successfully');
      } else {
        const errorData = await res.json();
        showError(errorData.message || 'Delete failed');
      }
    } catch (err) {
      showError(`Delete error: ${err.message || err}`);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedUser(null);
    setFormData({ name: '', phone: '', role: 'user' });
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'role',
      label: 'Role',
      render: (role) => (
        <span className={`px-2 py-1 rounded text-white ${role === 'admin' ? 'bg-red-500' : 'bg-green-500'}`}>
          {role}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Joined',
      render: (val) => new Date(val).toLocaleDateString(),
    },
  ];

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">All Users</h2>

      {loading ? (
        <p className="text-gray-500">Loading users...</p>
      ) : users.length === 0 ? (
        <p className="text-gray-500">No users found.</p>
      ) : (
        <DataTable columns={columns} data={users} onEdit={handleEdit} onDelete={handleDelete} />
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-xl">
            <h2 className="text-lg font-semibold mb-4">Edit User</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSave();
              }}
              className="space-y-4"
            >
              <input
                name="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Name"
                className="w-full border p-2 rounded"
                required
              />
              <input
                name="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Phone"
                className="w-full border p-2 rounded"
                required
              />
              <select
                name="role"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full border p-2 rounded"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="bg-gray-300 px-4 py-2 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;
