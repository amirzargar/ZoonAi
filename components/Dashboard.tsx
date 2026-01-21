
import React from 'react';
import { UserProfile } from '../types';

interface DashboardProps {
  user: UserProfile;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const isPro = user.type === 'Professional';
  const isVendor = user.type === 'Vendor';

  if (!isPro && !isVendor) return null;

  return (
    <div className="p-4 space-y-6 animate-fade-in pb-12">
      {/* Role-Specific Hero Section */}
      <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-tilla/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
        
        <div className="flex items-center gap-5 mb-8 relative z-10">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-50 border-2 border-tilla/20 relative shadow-inner">
            <img src={user.avatar || `https://picsum.photos/seed/${user.id}/200`} alt="business" className="w-full h-full object-cover" />
            <div className="absolute bottom-1 right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 leading-tight">
              {isVendor ? (user.name.includes('Salon') ? user.name : `${user.name}'s Studio`) : `${user.name}'s Portfolio`}
            </h2>
            <div className="flex gap-2 mt-1">
              <span className="text-[9px] font-black bg-maroon text-white px-2.5 py-1 rounded-md uppercase tracking-widest">
                {user.type}
              </span>
              <span className="text-[9px] font-black bg-tilla/10 text-tilla px-2.5 py-1 rounded-md uppercase tracking-widest border border-tilla/20">
                AI Verified
              </span>
            </div>
          </div>
        </div>

        {/* Primary Metrics */}
        <div className="grid grid-cols-2 gap-4">
          {isVendor ? (
            <>
              <StatCard icon="fa-shop" label="Bookings" value="142" color="bg-maroon" />
              <StatCard icon="fa-users" label="Active Staff" value="5/8" color="bg-blue-600" />
              <StatCard icon="fa-boxes-stacked" label="Inventory" value="Low" color="bg-orange-500" />
              <StatCard icon="fa-chart-line" label="Srinagar Rank" value="#4" color="bg-green-600" />
            </>
          ) : (
            <>
              <StatCard icon="fa-eye" label="Profile Hits" value="430" color="bg-indigo-600" />
              <StatCard icon="fa-star" label="Avg Rating" value="4.9" color="bg-tilla" />
              <StatCard icon="fa-calendar-day" label="Free Slots" value="4" color="bg-green-600" />
              <StatCard icon="fa-award" label="Artistic Level" value="Gold" color="bg-maroon" />
            </>
          )}
        </div>
      </div>

      {/* Professional Specific: Growth AI */}
      {isPro && (
        <section className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-[2rem] p-6 text-white shadow-xl">
           <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                 <i className="fa-solid fa-sparkles text-tilla"></i> Portfolio Optimizer
              </h3>
              <span className="text-[9px] font-black bg-white/10 px-2 py-1 rounded">BETA</span>
           </div>
           <p className="text-xs text-white/70 mb-5 leading-relaxed">Let AI analyze your last 10 uploads to suggest high-ranking hashtags and descriptions specifically for the Srinagar market.</p>
           <button className="w-full bg-tilla text-white py-4 rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-tilla/20">
              Run AI Optimization
           </button>
        </section>
      )}

      {/* Vendor Specific: Staff Intelligence */}
      {isVendor && (
        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <i className="fa-solid fa-users-gear text-tilla"></i> Salon Operations
            </h3>
            <span className="text-[10px] font-bold text-maroon uppercase">Wedding Season Peak</span>
          </div>
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-5">
             <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 bg-green-100 text-green-600 rounded-lg flex items-center justify-center"><i className="fa-solid fa-user-plus"></i></div>
                   <span className="text-xs font-bold">Staff Capacity</span>
                </div>
                <span className="text-xs font-black text-gray-400">85% Utilization</span>
             </div>
             <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center"><i className="fa-solid fa-triangle-exclamation"></i></div>
                   <span className="text-xs font-bold text-orange-600">Inventory Alert</span>
                </div>
                <span className="text-[10px] font-black text-gray-400">2 ITEMS LOW</span>
             </div>
          </div>
        </section>
      )}

      {/* Shared: Recent Activity / Leads */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-lg font-bold text-maroon flex items-center gap-2">
            <i className="fa-solid fa-bolt-lightning text-tilla"></i> 
            {isVendor ? "Today's Roster" : "Direct Inquiries"}
          </h3>
          <button className="text-[10px] font-black text-gray-400 uppercase tracking-widest">View All</button>
        </div>

        <div className="space-y-3">
          {[
            { name: 'Sana Wani', service: 'Nikah Style', date: 'Today, 11:00 AM', status: 'Pending' },
            { name: 'Mehak Jan', service: 'Party Makeup', date: 'Tomorrow', status: 'Confirmed' }
          ].map((item, i) => (
            <div key={i} className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex items-center justify-between hover:border-maroon/20 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-maroon/5 rounded-2xl flex items-center justify-center text-maroon font-black border border-maroon/10">
                  {item.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">{item.name}</p>
                  <p className="text-[10px] text-gray-500 font-medium uppercase tracking-tighter">{item.service}</p>
                </div>
              </div>
              <span className={`text-[8px] font-black uppercase px-3 py-1 rounded-full ${item.status === 'Confirmed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Tool Access */}
      <div className="grid grid-cols-2 gap-3 pt-4">
        <button className="bg-white border border-gray-200 p-5 rounded-3xl flex flex-col items-center gap-2 hover:bg-maroon hover:text-white transition-all group">
           <i className="fa-solid fa-chart-pie text-maroon group-hover:text-tilla"></i>
           <span className="text-[10px] font-black uppercase tracking-widest">Reports</span>
        </button>
        <button className="bg-white border border-gray-200 p-5 rounded-3xl flex flex-col items-center gap-2 hover:bg-maroon hover:text-white transition-all group">
           <i className="fa-solid fa-message-smile text-maroon group-hover:text-tilla"></i>
           <span className="text-[10px] font-black uppercase tracking-widest">Chat AI</span>
        </button>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ icon: string, label: string, value: string, color: string }> = ({ icon, label, value, color }) => (
  <div className="p-5 bg-gray-50/50 rounded-[2rem] border border-gray-100 flex flex-col items-center text-center group hover:bg-white hover:shadow-lg transition-all">
    <div className={`w-10 h-10 ${color} text-white rounded-xl flex items-center justify-center mb-3 shadow-md group-hover:rotate-6 transition-transform`}>
      <i className={`fa-solid ${icon} text-sm`}></i>
    </div>
    <p className="text-xl font-black text-gray-900">{value}</p>
    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">{label}</p>
  </div>
);

export default Dashboard;
