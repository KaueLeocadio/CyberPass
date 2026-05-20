import React from 'react';

const GridBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 -z-10 bg-bg-dark overflow-hidden pointer-events-none">
      {/* Subtle Grid */}
      <div 
        className="absolute inset-0 opacity-[0.03]" 
        style={{ 
          backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} 
      />
      
      {/* Subtle Radial Gradient */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(circle at 50% 50%, #3b82f6 0%, transparent 70%)`,
          filter: 'blur(100px)'
        }}
      />
    </div>
  );
};

export default GridBackground;
