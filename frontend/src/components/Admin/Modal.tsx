import React, { ReactNode } from 'react';
import { showSuccess, showError } from "@/utils/toastService";

interface ModalProps {
  show: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

const Modal: React.FC<ModalProps> = ({ show, onClose, title, children }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-4 sm:p-6 w-[90vw] sm:max-w-md mx-4 shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl sm:text-3xl leading-none transition"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>
        <div className="text-gray-800">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
