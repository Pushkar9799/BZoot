import React from "react";

const Background = () => {
  return (
    <div className="absolute inset-0 overflow-hidden -z-10">
      {/* Top Right Golden Glow */}
      <div className="absolute -top-40 -right-40 w-64 h-64 sm:w-96 sm:h-96 
        bg-gradient-to-br from-fashion-gold/40 to-fashion-cream/30 
        rounded-full blur-3xl opacity-40 animate-pulse"></div>

      {/* Bottom Left Brown Glow */}
      <div className="absolute -bottom-40 -left-40 w-64 h-64 sm:w-96 sm:h-96 
        bg-gradient-to-tr from-fashion-brown/30 to-fashion-cream/20 
        rounded-full blur-3xl opacity-40 animate-pulse delay-1000"></div>
    </div>
  );
};

export default Background;
