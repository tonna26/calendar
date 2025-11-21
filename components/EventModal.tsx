import React, { useState, useEffect } from 'react';
import { SchoolEvent, EventType, COLORS } from '../types';
import { X, Calendar, MapPin, User, FileText, Type, Clock, ArrowRight } from 'lucide-react';
import Swal from 'sweetalert2';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: SchoolEvent) => Promise<void>;
  initialData?: SchoolEvent | null;
}

export const EventModal: React.FC<EventModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<EventType>(EventType.MEETING);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [location, setLocation] = useState('');
  const [responsiblePerson, setResponsiblePerson] = useState('');
  const [description, setDescription] = useState('');
  
  // Validation State
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setTitle(initialData.title);
        setType(initialData.type);
        setStart(initialData.start);
        setEnd(initialData.end || initialData.start); // Handle legacy data
        setLocation(initialData.location);
        setResponsiblePerson(initialData.responsiblePerson);
        setDescription(initialData.description || '');
      } else {
        setTitle('');
        setType(EventType.MEETING);
        const now = new Date();
        const nowStr = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
        const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000 - (now.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
        
        setStart(nowStr);
        setEnd(oneHourLater);
        setLocation('');
        setResponsiblePerson('');
        setDescription('');
      }
      setErrors({});
    }
  }, [isOpen, initialData]);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!title.trim()) newErrors.title = "กรุณาระบุชื่อเรื่อง";
    if (!start) newErrors.start = "กรุณาระบุเวลาเริ่ม";
    if (!end) newErrors.end = "กรุณาระบุเวลาสิ้นสุด";
    if (start && end && new Date(start) > new Date(end)) {
      newErrors.end = "เวลาสิ้นสุดต้องอยู่หลังเวลาเริ่ม";
    }
    if (!location.trim()) newErrors.location = "กรุณาระบุสถานที่";
    if (!responsiblePerson.trim()) newErrors.responsiblePerson = "กรุณาระบุผู้รับผิดชอบ";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const eventData: SchoolEvent = {
      id: initialData ? initialData.id : crypto.randomUUID(),
      title,
      type,
      start,
      end,
      location,
      responsiblePerson,
      description
    };

    await onSave(eventData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-[fadeIn_0.3s_ease-out] transform scale-100">
        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            {initialData ? <EditIcon /> : <PlusIcon />}
            {initialData ? 'แก้ไขกิจกรรม' : 'เพิ่มกิจกรรมใหม่'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded-full hover:bg-red-50">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Title */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-1">
               <Type size={14} /> เรื่อง <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7F00FF]/20 transition-all ${errors.title ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`}
              placeholder="ระบุชื่อกิจกรรม..."
            />
            {errors.title && <p className="text-red-500 text-xs ml-1">{errors.title}</p>}
          </div>

          {/* Type */}
          <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">ประเภทกิจกรรม</label>
              <select
              value={type}
              onChange={(e) => setType(e.target.value as EventType)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7F00FF]/20 hover:border-gray-300 bg-white"
              >
              {Object.values(EventType).map((t) => (
                  <option key={t} value={t}>{t}</option>
              ))}
              </select>
          </div>
            
          {/* Date Range */}
          <div className="p-4 bg-gray-50 rounded-xl space-y-3 border border-gray-100">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-1 mb-2">
                  <Clock size={14} /> วันและเวลา <span className="text-red-500">*</span>
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                    <label className="text-xs text-gray-500">เริ่ม</label>
                    <input
                    type="datetime-local"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7F00FF]/20 ${errors.start ? 'border-red-300 bg-white' : 'border-gray-200'}`}
                    />
                    {errors.start && <p className="text-red-500 text-xs">{errors.start}</p>}
                </div>

                <div className="space-y-1 relative">
                    <label className="text-xs text-gray-500">สิ้นสุด</label>
                    <input
                    type="datetime-local"
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7F00FF]/20 ${errors.end ? 'border-red-300 bg-white' : 'border-gray-200'}`}
                    />
                    {errors.end && <p className="text-red-500 text-xs">{errors.end}</p>}
                </div>
              </div>
          </div>

          {/* Location */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                <MapPin size={14} /> สถานที่ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7F00FF]/20 transition-all ${errors.location ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`}
              placeholder="ระบุห้องประชุม, อาคาร..."
            />
            {errors.location && <p className="text-red-500 text-xs ml-1">{errors.location}</p>}
          </div>

           {/* Responsible Person */}
           <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                <User size={14} /> ผู้รับผิดชอบ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={responsiblePerson}
              onChange={(e) => setResponsiblePerson(e.target.value)}
              className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7F00FF]/20 transition-all ${errors.responsiblePerson ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`}
              placeholder="ชื่อ-นามสกุล, ฝ่ายงาน..."
            />
            {errors.responsiblePerson && <p className="text-red-500 text-xs ml-1">{errors.responsiblePerson}</p>}
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                <FileText size={14} /> รายละเอียดเพิ่มเติม
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7F00FF]/20 hover:border-gray-300"
              placeholder="หมายเหตุ หรือข้อมูลอื่นๆ..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-50">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white rounded-xl hover:shadow-lg hover:-translate-y-0.5 transition-all shadow-md"
              style={{ backgroundColor: COLORS.PRIMARY }}
            >
              {initialData ? 'บันทึกการแก้ไข' : 'บันทึกกิจกรรม'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Helper icons
const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
)
const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
)