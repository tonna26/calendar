import React from 'react';
import { CalendarDays } from 'lucide-react';
import { COLORS } from '../types';

export const Header: React.FC = () => {
  return (
    <header className="w-full py-8 text-center bg-transparent relative">
      <div className="flex items-center justify-center gap-3 mb-2">
        <div className="bg-white p-2 rounded-xl shadow-md">
          <CalendarDays size={32} color={COLORS.PRIMARY} />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 tracking-tight">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-gray-800 to-gray-600">
            ระบบปฏิทินงานโรงเรียน
          </span>
        </h1>
      </div>
      <div className="h-1 w-24 bg-gradient-to-r from-transparent via-[#7F00FF] to-transparent mx-auto opacity-50 rounded-full"></div>
    </header>
  );
};