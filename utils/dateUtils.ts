export const formatThaiDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatThaiDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatEventRange = (startString: string, endString: string): string => {
  if (!startString || !endString) return "";
  
  const start = new Date(startString);
  const end = new Date(endString);

  // If same day
  if (start.toDateString() === end.toDateString()) {
    return `${formatThaiDateTime(startString)} - ${end.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.`;
  }
  
  // If different days
  return `${formatThaiDateTime(startString)} - ${formatThaiDateTime(endString)}`;
};

export const getThaiYear = (date: Date): number => {
  return date.getFullYear() + 543;
};

export const getMonthName = (monthIndex: number): string => {
  const months = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];
  return months[monthIndex];
};