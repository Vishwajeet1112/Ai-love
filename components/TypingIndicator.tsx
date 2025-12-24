
import React from 'react';
import { HeartIcon } from './Icons';

const TypingIndicator: React.FC = () => {
  return (
    <div className="flex items-center space-x-2 p-4">
      <div className="flex items-center justify-center bg-white rounded-full p-3 shadow-md border border-gray-100">
        <HeartIcon className="h-6 w-6 text-rose-400" />
      </div>
      <div className="flex items-center space-x-1.5">
        <span className="h-2 w-2 bg-rose-300 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
        <span className="h-2 w-2 bg-rose-300 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
        <span className="h-2 w-2 bg-rose-300 rounded-full animate-pulse"></span>
      </div>
    </div>
  );
};

export default TypingIndicator;
