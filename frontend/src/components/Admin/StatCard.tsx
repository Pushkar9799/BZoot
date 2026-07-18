import React from 'react';
import { TrendingUp } from 'lucide-react';
import { showSuccess, showError } from "@/utils/toastService";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: string | number;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, trend }) => (
  <div className="bg-zinc-100 p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs sm:text-sm font-medium text-gray-600">{title}</p>
        <p className="text-xl sm:text-2xl font-semibold text-gray-900">{value}</p>
        {trend && (
          <p className="text-xs sm:text-sm text-green-600 flex items-center mt-1">
            <TrendingUp className="w-4 h-4 mr-1" />
            {trend}
          </p>
        )}
      </div>
      <Icon className="w-6 sm:w-8 h-6 sm:h-8 text-blue-600" />
    </div>
  </div>
);

export default StatCard;
