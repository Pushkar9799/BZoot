import { showSuccess, showError } from "@/utils/toastService";
const DeliverySummary = ({ address, onProceed, hasSelected }) => {
  const handleProceed = () => {
    onProceed();
  };

  return (
    <div className="bg-fashion-cream/60 rounded-2xl shadow-xl p-4 sm:p-6 sticky top-4 sm:top-8 w-full border border-fashion-brown/20">
      <h3 className="text-base sm:text-lg font-semibold text-fashion-brown mb-4 tracking-wide">
        Delivery Summary
      </h3>

      {address && (
        <div className="mb-6">
          <div className="text-sm text-fashion-brown/70 mb-2">Delivering to:</div>
          <div className="p-3 bg-white/70 border border-fashion-brown/20 rounded-xl text-sm shadow-sm">
            <p className="font-medium text-fashion-brown">{address.fullName}</p>
            <p className="text-fashion-brown/80">{address.addressLine1}</p>
            <p className="text-fashion-brown/80">
              {address.city}, {address.state}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-3 mb-6 text-sm">
        <div className="flex justify-between flex-wrap gap-y-1">
          <span className="text-fashion-brown/80">Estimated Delivery:</span>
          <span className="font-medium text-fashion-brown">3–5 business days</span>
        </div>
        <div className="flex justify-between flex-wrap gap-y-1">
          <span className="text-fashion-brown/80">Delivery Charges:</span>
          <span className="font-medium text-fashion-gold">FREE</span>
        </div>
      </div>

      <button
        onClick={handleProceed}
        disabled={!hasSelected}
        className={`w-full py-3 px-4 rounded-xl font-medium tracking-wide transition-all duration-300 shadow-md ${
          hasSelected
            ? "bg-gradient-to-r from-fashion-brown to-fashion-gold text-white hover:opacity-90"
            : "bg-gray-200 text-gray-400 cursor-not-allowed"
        }`}
      >
        Proceed to Payment
      </button>

      <p className="text-xs text-fashion-brown/70 text-center mt-3 italic">
        You can change your address later if needed
      </p>
    </div>
  );
};

export default DeliverySummary;
