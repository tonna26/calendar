import React from 'react';
import { SchoolEvent, COLORS, CHART_COLORS, EventType, EVENT_TYPE_COLORS } from '../types';
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { getMonthName } from '../utils/dateUtils';
import { CalendarCheck, TrendingUp, Activity } from 'lucide-react';

interface DashboardProps {
  events: SchoolEvent[];
}

export const Dashboard: React.FC<DashboardProps> = ({ events }) => {
  // Prepare Data for Pie Chart (By Type)
  const typeCount = events.reduce((acc, event) => {
    acc[event.type] = (acc[event.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.keys(typeCount).map((key) => ({
    name: key,
    value: typeCount[key],
  }));

  // Prepare Data for Bar Chart (By Month)
  const monthCount = Array(12).fill(0);
  events.forEach(event => {
    const date = new Date(event.start);
    monthCount[date.getMonth()]++;
  });

  const barData = monthCount.map((count, index) => ({
    name: getMonthName(index),
    count: count,
  }));

  // Calculate stats
  const totalEvents = events.length;
  const topType = pieData.sort((a,b) => b.value - a.value)[0];
  const topMonth = barData.sort((a,b) => b.count - a.count)[0];

  return (
    <div className="space-y-8 animate-[fadeIn_0.4s_ease-out]">
      
      {/* Summary Widgets with Requested Colors */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 flex items-center justify-between relative overflow-hidden group" style={{ borderColor: '#007bff' }}>
              <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <CalendarCheck size={80} color="#007bff" />
              </div>
              <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">กิจกรรมทั้งหมด</p>
                  <h3 className="text-4xl font-bold text-gray-800">{totalEvents}</h3>
                  <p className="text-xs text-blue-500 mt-2 font-medium">รายการ</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-full text-blue-600">
                  <CalendarCheck size={24} />
              </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 flex items-center justify-between relative overflow-hidden group" style={{ borderColor: '#fd7e14' }}>
             <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Activity size={80} color="#fd7e14" />
              </div>
              <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">ประเภทสูงสุด</p>
                  <h3 className="text-2xl font-bold text-gray-800 truncate max-w-[150px]">
                    {topType?.name || '-'}
                  </h3>
                  <p className="text-xs text-orange-500 mt-2 font-medium">
                     {topType?.value || 0} รายการ
                  </p>
              </div>
              <div className="bg-orange-50 p-3 rounded-full text-orange-500">
                  <Activity size={24} />
              </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 flex items-center justify-between relative overflow-hidden group" style={{ borderColor: '#28a745' }}>
             <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <TrendingUp size={80} color="#28a745" />
              </div>
              <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">เดือนที่กิจกรรมมากสุด</p>
                   <h3 className="text-2xl font-bold text-gray-800 truncate max-w-[150px]">
                    {topMonth?.count > 0 ? topMonth.name : '-'}
                  </h3>
                  <p className="text-xs text-green-600 mt-2 font-medium">
                     {topMonth?.count || 0} รายการ
                  </p>
              </div>
              <div className="bg-green-50 p-3 rounded-full text-green-600">
                  <TrendingUp size={24} />
              </div>
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-6 pl-3 border-l-4 border-indigo-500">
            สัดส่วนกิจกรรม (ตามประเภท)
            </h2>
            <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                >
                    {pieData.map((entry, index) => (
                    <Cell 
                        key={`cell-${index}`} 
                        fill={EVENT_TYPE_COLORS[entry.name as EventType] || CHART_COLORS[index % CHART_COLORS.length]} 
                        strokeWidth={0}
                    />
                    ))}
                </Pie>
                <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} 
                />
                <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
            </ResponsiveContainer>
            </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-6 pl-3 border-l-4 border-purple-500">
            สถิติกิจกรรมรายเดือน
            </h2>
            <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 20, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} angle={-45} textAnchor="end" height={60} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} allowDecimals={false} />
                <Tooltip 
                    cursor={{ fill: '#f8fafc', radius: 4 }} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="count" name="จำนวนกิจกรรม" radius={[6, 6, 0, 0]}>
                    {barData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                </Bar>
                </BarChart>
            </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );
};