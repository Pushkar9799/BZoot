
import { Plus } from 'lucide-react';

const AddAddressButton = ({ onClick }) => (
  <button
    onClick={onClick}
    className="w-full mb-4 sm:mb-6 p-3 sm:p-4 border-2 border-dashed border-fashion-brown/30 rounded-2xl 
               hover:border-fashion-gold hover:bg-fashion-cream/60 
               flex items-center justify-center gap-2 
               text-fashion-brown hover:text-fashion-gold 
               font-medium tracking-wide transition-all duration-300 shadow-sm"
  >
    <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
    Add New Address
  </button>
);

export default AddAddressButton;
