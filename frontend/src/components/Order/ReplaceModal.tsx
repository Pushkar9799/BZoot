import React from 'react';
import { X, Mail } from 'lucide-react';
import { showSuccess, showError } from "@/utils/toastService";

const ReplaceModal = ({ onClose, orderNumber, phone }) => {
  const companyEmail = 'sales@bzoot.com';
  const subject = 'Replacement Request';

  const body = `Hello Team,%0D%0A%0D%0AI would like to request a replacement for my order.%0D%0A%0D%0AOrder Number: ${orderNumber}%0D%0APhone Number: ${phone}%0D%0A%0D%0AProblem Description:%0D%0A[Please describe the issue here]%0D%0A%0D%0ARegards,%0D%0A[Your Name]`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4 py-6 overflow-y-auto">
      <div className="bg-white/40 backdrop-blur-md w-full max-w-md p-6 rounded-2xl shadow-2xl relative border border-fashion-gold/40">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-fashion-brown hover:text-fashion-gold transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Heading */}
        <h2 className="text-2xl font-bold text-fashion-brown mb-4 text-center">
          Need a Replacement?
        </h2>

        <p className="text-sm text-gray-700 mb-5 text-center">
          Please send us an email to request a product replacement:
        </p>

        {/* Email Button */}
        <a
          href={`mailto:${companyEmail}?subject=${encodeURIComponent(subject)}&body=${body}`}
          className="flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-fashion-brown text-white hover:bg-fashion-gold transition font-medium shadow-md"
        >
          <Mail className="w-5 h-5" />
          {companyEmail}
        </a>

        {/* Instructions */}
        <div className="mt-6 bg-fashion-cream/60 border border-fashion-gold/30 p-4 rounded-xl text-sm text-gray-800 shadow-inner">
          <p className="font-semibold text-fashion-brown mb-2">📌 Instructions:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              Attach a clear <strong>video of you opening the package</strong> (unboxing).
            </li>
            <li>
              Make sure the <strong>delivery time and date</strong> are visible or mentioned in your email.
            </li>
            <li>
              Clearly describe the issue (e.g., wrong item, damage, missing part).
            </li>
            <li>
              Include your <strong>Order Number</strong> and <strong>contact number</strong>.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ReplaceModal;
