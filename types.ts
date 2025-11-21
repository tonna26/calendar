export enum EventType {
  MEETING = 'ประชุม',
  TRAINING = 'อบรม',
  IMPORTANT_DAY = 'กิจกรรมวันสำคัญ',
  ASSESSMENT = 'การประเมิน',
  PROJECT = 'กิจกรรมโครงการ',
  DEADLINE = 'กำหนดการส่งงาน',
  OTHER = 'อื่นๆ'
}

export interface SchoolEvent {
  id: string;
  title: string;
  type: EventType;
  start: string; // ISO string YYYY-MM-DDTHH:mm
  end: string;   // ISO string YYYY-MM-DDTHH:mm
  location: string;
  responsiblePerson: string;
  description?: string;
}

export type TabView = 'calendar' | 'list' | 'dashboard';

export const COLORS = {
  PRIMARY: '#7F00FF',
  SECONDARY: '#6B7280',
  SUCCESS: '#10B981',
  DANGER: '#EF4444',
  WARNING: '#F59E0B'
};

// Specific colors for event types to satisfy the Red, Green, Blue, Orange request
export const EVENT_TYPE_COLORS: Record<EventType, string> = {
  [EventType.MEETING]: '#007bff',      // Blue (น้ำเงิน)
  [EventType.TRAINING]: '#28a745',     // Green (เขียว)
  [EventType.IMPORTANT_DAY]: '#dc3545',// Red (แดง)
  [EventType.ASSESSMENT]: '#fd7e14',   // Orange (ส้ม)
  [EventType.PROJECT]: '#6f42c1',      // Purple
  [EventType.DEADLINE]: '#d63384',     // Pink/Deep Red
  [EventType.OTHER]: '#6c757d'         // Gray
};

// Chart Colors - Expanded palette
export const CHART_COLORS = [
  '#007bff', // Blue
  '#28a745', // Green
  '#dc3545', // Red
  '#fd7e14', // Orange
  '#6f42c1', // Purple
  '#17a2b8', // Cyan
  '#ffc107', // Yellow
  '#e83e8c', // Pink
  '#20c997'  // Teal
];