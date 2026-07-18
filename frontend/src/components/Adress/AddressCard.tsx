import {
  Check,
  Edit2,
  Trash2,
  Home,
  Building,
  Phone,
  MapPin,
  User,
} from "lucide-react";

const AddressCard = ({
  address,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  onSetDefault,
}) => {
  return (
    <div
      onClick={onSelect}
      className={`rounded-xl border-2 p-4 sm:p-6 cursor-pointer transition-all duration-200 shadow-sm
        ${
          isSelected
            ? "border-blue-400 bg-blue-50"
            : "border-gray-100 hover:border-blue-300 hover:bg-blue-50/30"
        }`}
    >
      {/* Top Row: Radio + Label + Actions */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          {/* Custom radio */}
          <div
            className={`w-4 sm:w-5 h-4 sm:h-5 rounded-full border-2 flex items-center justify-center transition
              ${
                isSelected
                  ? "border-blue-500 bg-blue-500"
                  : "border-gray-300 bg-white"
              }`}
          >
            {isSelected && <Check className="w-3 h-3 text-white" />}
          </div>

          {/* Label */}
          <div className="flex items-center gap-2">
            {address.label === "Home" ? (
              <Home className="w-4 h-4 text-gray-500" />
            ) : (
              <Building className="w-4 h-4 text-gray-500" />
            )}
            <span className="text-sm sm:text-base font-medium text-gray-800">
              {address.label}
            </span>
            {address.isDefault && (
              <span className="px-2 py-0.5 text-[10px] sm:text-xs bg-green-100 text-green-700 rounded-full">
                Default
              </span>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-100 rounded-lg transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Address Info */}
      <div className="text-gray-700 space-y-1 text-sm sm:text-base">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-gray-500" />
          <span className="font-medium">{address.fullName}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="w-4 h-4 text-gray-500" />
          <span>{address.phone}</span>
        </div>
        <div className="flex items-start gap-2">
          <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
          <div>
            <p>{address.addressLine1}</p>
            {address.addressLine2 && <p>{address.addressLine2}</p>}
            <p>
              {address.city}, {address.state} - {address.pincode}
            </p>
          </div>
        </div>
      </div>

      {/* Set as Default */}
      {!address.isDefault && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSetDefault();
          }}
          className="mt-4 text-sm text-blue-600 hover:text-blue-800 font-medium hover:underline transition"
        >
          Set as Default
        </button>
      )}
    </div>
  );
};

export default AddressCard;
