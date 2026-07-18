import React, { useEffect, useState } from 'react';
//import { showError } from '../../utils/toastService';
import { showSuccess, showError } from "@/utils/toastService";

interface AuditLog {
  _id: string;
  action: string;
  actor: string;
  createdAt: string;
}

const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const fetchLogs = async () => {
    try {
      const res = await fetch('https://api.bzoot.com/api/admin/audit-logs', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      });

      const data = await res.json();

      if (data.success && Array.isArray(data.data)) {
        setLogs(
          data.data.sort(
            (a: AuditLog, b: AuditLog) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        );
      } else {
        setError('Invalid data received');
      }
    } catch (err) {
      showError('Failed to fetch logs');
      setError('Something went wrong while fetching logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-4xl mx-auto">
      <h2 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6">
        Audit Logs
      </h2>

      <div className="bg-white rounded-xl shadow p-4 sm:p-5 max-h-[400px] sm:max-h-[600px] overflow-y-auto">
        {loading ? (
          <p className="text-gray-500">Loading logs...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : logs.length === 0 ? (
          <p className="text-gray-400">No audit logs found.</p>
        ) : (
          <ul className="space-y-3 text-sm sm:text-base">
            {logs.map((log) => (
              <li key={log._id} className="border-b pb-2 last:border-none">
                <span className="text-gray-500 block sm:inline">
                  {new Date(log.createdAt).toLocaleString()} —{' '}
                </span>
                <span className="font-medium block sm:inline">{log.action}</span>{' '}
                by{' '}
                <span className="text-blue-600 font-semibold block sm:inline">
                  {log.actor}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AuditLogsPage;
