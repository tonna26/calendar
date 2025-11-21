
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CalendarView } from './components/CalendarView';
import { EventList } from './components/EventList';
import { Dashboard } from './components/Dashboard';
import { EventModal } from './components/EventModal';
import { LoadingOverlay } from './components/LoadingOverlay';
import { SchoolEvent, TabView, COLORS, EVENT_TYPE_COLORS } from './types';
import { Calendar, List, PieChart, Plus } from 'lucide-react';
import Swal from 'sweetalert2';
import { formatEventRange, formatThaiDateTime } from './utils/dateUtils';
import { gasBackend } from './utils/gasBackend';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabView>('calendar');
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("กำลังโหลดข้อมูล...");
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<SchoolEvent | null>(null);

  // Load data from Google Sheets on mount
  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setIsLoading(true);
    setLoadingMessage("กำลังดึงข้อมูลจาก Google Sheet...");
    try {
      const data = await gasBackend.getEvents();
      setEvents(data);
    } catch (error) {
      console.error("Failed to load events", error);
      Swal.fire({
        title: 'เกิดข้อผิดพลาด',
        text: 'ไม่สามารถโหลดข้อมูลจาก Google Sheets ได้',
        icon: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveEvent = async (event: SchoolEvent) => {
    setIsLoading(true);
    setLoadingMessage("กำลังบันทึกข้อมูล...");
    setIsModalOpen(false);

    try {
        // Save to Google Sheets (Backend)
        await gasBackend.saveEvent(event);

        // Update Local State (Frontend)
        setEvents(prev => {
            const exists = prev.find(e => e.id === event.id);
            if (exists) {
                return prev.map(e => e.id === event.id ? event : e);
            }
            return [...prev, event];
        });

        Swal.fire({
            title: 'บันทึกเรียบร้อย!',
            icon: 'success',
            confirmButtonText: 'ตกลง',
            confirmButtonColor: COLORS.PRIMARY,
            timer: 2000,
            timerProgressBar: true
        });
        
        setEditingEvent(null);
    } catch (error) {
        console.error("Save error", error);
        Swal.fire({
            title: 'บันทึกไม่สำเร็จ',
            text: 'เกิดข้อผิดพลาดในการเชื่อมต่อกับ Google Sheets',
            icon: 'error'
        });
        // Re-open modal if failed? Maybe. For now just show error.
    } finally {
        setIsLoading(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    const result = await Swal.fire({
      title: 'ยืนยันการลบ?',
      text: "คุณจะไม่สามารถกู้คืนข้อมูลนี้ได้!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: COLORS.DANGER,
      cancelButtonColor: COLORS.SECONDARY,
      confirmButtonText: 'ใช่, ลบเลย',
      cancelButtonText: 'ยกเลิก',
      customClass: {
        popup: 'rounded-xl'
      }
    });

    if (result.isConfirmed) {
      setIsLoading(true);
      setLoadingMessage("กำลังลบข้อมูล...");
      try {
          await gasBackend.deleteEvent(id);
          
          setEvents(prev => prev.filter(e => e.id !== id));
          
          Swal.fire({
            title: 'ลบเรียบร้อย!',
            text: 'ข้อมูลถูกลบแล้ว',
            icon: 'success',
            confirmButtonColor: COLORS.PRIMARY,
            timer: 2000
          });
      } catch (error) {
          Swal.fire({
              title: 'ลบไม่สำเร็จ',
              text: 'เกิดข้อผิดพลาดในการเชื่อมต่อกับ Google Sheets',
              icon: 'error'
          });
      } finally {
          setIsLoading(false);
      }
    }
  };

  const openAddModal = () => {
    setEditingEvent(null);
    setIsModalOpen(true);
  };

  const openEditModal = (event: SchoolEvent) => {
    setEditingEvent(event);
    setIsModalOpen(true);
  };

  const openViewModal = (event: SchoolEvent) => {
      const typeColor = EVENT_TYPE_COLORS[event.type];
      Swal.fire({
          title: `<h3 class="text-xl font-bold text-gray-800">${event.title}</h3>`,
          html: `
            <div class="text-left text-sm space-y-3 p-2">
               <div class="flex items-center gap-2">
                 <strong class="text-gray-600 min-w-[80px]">ประเภท:</strong> 
                 <span class="px-3 py-1 rounded-full text-xs font-semibold border shadow-sm" style="background-color: ${typeColor}15; color: ${typeColor}; border-color: ${typeColor}30;">${event.type}</span>
               </div>
               <div class="flex items-start gap-2">
                 <strong class="text-gray-600 min-w-[80px]">วันเวลา:</strong>
                 <span class="text-gray-800 font-medium">${formatEventRange(event.start, event.end)}</span>
               </div>
               <div class="flex items-start gap-2">
                 <strong class="text-gray-600 min-w-[80px]">สถานที่:</strong>
                 <span class="text-gray-800">${event.location}</span>
               </div>
               <div class="flex items-start gap-2">
                 <strong class="text-gray-600 min-w-[80px]">ผู้รับผิดชอบ:</strong>
                 <span class="text-gray-800">${event.responsiblePerson}</span>
               </div>
               <div class="bg-gray-50 p-3 rounded-lg border border-gray-100 mt-3">
                 <strong class="block text-xs text-gray-500 mb-1">รายละเอียดเพิ่มเติม</strong>
                 <p class="text-gray-700">${event.description || '-'}</p>
               </div>
            </div>
          `,
          showCloseButton: true,
          showCancelButton: true,
          focusConfirm: false,
          confirmButtonText: 'แก้ไข',
          cancelButtonText: 'ปิด',
          confirmButtonColor: '#F59E0B', 
          customClass: {
            popup: 'rounded-2xl shadow-2xl',
            confirmButton: 'rounded-lg px-5',
            cancelButton: 'rounded-lg px-5'
          }
      }).then((result) => {
          if (result.isConfirmed) {
              openEditModal(event);
          }
      });
  };

  return (
    <div className="min-h-screen flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
      <Header />

      {/* Navigation Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-white/80 backdrop-blur-md p-1.5 rounded-2xl shadow-sm border border-gray-200 inline-flex flex-wrap justify-center gap-1">
          {[
            { id: 'calendar', label: 'ปฏิทินงาน', icon: Calendar },
            { id: 'list', label: 'จัดการรายการ', icon: List },
            { id: 'dashboard', label: 'Dashboard สรุปผล', icon: PieChart },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabView)}
              className={`flex items-center gap-2 px-6 py-2.5 text-sm font-medium transition-all rounded-xl ${
                activeTab === tab.id
                  ? 'bg-white text-[#7F00FF] shadow-md ring-1 ring-black/5'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
              }`}
            >
              <tab.icon size={18} className={activeTab === tab.id ? 'text-[#7F00FF]' : 'text-gray-400'} /> 
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-grow relative w-full">
        {/* Floating Action Button for Quick Add on Calendar Tab */}
        {activeTab === 'calendar' && (
             <div className="fixed bottom-8 right-8 z-30 md:absolute md:top-0 md:right-0 md:bottom-auto">
                <button 
                    onClick={openAddModal}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-full shadow-lg text-white text-sm font-semibold hover:scale-105 transition-all hover:shadow-xl"
                    style={{ backgroundColor: COLORS.PRIMARY }}
                >
                    <Plus size={20} /> <span className="hidden md:inline">เพิ่มกิจกรรม</span>
                </button>
             </div>
        )}

        <div className="transition-all duration-300 ease-in-out">
          {activeTab === 'calendar' && (
            <CalendarView 
              events={events} 
              onEdit={openEditModal} 
              onView={openViewModal}
            />
          )}
          
          {activeTab === 'list' && (
            <EventList 
              events={events} 
              onEdit={openEditModal} 
              onDelete={handleDeleteEvent}
              onView={openViewModal}
              onAddNew={openAddModal}
            />
          )}
          
          {activeTab === 'dashboard' && (
            <Dashboard events={events} />
          )}
        </div>
      </main>

      <Footer />
      
      {/* Components outside main flow */}
      <LoadingOverlay isLoading={isLoading} message={loadingMessage} />
      <EventModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveEvent}
        initialData={editingEvent}
      />
    </div>
  );
};

export default App;
