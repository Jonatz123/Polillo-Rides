import React, { useMemo, useState, useRef, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, Label } from 'recharts';
import { Booking, BookingStatus, Rider, Passenger, View } from '../types';
import { ChartIcon, MotorcycleIcon, UserIcon, CalendarIcon, ListIcon, TrophyIcon, DownloadIcon, ChevronDownIcon } from './icons';
import { logoBase64DataUri } from './Logo';

interface ReportsProps {
  bookings: Booking[];
  riders: Rider[];
  passengers: Passenger[];
  navigateToRiderProfile: (riderId: string, origin: { fromView: View; entityId: string }) => void;
}

type PerformanceRider = Rider & {
    totalTrips: number;
    totalIncome: number;
};

// Custom Tooltip for Charts
const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-gray-800/80 dark:bg-gray-900/80 backdrop-blur-sm text-white p-3 rounded-lg shadow-xl border border-gray-700">
                <p className="font-bold">{label}</p>
                <p className="text-sm">{`${payload[0].name}: ${payload[0].value}`}</p>
            </div>
        );
    }
    return null;
};

// Main Metric Card for top section
const MetricCard: React.FC<{ title: string; value: string; icon: React.ReactNode; color: string; }> = ({ title, value, icon, color }) => (
    <div className={`relative p-5 rounded-2xl shadow-lg overflow-hidden bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 interactive-scale`}>
        <div className={`absolute -top-4 -right-4 w-24 h-24 rounded-full opacity-10 dark:opacity-20`} style={{ backgroundColor: color }}></div>
        <div className="relative z-10">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white`} style={{ backgroundColor: color }}>
                {icon}
            </div>
            <p className="text-gray-500 dark:text-gray-400 mt-4 text-sm font-medium">{title}</p>
            <p className="text-3xl font-bold text-gray-800 dark:text-white mt-1">{value}</p>
        </div>
    </div>
);

const PerformanceListItem: React.FC<{ rider: PerformanceRider; metric: string; metricLabel: string; onClick: () => void; }> = ({ rider, metric, metricLabel, onClick }) => (
  <li 
    className="flex items-center space-x-3 py-2.5 px-2 -mx-2 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-gray-700/50 transition-colors interactive-scale"
    onClick={onClick}
    role="button"
    tabIndex={0}
    onKeyPress={(e) => e.key === 'Enter' && onClick()}
    aria-label={`View profile for ${rider.name}`}
  >
    <img src={rider.avatarUrl} alt={rider.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
    <div className="flex-grow min-w-0">
      <p className="font-semibold text-gray-800 dark:text-white truncate" title={rider.name}>{rider.name}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{metricLabel}</p>
    </div>
    <p className="font-bold text-gray-700 dark:text-gray-300 flex-shrink-0">{metric}</p>
  </li>
);

const PerformanceCard: React.FC<{ title: string; icon: React.ReactNode; data: PerformanceRider[]; metricKey: 'totalTrips' | 'totalIncome'; onRiderClick: (riderId: string) => void; }> = ({ title, icon, data, metricKey, onRiderClick }) => (
    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-lg border border-slate-200 dark:border-gray-700">
        <div className="flex items-center space-x-3 mb-4">
            {icon}
            <h3 className="font-semibold text-lg text-gray-800 dark:text-white">{title}</h3>
        </div>
        {data.length > 0 ? (
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {data.map(rider => (
                    <PerformanceListItem 
                        key={rider.id} 
                        rider={rider} 
                        metric={metricKey === 'totalIncome' ? `₱${rider[metricKey].toFixed(2)}` : `${rider[metricKey]}`}
                        metricLabel={metricKey === 'totalIncome' ? `${rider.totalTrips} rides` : `Earned ₱${rider.totalIncome.toFixed(2)}`}
                        onClick={() => onRiderClick(rider.id)}
                    />
                ))}
            </ul>
        ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">No data available.</p>
        )}
    </div>
);

const handleDownloadReport = (period: 'Weekly' | 'Monthly' | 'Yearly', allBookings: Booking[], allRiders: Rider[], allPassengers: Passenger[]) => {
  const now = new Date();
  let startDate: Date, endDate: Date = new Date(now);
  let periodTitle: string;

  if (period === 'Weekly') {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - now.getDay());
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
      periodTitle = `Weekly Report`;
  } else if (period === 'Monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      endDate.setHours(23, 59, 59, 999);
      periodTitle = `Monthly Report`;
  } else { // Yearly
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = new Date(now.getFullYear(), 11, 31);
      endDate.setHours(23, 59, 59, 999);
      periodTitle = `Yearly Report`;
  }
  
  const dateRangeStr = `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`;
  const filteredBookings = allBookings.filter(b => b.createdAt >= startDate && b.createdAt <= endDate);
  const completedBookings = filteredBookings.filter(b => b.status === BookingStatus.COMPLETED);

  const getPassengerName = (id: string) => allPassengers.find(p => p.id === id)?.name || 'N/A';
  const getRiderName = (id: string | null) => id ? allRiders.find(r => r.id === id)?.name : 'N/A';

  const totalRevenue = completedBookings.reduce((sum, b) => sum + b.fare, 0);
  const totalAdminIncome = totalRevenue * 0.15;
  const totalRidersIncome = totalRevenue - totalAdminIncome;
  
  const bookingRows = completedBookings.map(booking => {
    const riderIncome = booking.fare * 0.85;
    const commission = booking.fare * 0.15;
    return `
      <tr>
        <td>${booking.createdAt.toLocaleDateString()}</td>
        <td>${getPassengerName(booking.passengerId)}</td>
        <td>${getRiderName(booking.riderId)}</td>
        <td style="max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${booking.pickupLocation} &rarr; ${booking.dropoffLocation}</td>
        <td>₱${booking.fare.toFixed(2)}</td>
        <td>₱${riderIncome.toFixed(2)}</td>
        <td>₱${commission.toFixed(2)}</td>
      </tr>
    `;
  }).join('');


  const htmlContent = `
    <html>
      <head>
        <title>Polillo Rides - ${periodTitle}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; margin: 20px; color: #333; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; }
          .header img { width: 60px; height: 60px; object-fit: contain; }
          h1 { font-size: 28px; color: #1e3a8a; margin: 0; }
          h2 { font-size: 20px; color: #1e3a8a; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-top: 30px; }
          .date-range { font-size: 14px; color: #666; }
          .summary-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-top: 20px; }
          .summary-card { padding: 15px; border-radius: 8px; background-color: #f3f4f6; text-align: center; }
          .summary-card p { margin: 0; font-size: 14px; color: #4b5563; }
          .summary-card .value { font-size: 24px; font-weight: bold; color: #111827; margin-top: 5px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px; }
          th, td { border: 1px solid #e5e7eb; padding: 8px; text-align: left; }
          th { background-color: #f9fafb; font-weight: 600; }
          tfoot th { background-color: #f3f4f6; font-weight: bold; }
          .signatory { margin-top: 80px; display: grid; grid-template-columns: 1fr 1fr; gap: 50px; }
          .signatory-box { border-top: 1px solid #333; padding-top: 10px; text-align: center; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>${periodTitle}</h1>
            <p class="date-range">${dateRangeStr}</p>
          </div>
          <img src="${logoBase64DataUri}" alt="Logo" />
        </div>
        
        <h2>Overall Summary</h2>
        <div class="summary-grid">
          <div class="summary-card">
            <p>Total Bookings</p>
            <div class="value">${filteredBookings.length}</div>
          </div>
          <div class="summary-card">
            <p>Completed Trips</p>
            <div class="value">${completedBookings.length}</div>
          </div>
          <div class="summary-card">
            <p>Total Revenue</p>
            <div class="value">₱${totalRevenue.toFixed(2)}</div>
          </div>
        </div>
        
        <h2>Completed Bookings Details</h2>
        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Passenger</th>
                    <th>Rider</th>
                    <th>Trip Details</th>
                    <th>Fare</th>
                    <th>Rider Income (85%)</th>
                    <th>Commission (15%)</th>
                </tr>
            </thead>
            <tbody>
                ${bookingRows.length > 0 ? bookingRows : '<tr><td colspan="7" style="text-align: center;">No completed bookings for this period.</td></tr>'}
            </tbody>
            <tfoot>
                <tr>
                    <th colspan="4" style="text-align: right;">Subtotals</th>
                    <th>₱${totalRevenue.toFixed(2)}</th>
                    <th>₱${totalRidersIncome.toFixed(2)}</th>
                    <th>₱${totalAdminIncome.toFixed(2)}</th>
                </tr>
            </tfoot>
        </table>

        <div class="signatory">
            <div class="signatory-box">Polillo Rides Admin</div>
            <div class="signatory-box">Polillo Rides Founder</div>
        </div>
      </body>
    </html>
  `;
  
  const printWindow = window.open('', '_blank');
  if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      setTimeout(() => {
          printWindow.print();
      }, 500);
  }
};


const Reports: React.FC<ReportsProps> = ({ bookings, riders, passengers, navigateToRiderProfile }) => {
    const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false);
    const downloadMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target as Node)) {
                setIsDownloadMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleRiderClick = (riderId: string) => {
        navigateToRiderProfile(riderId, { fromView: 'reports', entityId: riderId });
    };

    // --- Data Processing ---
    const completedBookings = bookings.filter(b => b.status === BookingStatus.COMPLETED);
    const totalRevenue = completedBookings.reduce((sum, b) => sum + b.fare, 0);
    const adminIncome = totalRevenue * 0.15;
    const ridersIncome = totalRevenue - adminIncome;
    const now = new Date();
    const isToday = (date: Date) => date.toDateString() === now.toDateString();
    const isThisMonth = (date: Date) => date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    const todaysBookings = bookings.filter(b => isToday(b.createdAt));
    const todaysRevenue = todaysBookings.filter(b => b.status === BookingStatus.COMPLETED).reduce((sum, b) => sum + b.fare, 0);
    const thisMonthBookings = bookings.filter(b => isThisMonth(b.createdAt));
    const thisMonthRevenue = thisMonthBookings.filter(b => b.status === BookingStatus.COMPLETED).reduce((sum, b) => sum + b.fare, 0);

    const bookingsPerMonth = bookings.reduce((acc, booking) => {
        const month = booking.createdAt.toLocaleString('default', { month: 'short', year: '2-digit' });
        acc[month] = (acc[month] || 0) + 1;
        return acc;
    }, {} as { [key: string]: number });

    const monthChartData = Object.keys(bookingsPerMonth)
        .map(month => ({ name: month, Bookings: bookingsPerMonth[month], date: new Date(`01-${month.replace(" '", "-20")}`) }))
        .sort((a, b) => a.date.getTime() - b.date.getTime())
        .map(({ name, Bookings }) => ({ name, Bookings }));

    const statusCounts = bookings.reduce((acc, booking) => {
        acc[booking.status] = (acc[booking.status] || 0) + 1;
        return acc;
    }, {} as { [key in BookingStatus]: number });

    const statusChartData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
    const totalBookingsCount = bookings.length;

    const COLORS: { [key in BookingStatus]: string } = {
        [BookingStatus.COMPLETED]: '#10b981', [BookingStatus.IN_PROGRESS]: '#3b82f6',
        [BookingStatus.CANCELLED]: '#f43f5e', [BookingStatus.FOR_CONFIRMATION]: '#f59e0b',
    };

    const RADIAN = Math.PI / 180;
    const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * RADIAN);
        const y = cy + radius * Math.sin(-midAngle * RADIAN);
        if (percent * 100 < 5) return null;
        return (
            <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="text-xs font-bold">
                {`${(percent * 100).toFixed(0)}%`}
            </text>
        );
    };

    const riderPerformance = useMemo(() => {
        if (!riders || riders.length === 0) return { topTrips: [], topEarners: [], leastActive: [] };

        const performanceData = riders.map(rider => {
            const riderBookings = bookings.filter(b => b.riderId === rider.id && b.status === BookingStatus.COMPLETED);
            const totalTrips = riderBookings.length;
            const totalIncome = riderBookings.reduce((sum, b) => sum + b.fare, 0) * 0.85; // Rider's share
            return { ...rider, totalTrips, totalIncome };
        });

        const sortedByTrips = [...performanceData].sort((a, b) => b.totalTrips - a.totalTrips);
        const sortedByIncome = [...performanceData].sort((a, b) => b.totalIncome - a.totalIncome);
        const activeRidersPerformance = performanceData.filter(r => r.status === 'Active');
        const sortedByLeastTrips = [...activeRidersPerformance].sort((a, b) => a.totalTrips - b.totalTrips);

        return {
            topTrips: sortedByTrips.slice(0, 3),
            topEarners: sortedByIncome.slice(0, 3),
            leastActive: sortedByLeastTrips.slice(0, 3)
        };
    }, [riders, bookings]);

    return (
        <div className="p-4 sm:p-6 space-y-8 animate-fade-in">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Reports & Analytics</h1>
                <div ref={downloadMenuRef} className="relative">
                    <button 
                        onClick={() => setIsDownloadMenuOpen(!isDownloadMenuOpen)} 
                        className="flex items-center justify-center gap-1.5 bg-blue-900 text-white font-semibold px-3 py-2 text-sm rounded-lg shadow-md hover:bg-blue-800 transition-colors interactive-scale"
                        aria-haspopup="true"
                        aria-expanded={isDownloadMenuOpen}
                    >
                        <DownloadIcon className="w-4 h-4" />
                        <span className="whitespace-nowrap">Download Report</span>
                        <ChevronDownIcon className={`w-4 h-4 transition-transform duration-200 ${isDownloadMenuOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isDownloadMenuOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-10 animate-fade-in p-2">
                            <button
                                onClick={() => { handleDownloadReport('Weekly', bookings, riders, passengers); setIsDownloadMenuOpen(false); }}
                                className="w-full text-left flex items-center px-3 py-2 text-sm rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                                Weekly Report
                            </button>
                            <button
                                onClick={() => { handleDownloadReport('Monthly', bookings, riders, passengers); setIsDownloadMenuOpen(false); }}
                                className="w-full text-left flex items-center px-3 py-2 text-sm rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                                Monthly Report
                            </button>
                            <button
                                onClick={() => { handleDownloadReport('Yearly', bookings, riders, passengers); setIsDownloadMenuOpen(false); }}
                                className="w-full text-left flex items-center px-3 py-2 text-sm rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                                Yearly Report
                            </button>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <MetricCard title="Total Revenue Generated" value={`₱${totalRevenue.toFixed(2)}`} icon={<ChartIcon className="w-6 h-6" />} color="#10b981" />
                <MetricCard title="Admin Net Income (15%)" value={`₱${adminIncome.toFixed(2)}`} icon={<UserIcon className="w-6 h-6" />} color="#3b82f6" />
                <MetricCard title="Riders' Total Payout" value={`₱${ridersIncome.toFixed(2)}`} icon={<MotorcycleIcon className="w-6 h-6" />} color="#8b5cf6" />
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Rider Performance</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <PerformanceCard title="Most Trips" icon={<MotorcycleIcon className="w-6 h-6 text-purple-500"/>} data={riderPerformance.topTrips} metricKey="totalTrips" onRiderClick={handleRiderClick} />
                    <PerformanceCard title="Top Earners" icon={<TrophyIcon className="w-6 h-6 text-amber-500"/>} data={riderPerformance.topEarners} metricKey="totalIncome" onRiderClick={handleRiderClick} />
                    <PerformanceCard title="Least Active" icon={<UserIcon className="w-6 h-6 text-rose-500"/>} data={riderPerformance.leastActive} metricKey="totalTrips" onRiderClick={handleRiderClick} />
                </div>
            </div>
            
            <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Performance Snapshot</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* ... Today's & This Month's Activity ... */}
                     <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-lg border border-slate-200 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Today's Activity</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between bg-slate-100 dark:bg-gray-700/50 p-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <ListIcon className="w-5 h-5 text-blue-500"/>
                                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Bookings Today</span>
                                </div>
                                <span className="font-bold text-lg text-gray-800 dark:text-white">{todaysBookings.length}</span>
                            </div>
                            <div className="flex items-center justify-between bg-slate-100 dark:bg-gray-700/50 p-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <CalendarIcon className="w-5 h-5 text-emerald-500"/>
                                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Revenue Today</span>
                                </div>
                                <span className="font-bold text-lg text-emerald-600 dark:text-emerald-400">₱{todaysRevenue.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                     <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-lg border border-slate-200 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-800 dark:text-white mb-3">This Month's Activity</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between bg-slate-100 dark:bg-gray-700/50 p-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <ListIcon className="w-5 h-5 text-blue-500"/>
                                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Bookings This Month</span>
                                </div>
                                <span className="font-bold text-lg text-gray-800 dark:text-white">{thisMonthBookings.length}</span>
                            </div>
                            <div className="flex items-center justify-between bg-slate-100 dark:bg-gray-700/50 p-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <CalendarIcon className="w-5 h-5 text-emerald-500"/>
                                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Revenue This Month</span>
                                </div>
                                <span className="font-bold text-lg text-emerald-600 dark:text-emerald-400">₱{thisMonthRevenue.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Graphical Analysis</h2>
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-5 border border-slate-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Bookings Trend</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={monthChartData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                                <defs>
                                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#1e3a8a" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.8}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.2)" />
                                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(128, 128, 128, 0.1)' }} />
                                <Bar dataKey="Bookings" fill="url(#barGradient)" radius={[4, 4, 0, 0]} barSize={25} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-5 border border-slate-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Booking Status</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={statusChartData}
                                    cx="50%" cy="50%" labelLine={false} label={renderCustomizedLabel}
                                    innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" nameKey="name"
                                >
                                    {statusChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[entry.name as BookingStatus]} className="focus:outline-none ring-2 ring-white" />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                                <Legend iconType="circle" wrapperStyle={{fontSize: '12px', paddingTop: '15px'}}/>
                                <Label value={totalBookingsCount} position="center" className="text-3xl font-bold fill-gray-800 dark:fill-white" />
                                <Label value="Total Bookings" position="center" dy={20} className="text-sm fill-gray-500 dark:fill-gray-400" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reports;