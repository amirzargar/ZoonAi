
import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { api } from '../services/api';

interface LeadCenterProps {
  user: UserProfile;
}

const LeadCenter: React.FC<LeadCenterProps> = ({ user }) => {
  const [activeFilter, setActiveFilter] = useState<'New' | 'Ongoing' | 'Completed'>('New');
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const isVendor = user.type === 'Vendor' || user.type === 'Professional';
      const data = await api.getLeads(user.id, isVendor);
      setLeads(data);
    } catch (err) {
      console.error("Failed to fetch leads:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [user.id, user.type]);

  const handleStatusChange = async (leadId: string, newStatus: 'New' | 'Ongoing' | 'Completed') => {
    setUpdatingId(leadId);
    try {
      await api.updateLeadStatus(leadId, newStatus);
      await fetchLeads(); // Refresh list
    } catch (err) {
      alert("Failed to update status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredLeads = leads.filter(l => l.status === activeFilter);

  return (
    <div className="p-4 space-y-6 animate-fade-in">
      <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Lead Center</h2>
        <p className="text-gray-500 text-sm">Manage your incoming inquiries from ZoonAi brides.</p>
        
        <div className="flex bg-gray-50 p-1 rounded-xl mt-6 border border-gray-100">
          {(['New', 'Ongoing', 'Completed'] as const).map(filter => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${activeFilter === filter ? 'bg-white text-maroon shadow-sm border border-gray-100' : 'text-gray-400'}`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 pb-12">
        {loading && !updatingId ? (
          [1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-3xl h-32 shimmer border border-gray-100"></div>
          ))
        ) : filteredLeads.length > 0 ? (
          filteredLeads.map(lead => (
            <div key={lead.id} className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-4 group hover:border-maroon/20 transition-all relative">
              {updatingId === lead.id && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-3xl">
                  <i className="fa-solid fa-circle-notch animate-spin text-maroon text-2xl"></i>
                </div>
              )}
              
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-maroon/5 rounded-full flex items-center justify-center text-maroon font-bold">
                    {(lead.bride_name || 'B').charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">{lead.bride_name || 'Inquiry'}</h4>
                    <p className="text-[10px] text-tilla font-bold uppercase tracking-tighter">{lead.service_name}</p>
                  </div>
                </div>
                <span className="text-[9px] font-bold text-gray-400">
                  {new Date(lead.created_at).toLocaleDateString()}
                </span>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <p className="text-xs text-gray-600 leading-relaxed italic">"{lead.message}"</p>
              </div>

              <div className="flex gap-2 pt-2">
                {activeFilter === 'New' && (
                  <button 
                    onClick={() => handleStatusChange(lead.id, 'Ongoing')}
                    className="flex-1 bg-maroon text-white py-3 rounded-xl text-xs font-bold hover:bg-maroon/90 transition-all flex items-center justify-center gap-2"
                  >
                    <i className="fa-solid fa-check"></i> Accept Lead
                  </button>
                )}
                {activeFilter === 'Ongoing' && (
                  <button 
                    onClick={() => handleStatusChange(lead.id, 'Completed')}
                    className="flex-1 bg-green-600 text-white py-3 rounded-xl text-xs font-bold hover:bg-green-700 transition-all flex items-center justify-center gap-2"
                  >
                    <i className="fa-solid fa-flag-checkered"></i> Mark Completed
                  </button>
                )}
                <a 
                  href={`https://wa.me/+91000000000?text=Hi, this is ${user.name} from ZoonAi regarding your inquiry...`}
                  target="_blank"
                  className="w-12 bg-green-50 text-green-600 border border-green-100 rounded-xl flex items-center justify-center hover:bg-green-100"
                >
                  <i className="fa-brands fa-whatsapp"></i>
                </a>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-200 mx-auto mb-4">
              <i className="fa-solid fa-inbox text-3xl"></i>
            </div>
            <p className="text-sm text-gray-400">No {activeFilter.toLowerCase()} leads at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadCenter;
