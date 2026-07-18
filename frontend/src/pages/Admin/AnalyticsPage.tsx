import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { showSuccess, showError } from "@/utils/toastService";
//import { showError } from '../../utils/toastService';

interface SalesData {
  month: string;
  sales: number;
}

interface OrderStatusData {
  status: string;
  count: number;
}

interface CategoryData {
  category: string;
  sales: number;
}

const COLORS = ['#4f46e5', '#22c55e', '#f97316', '#ef4444', '#10b981', '#6366f1'];

const AnalyticsPage: React.FC = () => {
  const [salesData, setSalesData] = useState<SalesData[]>([]);
  const [orderStatusData, setOrderStatusData] = useState<OrderStatusData[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);
  const [period, setPeriod] = useState<string>('30d');

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('https://api.bzoot.com/api/admin/analytics', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      });
      const json = await res.json();

      const data = json?.data || {};
      setSalesData(data.salesData || []);
      setOrderStatusData(data.orderStatusData || []);
      setCategoryData(data.categoryData || []);
      setPeriod(data.period || '30d');
    } catch (err) {
      showError('Failed to fetch analytics');
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return (
    <div className="space-y-10 p-6 max-w-screen-xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-center sm:text-left">
        Analytics Overview (Last {period})
      </h2>

      {/* Monthly Sales Bar Chart */}
      <section>
        <h3 className="text-xl font-semibold mb-2">Monthly Sales</h3>
        <div className="w-full h-64 sm:h-80 bg-white rounded-xl shadow">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={salesData}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="sales" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Order Status Bar Chart */}
      {orderStatusData.length > 0 && (
        <section>
          <h3 className="text-xl font-semibold mb-2">Order Status Summary</h3>
          <div className="w-full h-64 sm:h-80 bg-white rounded-xl shadow">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orderStatusData}>
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Category Sales Pie Chart */}
      {categoryData.length > 0 && (
        <section>
          <h3 className="text-xl font-semibold mb-2">Sales by Category</h3>
          <div className="w-full h-72 sm:h-96 bg-white rounded-xl shadow flex justify-center items-center px-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="sales"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius="80%"
                  label
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend layout="horizontal" verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </div>
  );
};

export default AnalyticsPage;
