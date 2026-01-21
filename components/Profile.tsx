
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, Salon } from '../types';
import { api, ServiceItem } from '../services/api';
import { generatePreferenceSummary } from '../services/geminiService';

interface ProfileProps {
  user: UserProfile;
  updateUser: (user: UserProfile) => void;
  onLogout: () => void;
}

const Profile: React.FC<ProfileProps> = ({ user, updateUser, onLogout }) => {
  const [isSurveyActive, setIsSurveyActive] = useState(false);
  const [surveyStep, setSurveyStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [answers, setAnswers] = useState({ makeup: '', hairstyle: '', colors: '' });
  const [savedSalons, setSavedSalons] = useState<Salon[]>([]);
  const [loadingSalons, setLoadingSalons] = useState(false);
  const [liveServices, setLiveServices] = useState<ServiceItem[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);

  // New Service Form State
  const [isAddingService, setIsAddingService] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('₹');
  const [newServiceDuration, setNewServiceDuration] = useState('');
  const [isSubmittingService, setIsSubmittingService] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const isBride = user.type === 'Bride';
  const isPro = user.type === 'Professional';
  const isVendor = user.type === 'Vendor';

  const fetchServices = async () => {
    setLoadingServices(true);
    try {
      const data = await api.getServices(user.id);
      setLiveServices(data);
    } catch (err) {
      console.error("Failed to fetch services:", err);
    } finally {
      setLoadingServices(false);
    }
  };

  useEffect(() => {
    if (isBride && user.activity.savedSalons.length > 0) {
      const fetchSaved = async () => {
        setLoadingSalons(true);
        try {
          const allSalons = await api.getSalons();
          const filtered = allSalons.filter(s => user.activity.savedSalons.includes(s.id));
          setSavedSalons(filtered);
        } catch (err) {
          console.error("Failed to fetch saved salons:", err);
        } finally {
          setLoadingSalons(false);
        }
      };
      fetchSaved();
    }

    if (isPro || isVendor) {
      fetchServices();
    }
  }, [user.activity.savedSalons, user.id, user.type, isBride, isPro, isVendor]);

  const handleAddService = async () => {
    if (!newServiceName || !newServicePrice) return;
    setIsSubmittingService(true);
    try {
      await api.addService({
        name: newServiceName,
        price: newServicePrice,
        duration: newServiceDuration || '1 Hour',
        vendor_id: user.id
      });
      await fetchServices();
      setIsAddingService(false);
      setNewServiceName('');
      setNewServicePrice('₹');
      setNewServiceDuration('');
    } catch (err) {
      alert("Error adding service.");
    } finally {
      setIsSubmittingService(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    try {
      await api.deleteService(id);
      await fetchServices();
    } catch (err) {
      alert("Error deleting service.");
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        updateUser({ ...user, avatar: reader.result as string });
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const surveyQuestions = [
    { id: 'makeup', question: 'What is your preferred makeup style?', options: ['Traditional Bold (Matte)', 'HD Glass Skin', 'Minimalist/Natural', 'Smokey & Glamorous'] },
    { id: 'hairstyle', question: 'Describe your ideal hairstyle.', options: ['Traditional Kasaba with Braids', 'Soft Romantic Waves', 'Sophisticated Updo', 'Floral Bun'] },
    { id: 'colors', question: 'What colors do you envision for your outfit?', options: ['Classic Maroon & Gold', 'Elegant Pastels (Mint/Rose)', 'Royal Blue or Emerald', 'Unique Fusion Colors'] }
  ];

  const handleAnswerSelect = (option: string) => {
    const newAnswers = { ...answers, [surveyQuestions[surveyStep].id]: option };
    setAnswers(newAnswers);
    if (surveyStep < surveyQuestions.length - 1) setSurveyStep(surveyStep + 1);
    else finalizeSurvey(newAnswers);
  };

  const finalizeSurvey = async (finalAnswers: typeof answers) => {
    setIsGenerating(true);
    const summary = await generatePreferenceSummary(finalAnswers);
    updateUser({ ...user, preferences: summary });
    setIsGenerating(false);
    setIsSurveyActive(false);
    setSurveyStep(0);
  };

  return (
    <div className="p-4 space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col items-center pt-8 pb-6 bg-white rounded-[2.5rem] shadow-sm border border-gray-100 relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-full h-24 ${isBride ? 'bg-maroon/5' : 'bg-slate-900/5'} -z-10`}></div>
        <input type="file" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" accept="image/*" />
        
        <div onClick={() => fileInputRef.current?.click()} className="group w-28 h-28 rounded-full border-4 border-tilla p-1 mb-4 bg-white shadow-xl relative cursor-pointer overflow-hidden text-center">
          <img src={user.avatar || `https://picsum.photos/seed/${user.id}/300`} className={`w-full h-full object-cover rounded-full ${isUploading ? 'opacity-30' : ''}`} alt="avatar" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
            <i className="fa-solid fa-camera"></i>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
        <div className="flex gap-2 mt-2">
          <span className="text-[10px] font-bold bg-maroon/10 text-maroon px-4 py-1.5 rounded-full uppercase tracking-widest">{user.type}</span>
          <span className="text-[10px] font-bold bg-tilla/10 text-tilla px-4 py-1.5 rounded-full uppercase tracking-widest">Verified</span>
        </div>
      </div>

      {(isPro || isVendor) && (
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <i className="fa-solid fa-list-check text-tilla"></i> Manage Services
            </h3>
            <button 
              onClick={() => setIsAddingService(true)}
              className="text-[10px] font-black text-maroon bg-maroon/5 px-3 py-1.5 rounded-lg uppercase tracking-widest border border-maroon/10"
            >
              Add New
            </button>
          </div>

          {isAddingService && (
            <div className="bg-gray-50 p-6 rounded-3xl border border-maroon/10 space-y-4 animate-fade-in">
              <div className="space-y-3">
                <input 
                  type="text" value={newServiceName} onChange={(e) => setNewServiceName(e.target.value)}
                  placeholder="Service Name (e.g. Bridal HD Makeup)"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-maroon focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input 
                    type="text" value={newServicePrice} onChange={(e) => setNewServicePrice(e.target.value)}
                    placeholder="Price (e.g. ₹15,000)"
                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-maroon focus:outline-none"
                  />
                  <input 
                    type="text" value={newServiceDuration} onChange={(e) => setNewServiceDuration(e.target.value)}
                    placeholder="Duration (e.g. 3 Hours)"
                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-maroon focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsAddingService(false)}
                  className="flex-1 bg-white text-gray-500 py-3 rounded-xl text-xs font-bold border"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddService}
                  disabled={isSubmittingService}
                  className="flex-2 bg-maroon text-white py-3 rounded-xl text-xs font-bold shadow-lg shadow-maroon/10 disabled:opacity-50"
                >
                  {isSubmittingService ? 'Saving...' : 'Add to Catalog'}
                </button>
              </div>
            </div>
          )}

          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden divide-y">
            {loadingServices ? (
              <div className="p-8 text-center text-xs text-gray-400 animate-pulse">Loading Live Price List...</div>
            ) : liveServices.length > 0 ? (
              liveServices.map((service) => (
                <div key={service.id} className="p-4 flex justify-between items-center group hover:bg-gray-50">
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">{service.name}</h4>
                    <p className="text-[10px] text-gray-400 font-medium">{service.duration}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-bold text-tilla">{service.price}</span>
                    <button 
                      onClick={() => handleDeleteService(service.id)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-gray-200 hover:text-red-500 hover:bg-red-50 transition-all"
                    >
                      <i className="fa-solid fa-trash-can text-[10px]"></i>
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-xs text-gray-400 italic">No services listed yet. Tap 'Add New' to begin.</div>
            )}
          </div>
        </section>
      )}

      {isBride && (
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-lg font-bold text-maroon flex items-center gap-2">
              <i className="fa-solid fa-wand-magic-sparkles text-tilla"></i> My AI Preferences
            </h3>
            <button onClick={() => setIsSurveyActive(true)} className="text-[10px] font-black text-tilla uppercase tracking-widest">Update</button>
          </div>
          <div className="bg-gradient-to-br from-white to-gray-50 rounded-3xl p-6 border border-gray-100 shadow-sm min-h-[120px]">
            {isGenerating ? <div className="animate-pulse text-xs text-center py-4 text-maroon">ZoonAi is crafting your profile...</div> : 
             isSurveyActive ? (
              <div>
                <h4 className="text-sm font-bold mb-3">{surveyQuestions[surveyStep].question}</h4>
                <div className="grid gap-2">
                  {surveyQuestions[surveyStep].options.map(opt => (
                    <button key={opt} onClick={() => handleAnswerSelect(opt)} className="w-full text-left p-3 rounded-xl border bg-white text-xs hover:border-maroon hover:bg-maroon/5 transition-all">{opt}</button>
                  ))}
                </div>
              </div>
            ) : user.preferences ? (
              <p className="text-gray-700 text-sm italic leading-relaxed">"{user.preferences}"</p>
            ) : (
              <button onClick={() => setIsSurveyActive(true)} className="w-full bg-tilla text-white py-4 rounded-xl text-xs font-bold shadow-lg shadow-tilla/20">START STYLIST LAB</button>
            )}
          </div>
        </section>
      )}

      {/* Logout / Bottom Actions */}
      <div className="pt-4 space-y-3">
        <button className="w-full py-4.5 text-gray-600 font-bold text-sm bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 flex items-center justify-center gap-3">
          <i className="fa-solid fa-user-shield text-tilla"></i> Privacy & Security
        </button>
        <button onClick={onLogout} className="w-full py-4.5 text-red-500 font-bold text-sm bg-red-50 rounded-2xl flex items-center justify-center gap-3 hover:bg-red-100 transition-colors">
          <i className="fa-solid fa-power-off"></i> Logout
        </button>
      </div>
    </div>
  );
};

export default Profile;
