import React, { useEffect, useState } from 'react';
import StatCard from '../../components/Admin/StatCard';
import { Users, ShoppingBag, Package, DollarSign } from 'lucide-react';
//import { showError } from "../../utils/toastService";
import { showSuccess, showError } from "@/utils/toastService";

interface Stats {
  totalUsers: number;
  totalOrders: number;
  totalProducts: number;
  totalRevenue: number;
}

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('https://api.bzoot.com/api/admin/dashboard', {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        });

        const data = await res.json();
        const overview = data?.data?.overview;

        if (overview) {
          setStats({
            totalUsers: overview.totalUsers || 0,
            totalOrders: overview.totalOrders || 0,
            totalProducts: overview.totalProducts || 0,
            totalRevenue: overview.totalRevenue || 0,
          });
        } else {
          showError('Dashboard stats not found in response:', data);
        }
      } catch (err) {
        showError('Failed to load dashboard stats', err);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="p-4 min-h-screen bg-gray-50">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900">
        Dashboard
      </h1>
      <div className="grid gap-6 
                      grid-cols-1 
                      sm:grid-cols-2 
                      md:grid-cols-2 
                      lg:grid-cols-4 
                      xl:grid-cols-4">
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon={Users}
          trend="↑ 12%"
        />
        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          icon={ShoppingBag}
          trend="↑ 9%"
        />
        <StatCard
          title="Total Products"
          value={stats.totalProducts}
          icon={Package}
          trend="↑ 3%"
        />
        <StatCard
          title="Revenue"
          value={`₹${Number(stats.totalRevenue || 0).toLocaleString('en-IN')}`}
          icon={DollarSign}
          trend="↑ 16%"
        />
      </div>
    </div>
  );
};

export default DashboardPage;
