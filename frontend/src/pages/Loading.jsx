import React from 'react';

const LoadingPage = () => {
  return (
    // Full screen container, centered content
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-200">
      
      {/* daisyUI Loading Spinner 
        - loading: base class
        - loading-spinner: the specific shape (rotating circle)
        - text-emerald-500: sets the color to emerald
        - loading-lg: sets the size (can also use w-16 h-16)
      */}
      <span className="loading loading-spinner text-emerald-500 w-20 h-20"></span>
      
      {/* Text under the spinner */}
      <h2 className="mt-4 text-xl font-semibold text-slate-600">
        Loading...
      </h2>
      
    </div>
  );
};

export default LoadingPage;