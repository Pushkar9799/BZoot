import React from "react";
import { Pencil, Trash2, Star } from "lucide-react";
import { showSuccess, showError } from "@/utils/toastService";

const AddressList = ({
  addresses,
  selectedAddress,
  setSelectedAddress,
  onEdit,
  onDelete,
  onSetDefault,
}) => {
  if (!Array.isArray(addresses) || addresses.length === 0) {
    return (
      <div className="text-gray-500 mt-6 text-center text-sm sm:text-base">
        No saved addresses.
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      {addresses.map((address) => {
        const id = String(address._id);
        const isSelected = String(selectedAddress) === id;

        return (
          <div
            key={id}
            onClick={() => setSelectedAddress(id)}
            className={`p-4 rounded-xl border-2 transition-all cursor-pointer shadow-sm flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3
              ${
                isSelected
                  ? "border-blue-400 bg-blue-50"
                  : "border-gray-100 hover:border-blue-300 hover:bg-blue-50/30"
              }`}
          >
            {/* Left section: Radio and address info */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 w-full">
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="selectedAddress"
                  checked={isSelected}
                  onChange={() => setSelectedAddress(id)}
                  className="text-blue-500 focus:ring-blue-400"
                />
                <span className="font-medium text-gray-700 text-sm sm:text-base">
                  {address.label || "Address"}
                </span>
                {address.isDefault && (
                  <span className="text-xs px-2 py-0.5 bg-green-100 text-green-600 rounded-full">
                    Default
                  </span>
                )}
              </div>

              <div className="text-sm text-gray-600 leading-5 mt-2 sm:mt-0 sm:ml-6">
                <div>{address.fullName || "N/A"}</div>
                <div>{address.phone || "N/A"}</div>
                <div>
                  {address.addressLine1 || ""}
                  {address.addressLine2 ? `, ${address.addressLine2}` : ""}
                </div>
                <div>
                  {address.city || ""}, {address.state || ""} -{" "}
                  {address.pincode || ""}
                </div>
              </div>
            </div>

            {/* Right section: Actions */}
            <div className="flex items-center justify-end gap-2 sm:flex-col sm:items-end sm:justify-between sm:h-full">
              <div className="flex gap-2 mt-2 sm:mt-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(address._id);
                  }}
                  className="p-2 rounded-lg hover:bg-blue-100 text-blue-500 hover:text-blue-700 transition"
                >
                  <Pencil size={18} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(address._id);
                  }}
                  className="p-2 rounded-lg hover:bg-red-100 text-red-500 hover:text-red-700 transition"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {!address.isDefault && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSetDefault(id);
                  }}
                  className="text-xs sm:text-sm text-green-600 hover:text-green-700 flex items-center gap-1 mt-2 hover:underline transition"
                >
                  <Star size={14} />
                  Set as Default
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AddressList;
