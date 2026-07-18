import React, { useState, useEffect } from 'react';

const LuxuryBrandLoader: React.FC = () => {
  const [loadingText, setLoadingText] = useState<string>('');
  const [showLoader, setShowLoader] = useState<boolean>(true);

  const brandName: string = "BZOOT";
  const tagline: string = "Luxury Bags Collection";

  // Replace this with your actual logo URL
  const logoUrl: string = "https://res.cloudinary.com/dlk5kntmy/image/upload/v1753950531/B-Zoot_jjok0y.png";

  useEffect(() => {
    // Typewriter effect for brand name
    let i = 0;
    const typeWriter = setInterval(() => {
      if (i < brandName.length) {
        setLoadingText(brandName.slice(0, i + 1));
        i++;
      } else {
        clearInterval(typeWriter);
        // Optional: Hide loader after animation completes
        // setTimeout(() => setShowLoader(false), 2000);
      }
    }, 200);

    return () => clearInterval(typeWriter);
  }, [brandName]);

  if (!showLoader) return null;

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-white via-gray-50 to-gray-100 flex items-center justify-center z-50 overflow-hidden">
      {/* Background geometric patterns */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 border border-gray-300 rotate-45 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-24 h-24 border border-gray-300 rotate-12 animate-pulse delay-500"></div>
        <div className="absolute top-1/2 right-1/3 w-16 h-16 border border-gray-300 rotate-45 animate-pulse delay-1000"></div>
      </div>

      <div className="text-center relative z-10">
        {/* Main logo container with multiple animation layers */}
        <div className="relative mb-12">
          {/* Outer rotating ring */}
          <div className="absolute inset-0 w-32 h-32 mx-auto border-2 border-transparent bg-gradient-to-r from-gray-400 via-transparent to-gray-400 rounded-full animate-spin"></div>

          {/* Middle pulsing ring */}
          <div className="absolute inset-2 w-28 h-28 mx-auto border border-gray-400 rounded-full animate-ping"></div>

          {/* Inner logo container */}
          <div className="relative w-32 h-32 mx-auto bg-gradient-to-br from-gray-900 to-black rounded-full flex items-center justify-center shadow-2xl transform animate-bounce">
            <div className="w-20 h-20 rounded-full flex items-center justify-center transform transition-transform duration-1000 hover:scale-110 overflow-hidden">
              <img src={logoUrl} alt="Brand Logo" className="w-full h-full object-contain" />
            </div>
          </div>

          {/* Orbiting dots */}
          <div className="absolute inset-0 w-32 h-32 mx-auto animate-spin" style={{ animationDuration: '3s' }}>
            <div className="absolute top-0 left-1/2 w-3 h-3 bg-black rounded-full transform -translate-x-1/2 animate-pulse"></div>
            <div className="absolute bottom-0 left-1/2 w-3 h-3 bg-black rounded-full transform -translate-x-1/2 animate-pulse delay-500"></div>
            <div className="absolute left-0 top-1/2 w-3 h-3 bg-black rounded-full transform -translate-y-1/2 animate-pulse delay-1000"></div>
            <div className="absolute right-0 top-1/2 w-3 h-3 bg-black rounded-full transform -translate-y-1/2 animate-pulse delay-150"></div>
          </div>
        </div>

        {/* Brand name with typewriter effect */}
        <div className="mb-8">
          <h1 className="text-5xl font-light text-black tracking-[0.5em] mb-2 transform transition-all duration-1000">
            {loadingText}
            <span className="animate-pulse">|</span>
          </h1>
          <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-black to-transparent mx-auto animate-pulse"></div>
        </div>

        {/* Tagline */}
        <div className="mb-8 opacity-80">
          <p className="text-sm text-gray-700 tracking-[0.3em] font-light animate-fade-in">{tagline}</p>
        </div>

        {/* Premium loading bar */}
        <div className="w-64 h-1 bg-gray-300 rounded-full mx-auto overflow-hidden">
          <div className="h-full bg-gradient-to-r from-black via-gray-600 to-black rounded-full animate-pulse transform origin-left"></div>
        </div>

        {/* Elegant loading dots */}
        <div className="flex justify-center space-x-2 mt-8">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 bg-black rounded-full animate-bounce"
              style={{
                animationDelay: `${i * 200}ms`,
                animationDuration: '1.4s'
              }}
            ></div>
          ))}
        </div>

        {/* Loading text */}
        <div className="mt-6">
          <p className="text-xs text-gray-600 tracking-widest animate-pulse">LOADING EXPERIENCE</p>
        </div>
      </div>

      {/* Corner decorative elements */}
      <div className="absolute top-8 left-8 w-8 h-8 border-l-2 border-t-2 border-gray-400 animate-pulse"></div>
      <div className="absolute top-8 right-8 w-8 h-8 border-r-2 border-t-2 border-gray-400 animate-pulse delay-500"></div>
      <div className="absolute bottom-8 left-8 w-8 h-8 border-l-2 border-b-2 border-gray-400 animate-pulse delay-1000"></div>
      <div className="absolute bottom-8 right-8 w-8 h-8 border-r-2 border-b-2 border-gray-400 animate-pulse delay-150"></div>
    </div>
  );
};

export default LuxuryBrandLoader;
