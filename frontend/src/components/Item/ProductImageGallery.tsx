import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { showSuccess, showError } from "@/utils/toastService";

interface ProductImageGalleryProps {
  product: any;
  currentImageIndex: number;
  setCurrentImageIndex: (index: number) => void;
  nextImage: () => void;
  prevImage: () => void;
}

const ProductImageGallery = ({
  product,
  currentImageIndex,
  setCurrentImageIndex,
  nextImage,
  prevImage,
}: ProductImageGalleryProps) => {
  const images = product.images || [];

  return (
    <div className="space-y-4 text-gray-800 bg-white p-6 rounded-2xl shadow-md border border-gray-200">
      {/* Main Image */}
      {images.length > 0 ? (
        <div className="relative rounded-xl overflow-hidden bg-gray-50 border border-gray-100 shadow-sm">
          <img
            src={images[currentImageIndex]?.url || "/placeholder.jpg"}
            alt={`Product image ${currentImageIndex + 1} of ${product.title}`}
            className="w-full h-96 lg:h-[500px] object-cover transition-transform duration-500 hover:scale-105"
          />

          {/* Navigation Buttons */}
          <button
            onClick={prevImage}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 text-gray-700 backdrop-blur-sm p-2 rounded-full shadow-sm hover:bg-gray-800 hover:text-white transition-all duration-300"
          >
            <ChevronLeft size={22} />
          </button>

          <button
            onClick={nextImage}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 text-gray-700 backdrop-blur-sm p-2 rounded-full shadow-sm hover:bg-gray-800 hover:text-white transition-all duration-300"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      ) : (
        <div className="h-96 flex items-center justify-center text-gray-500 border border-gray-200 rounded-xl bg-gray-50 shadow-inner">
          No images available
        </div>
      )}

      {/* Thumbnails */}
      <div className="flex space-x-3 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 p-1">
        {images.map((image, index) => (
          <button
            key={image._id || index}
            onClick={() => setCurrentImageIndex(index)}
            className={`flex-1 h-20 rounded-lg overflow-hidden border-2 transition-all duration-300 ${
              currentImageIndex === index
                ? "border-gray-800 shadow-md scale-105"
                : "border-gray-200 hover:border-gray-500 hover:shadow-sm"
            }`}
          >
            <img
              src={image.url}
              alt={`Thumbnail ${index + 1}`}
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProductImageGallery;
