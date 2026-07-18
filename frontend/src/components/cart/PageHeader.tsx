import React from "react";

const PageHeader = () => {
  return (
    <div className="text-center mb-6 sm:mb-8 px-4 sm:px-0 animate-fadeIn">
      <h1 className="text-2xl sm:text-4xl font-bold bg-gradient-to-r from-fashion-gold via-fashion-brown to-fashion-gold bg-clip-text text-transparent mb-2">
        Your Luxury Cart
      </h1>
      <p className="text-sm sm:text-base text-fashion-brown/80 font-medium">
        Curated premium items for the discerning you
      </p>
    </div>
  );
};

export default PageHeader;
