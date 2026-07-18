import React from "react";
import { Edit, Trash2, Eye } from "lucide-react";
import { showSuccess, showError } from "@/utils/toastService";

type Column<T> = {
  key: keyof T | string;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
};

type DataTableProps<T> = {
  columns: Column<T>[];
  data?: T[];
  onEdit?: (row: T) => void;
  onDelete?: (id: string | number) => void;
  onView?: (row: T) => void;
};

const DataTable = <
  T extends {
    _id?: string;
    id?: string | number;
    name?: string;
    firstName?: string;
    lastName?: string;
  }
>({
  columns,
  data = [],
  onEdit,
  onDelete,
  onView,
}: DataTableProps<T>) => {
  const safeData = Array.isArray(data) ? data : [];

  return (
    <div className="w-full max-w-[95vw] sm:max-w-[85vw] lg:max-w-[75vw] mx-auto bg-white rounded-xl shadow-md border border-gray-200 overflow-x-auto">
      <div className="min-w-[600px]">
        <table className="w-full table-auto text-sm sm:text-base">
          <thead className="bg-gray-100">
            <tr>
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  className="px-3 sm:px-4 lg:px-6 py-3 text-left text-xs sm:text-sm font-semibold text-gray-600 uppercase tracking-wider"
                >
                  {col.label}
                </th>
              ))}
              <th className="px-3 sm:px-4 lg:px-6 py-3 text-right text-xs sm:text-sm font-semibold text-gray-600 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {safeData.length > 0 ? (
              safeData.map((item) => (
                <tr
                  key={item._id || item.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  {columns.map((col) => (
                    <td
                      key={String(col.key)}
                      className="px-3 sm:px-4 lg:px-6 py-3 whitespace-nowrap text-xs sm:text-sm text-gray-800"
                    >
                      {col.render
                        ? col.render((item as any)[col.key], item)
                        : col.key === "name"
                        ? item.name ||
                          `${item.firstName || ""} ${item.lastName || ""}`.trim() ||
                          "user"
                        : (item as any)[col.key]}
                    </td>
                  ))}
                  <td className="px-3 sm:px-4 lg:px-6 py-3 whitespace-nowrap text-right text-xs sm:text-sm font-medium">
                    <div className="flex items-center justify-end space-x-1 sm:space-x-2">
                      {onView && (
                        <button
                          onClick={() => onView(item)}
                          className="p-2 rounded-lg hover:bg-blue-50 transition"
                        >
                          <Eye className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                        </button>
                      )}
                      {onEdit && (
                        <button
                          onClick={() => onEdit(item)}
                          className="p-2 rounded-lg hover:bg-indigo-50 transition"
                        >
                          <Edit className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          onClick={() => onDelete(item._id || item.id!)}
                          className="p-2 rounded-lg hover:bg-red-50 transition"
                        >
                          <Trash2 className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="px-3 sm:px-4 lg:px-6 py-6 text-center text-sm text-gray-500"
                >
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
