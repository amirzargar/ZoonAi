
import React, { useState, useEffect } from 'react';
import { Salon, UserProfile } from '../types';
import { api } from '../services/api';
import { GoogleGenAI } from "@google/genai";

interface SalonDiscoveryProps {
  user: UserProfile;
  updateUser: (user: UserProfile) => void;
}

const SalonDiscovery: React.FC<SalonDiscoveryProps> = ({ user, updateUser }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [salons, setSalons] = useState<Salon[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingSalon, setBookingSalon] = useState<Salon | null>(null);
  const [bookingMsg, setBookingMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // AI Concierge State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMsg, setChatMsg] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [isAiTyping, setIsAiTyping] = useState(false);

  useEffect(() => {
    const fetchSalons = async () => {
      try {
        const data = await api.getSalons();
        setSalons(data);
      } catch (err) {
        console.error("Failed to fetch salons:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSalons();
  }, []);

  const handleAiConcierge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMsg.trim()) return;

    const userText = chatMsg;
    setChatMsg('');
    setChatHistory(prev => [...prev, { role: 'user', text: userText }]);
    setIsAiTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `As the ZoonAi Concierge for Srinagar, answer this bride's question: "${userText}". Provide specific local recommendations or trends relevant to Kashmir. Use Google Search if needed for current weather or events.`,
        config: { tools: [{ googleSearch: {} }] }
      });

      setChatHistory(prev => [...prev, { role: 'ai', text: response.text || "I'm having trouble connecting to the valley's signal. Please try again." }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'ai', text: "Error connecting to the AI grid. Try again soon." }]);
    } finally {
      setIsAiTyping(false);
    }
  };

  const filteredSalons = salons.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.specialty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleSave = (id: string) => {
    let newSaved = [...user.activity.savedSalons];
    if (newSaved.includes(id)) {
      newSaved = newSaved.filter(sid => sid !== id);
    } else {
      newSaved.push(id);
    }
    updateUser({ ...user, activity: { ...user.activity, savedSalons: newSaved } });
  };

  const handleBook = async () => {
    if (!bookingSalon) return;
    setIsSubmitting(true);
    try {
      await api.createLead({
        bride_id: user.id,
        vendor_id: bookingSalon.id, 
        bride_name: user.name,
        service_name: bookingSalon.specialty.split('&')[0].trim(),
        message: bookingMsg || `Hi! I'm interested in booking your services for my wedding.`
      });
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setBookingSalon(null);
        setBookingMsg('');
      }, 2500);
    } catch (err) {
      alert("Booking failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-6 relative">
      {/* Search Header */}
      <div className="relative">
        <input 
          type="text" 
          placeholder="Search salons or MUAs in Srinagar..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white border border-gray-200 rounded-2xl py-3 pl-12 pr-4 shadow-sm focus:ring-2 focus:ring-maroon focus:outline-none"
        />
        <i className="fa-solid fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
      </div>

      {/* Floating AI Concierge Button */}
      <button 
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-28 right-6 w-16 h-16 bg-maroon text-white rounded-full shadow-2xl flex items-center justify-center z-50 border-4 border-white animate-bounce"
      >
        <i className="fa-solid fa-comment-sparkles text-2xl"></i>
      </button>

      {/* Concierge Modal */}
      {isChatOpen && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm p-4 flex items-end justify-center">
          <div className="bg-white w-full max-w-md h-[80vh] rounded-t-[3rem] flex flex-col overflow-hidden shadow-2xl animate-slide-up">
            <div className="p-6 border-b flex justify-between items-center bg-maroon text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="fa-solid fa-wand-magic-sparkles text-tilla"></i>
                </div>
                <div>
                  <h3 className="font-bold">Wedding Concierge</h3>
                  <p className="text-[10px] opacity-70 uppercase tracking-widest font-bold">Powered by ZoonAi</p>
                </div>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="text-white/50 hover:text-white">
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
              {chatHistory.length === 0 && (
                <div className="text-center py-10">
                  <div className="w-16 h-16 bg-maroon/5 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fa-solid fa-hand-wave text-maroon text-2xl"></i>
                  </div>
                  <p className="text-gray-900 font-bold">"Assalamu Alaikum, {user.name}!"</p>
                  <p className="text-gray-500 text-xs mt-2 px-8">I'm your AI local guide. Ask me about bridal trends, jewelry shops, or weather in Srinagar for your big day.</p>
                </div>
              )}
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-maroon text-white rounded-tr-none' : 'bg-white border shadow-sm rounded-tl-none text-gray-800'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isAiTyping && (
                <div className="flex justify-start">
                  <div className="bg-white border p-4 rounded-2xl rounded-tl-none flex gap-2">
                    <span className="w-1.5 h-1.5 bg-tilla rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-tilla rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-tilla rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleAiConcierge} className="p-6 bg-white border-t flex gap-3">
              <input 
                type="text" 
                value={chatMsg}
                onChange={(e) => setChatMsg(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 bg-gray-100 border-none rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-maroon focus:bg-white transition-all"
              />
              <button className="w-14 h-14 bg-maroon text-white rounded-2xl flex items-center justify-center hover:scale-105 transition-transform active:scale-95">
                <i className="fa-solid fa-paper-plane"></i>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Discovery Content */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
        {['Bridal', 'Hair', 'Makeup', 'Skin', 'Mehndi'].map(cat => (
          <button key={cat} className="px-4 py-2 bg-white border rounded-full text-xs font-semibold text-gray-600 whitespace-nowrap hover:bg-maroon hover:text-white transition-colors">
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-6">
        {loading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-3xl h-64 shimmer border border-gray-100"></div>
          ))
        ) : filteredSalons.length > 0 ? (
          filteredSalons.map(salon => {
            const isSaved = user.activity.savedSalons.includes(salon.id);
            return (
              <div key={salon.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 group relative">
                <button 
                  onClick={() => toggleSave(salon.id)}
                  className={`absolute top-4 right-4 z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-all ${isSaved ? 'bg-tilla text-white' : 'bg-white/90 text-gray-400 hover:text-tilla'}`}
                >
                  <i className={`fa-solid fa-heart ${isSaved ? 'scale-110' : ''}`}></i>
                </button>
                
                <div className="h-48 relative overflow-hidden">
                  <img src={salon.image || 'https://picsum.photos/400/300?grayscale'} alt={salon.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  {salon.verified && (
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm border border-tilla">
                      <i className="fa-solid fa-circle-check text-blue-500 text-xs"></i>
                      <span className="text-[10px] font-bold text-gray-800 uppercase tracking-tighter">Verified</span>
                    </div>
                  )}
                  <div className="absolute bottom-4 right-4 bg-maroon/80 text-white px-2 py-1 rounded-lg text-xs font-bold">
                    {salon.rating} ★
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-xl font-bold text-gray-900 leading-tight">{salon.name}</h3>
                    <span className="text-tilla font-bold">{salon.priceRange}</span>
                  </div>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mb-3">
                    <i className="fa-solid fa-location-dot"></i> {salon.location}
                  </p>
                  <div className="flex flex-wrap gap-1 mb-4">
                    {salon.specialty?.split('&').map(tag => (
                      <span key={tag} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded uppercase font-bold tracking-widest">{tag.trim()}</span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setBookingSalon(salon)}
                      className="flex-1 bg-maroon text-white py-3 rounded-xl font-bold text-sm hover:opacity-90 transition-opacity"
                    >
                      Book Now
                    </button>
                    <a 
                      href={`https://wa.me/+91000000000?text=Hi, I found ${salon.name} on ZoonAi...`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="bg-green-500 text-white p-3 rounded-xl flex items-center justify-center hover:opacity-90 transition-opacity"
                    >
                      <i className="fa-brands fa-whatsapp text-xl"></i>
                    </a>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 text-gray-400">No salons found in this area.</div>
        )}
      </div>

      {/* Booking Modal */}
      {bookingSalon && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl animate-slide-up">
            {showSuccess ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl mx-auto animate-bounce">
                  <i className="fa-solid fa-check"></i>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Request Sent!</h3>
                <p className="text-gray-500 text-sm">{bookingSalon.name} will contact you soon.</p>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-maroon">Quick Booking</h3>
                  <button onClick={() => setBookingSalon(null)} className="text-gray-400 hover:text-maroon">
                    <i className="fa-solid fa-xmark text-xl"></i>
                  </button>
                </div>
                
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl mb-6 border border-gray-100">
                  <img src={bookingSalon.image} className="w-12 h-12 rounded-xl object-cover" alt="salon" />
                  <div>
                    <h4 className="font-bold text-sm">{bookingSalon.name}</h4>
                    <p className="text-[10px] text-tilla font-bold uppercase">{bookingSalon.specialty}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Message to Artist</label>
                  <textarea 
                    value={bookingMsg}
                    onChange={(e) => setBookingMsg(e.target.value)}
                    placeholder="e.g. I need HD Bridal Makeup for my Nikah on June 15th..."
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm focus:bg-white focus:border-maroon focus:ring-4 focus:ring-maroon/5 focus:outline-none transition-all h-32"
                  ></textarea>
                  
                  <button 
                    onClick={handleBook}
                    disabled={isSubmitting}
                    className="w-full bg-tilla text-white py-4.5 rounded-2xl font-bold text-lg shadow-lg hover:bg-tilla/90 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isSubmitting ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-paper-plane"></i>}
                    Confirm Inquiry
                  </button>
                  <p className="text-[9px] text-center text-gray-400 uppercase font-bold tracking-tighter">This request will be synced to ZoonAi Cloud</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SalonDiscovery;
