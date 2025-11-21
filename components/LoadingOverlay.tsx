import React from 'react';
import { COLORS } from '../types';

interface LoadingOverlayProps {
  isLoading: boolean;
  message?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ isLoading, message = "กำลังบันทึกข้อมูล..." }) => {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center flex-col">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4" style={{ borderColor: COLORS.PRIMARY }}></div>
      <h2 className="text-white mt-4 text-xl font-semibold tracking-wider">{message}</h2>
    </div>
  );
};
