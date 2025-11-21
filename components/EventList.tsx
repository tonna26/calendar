import React, { useState } from 'react';
import { SchoolEvent, COLORS, EVENT_TYPE_COLORS } from '../types';
import { Edit, Trash2, Eye, Plus, Search, Filter, User } from 'lucide-react';
import { formatEventRange } from '../utils/dateUtils';

interface EventListProps {
  events: SchoolEvent[];
  onEdit: (event: SchoolEvent) => void;
  onDelete: (id: string) => void;
  onView: (event: SchoolEvent) => void;
  onAddNew: () => void;
}

export const EventList: React.FC<EventListProps> = ({ events, onEdit, onDelete, onView, onAddNew }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredEvents = events.filter(event => 
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.responsiblePerson.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a,b) => new Date(b.start).getTime() - new Date(a.start).getTime()); // Sort Newest First

  return (
    <div className="space-y-6 animate-[fadeIn_0.4s_ease-out]">
      {/* Control Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white/90 backdrop-blur p-5 rounded-2xl shadow-sm border border-gray-100">
         <div>
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Filter size={20} className="text-gray-400" /> จัดการกิจกรรมทั้งหมด
            </h2>
            <p className="text-sm text-gray-500 mt-1">รายการกิจกรรม {events.length} รายการ</p>
         </div>
         
         <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative group w-full sm:w-64">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#7F00FF] transition-colors" size={18} />
               <input 
                  type="text" 
                  placeholder="ค้นหาชื่อ, สถานที่..." 
                  className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#7F00FF]/20 focus:border-[#7F00FF] transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
               />
            </div>
            <button 
                onClick={onAddNew}
                className="flex items-center justify-center gap-2 px-5 py-2.5 text-white rounded-xl text-sm font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all whitespace-nowrap"
                style={{ backgroundColor: COLORS.PRIMARY }}
            >
                <Plus size={18} /> เพิ่มกิจกรรม
            </button>
         </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="bg-gray-50/80 border-b border-gray-100">
                    <tr>
                        <th className="px-6 py-4 text-gray-600 font-semibold min-w-[180px]">วันเวลา</th>
                        <th className="px-6 py-4 text-gray-600 font-semibold">เรื่อง</th>
                        <th className="px-6 py-4 text-gray-600 font-semibold">ประเภท</th>
                        <th className="px-6 py-4 text-gray-600 font-semibold">สถานที่</th>
                        <th className="px-6 py-4 text-gray-600 font-semibold text-center">จัดการ</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {filteredEvents.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="px-6 py-12 text-center">
                                <div className="flex flex-col items-center justify-center text-gray-400">
                                    <Search size={48} className="mb-4 opacity-20" />
                                    <p className="text-lg font-medium">ไม่พบข้อมูลกิจกรรม</p>
                                    <p className="text-sm">ลองค้นหาด้วยคำสำคัญอื่น หรือเพิ่มกิจกรรมใหม่</p>
                                </div>
                            </td>
                        </tr>
                    ) : (
                        filteredEvents.map(event => (
                            <tr key={event.id} className="hover:bg-gray-50/80 transition-colors group">
                                <td className="px-6 py-4 whitespace-normal">
                                    <div className="flex flex-col">
                                        <span className="font-bold text-gray-700 text-sm">
                                            {formatEventRange(event.start, event.end)}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="font-medium text-gray-800 line-clamp-2 max-w-xs" title={event.title}>{event.title}</div>
                                    <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-1"><User size={10}/> {event.responsiblePerson}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span 
                                      className="px-3 py-1 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 whitespace-nowrap"
                                      style={{ 
                                        backgroundColor: `${EVENT_TYPE_COLORS[event.type]}10`,
                                        color: EVENT_TYPE_COLORS[event.type],
                                        borderColor: `${EVENT_TYPE_COLORS[event.type]}20`
                                      }}
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: EVENT_TYPE_COLORS[event.type] }}></span>
                                      {event.type}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-gray-500">
                                    <span className="flex items-center gap-1 line-clamp-1" title={event.location}>
                                        {event.location}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex justify-center gap-2 opacity-70 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => onView(event)} className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all shadow-sm" title="ดูรายละเอียด">
                                            <Eye size={16} />
                                        </button>
                                        <button onClick={() => onEdit(event)} className="p-2 text-orange-600 bg-orange-50 hover:bg-orange-100 rounded-lg transition-all shadow-sm" title="แก้ไข">
                                            <Edit size={16} />
                                        </button>
                                        <button onClick={() => onDelete(event.id)} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-all shadow-sm" title="ลบ">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-100 text-xs text-gray-500 flex justify-between items-center">
           <span>แสดง {filteredEvents.length} จาก {events.length} รายการ</span>
        </div>
      </div>
    </div>
  );
};