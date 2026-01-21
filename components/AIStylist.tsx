
import React, { useState, useRef, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { getStylingAdvice, generateVisualTryOn } from '../services/geminiService';
import { UserProfile } from '../types';

const BRIDE_PRESETS = [
  { id: 'tilla', label: 'Tilla Bridal', description: 'Traditional Kashmiri embroidery', icon: 'fa-gem' },
  { id: 'jewellery', label: 'Traditional Jewels', description: 'AR Try-on for Dejhor & Maang Tikka', icon: 'fa-chess-queen' },
  { id: 'regal', label: 'Nikah Glow', description: 'Soft elegant HD bridal makeup', icon: 'fa-crown' },
  { id: 'mountain', label: 'Mountain Blush', description: 'Minimalist natural aesthetic', icon: 'fa-mountain-sun' },
];

const PRO_PRESETS = [
  { id: 'portfolio', label: 'Portfolio Filter', description: 'Apply consistent artistic style', icon: 'fa-images' },
  { id: 'editorial', label: 'Editorial Glam', description: 'High-contrast fashion makeup', icon: 'fa-newspaper' },
  { id: 'avant', label: 'Avant-Garde', description: 'Experimental creative looks', icon: 'fa-flask-vial' },
];

interface AIStylistProps {
  user: UserProfile;
}

const AIStylist: React.FC<AIStylistProps> = ({ user }) => {
  const [image, setImage] = useState<string | null>(null);
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [tryOnImage, setTryOnImage] = useState<string | null>(null);
  const [selectedLookId, setSelectedLookId] = useState<string | null>(null);
  const [customLook, setCustomLook] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isBride = user.type === 'Bride';
  const presets = isBride ? BRIDE_PRESETS : PRO_PRESETS;

  // Cropper States
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempImage(reader.result as string);
        setAdvice(null);
        setTryOnImage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const onCropComplete = useCallback((_croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const getCroppedImg = async () => {
    if (!tempImage || !croppedAreaPixels) return;
    const imageElement = new Image();
    imageElement.src = tempImage;
    return new Promise<string>((resolve) => {
      imageElement.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        canvas.width = croppedAreaPixels.width;
        canvas.height = croppedAreaPixels.height;
        ctx.drawImage(
          imageElement, croppedAreaPixels.x, croppedAreaPixels.y,
          croppedAreaPixels.width, croppedAreaPixels.height,
          0, 0, croppedAreaPixels.width, croppedAreaPixels.height
        );
        resolve(canvas.toDataURL('image/jpeg'));
      };
    });
  };

  const handleConfirmCrop = async () => {
    setLoading(true);
    const cropped = await getCroppedImg();
    if (cropped) {
      setImage(cropped);
      setTempImage(null);
    }
    setLoading(false);
  };

  const processAdvice = async () => {
    if (!image) return;
    setLoading(true);
    const prompt = isBride 
      ? "Suggest a complete bridal look for my Nikah in Srinagar." 
      : "Analyze this client makeup and suggest improvements for professional portfolio quality.";
    const result = await getStylingAdvice(image, prompt);
    setAdvice(result);
    setLoading(false);
  };

  const processTryOn = async () => {
    if (!image) return;
    let lookToApply = isBride ? "traditional Kashmiri bridal makeup" : "professional artistic filter";
    if (selectedLookId) {
      const preset = presets.find(l => l.id === selectedLookId);
      lookToApply = preset ? `${preset.label}: ${preset.description}` : lookToApply;
    }
    if (customLook.trim()) lookToApply = customLook;

    setLoading(true);
    const result = await generateVisualTryOn(image, lookToApply);
    if (result) setTryOnImage(result);
    setLoading(false);
  };

  return (
    <div className="p-4 space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-maroon">
          {isBride ? "AI Bridal Stylist" : "Professional Lab"}
        </h2>
        <p className="text-gray-500 mt-1">
          {isBride ? "Try on traditional Srinagar looks virtually" : "Optimize your artistic vision with AI"}
        </p>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border p-6 flex flex-col items-center gap-4">
        {tempImage ? (
          <div className="w-full flex flex-col gap-4">
            <div className="relative w-full aspect-[4/5] rounded-3xl overflow-hidden bg-gray-200">
              <Cropper
                image={tempImage} crop={crop} zoom={zoom} aspect={4 / 5}
                onCropChange={setCrop} onCropComplete={onCropComplete} onZoomChange={setZoom}
              />
            </div>
            <div className="px-2 space-y-4">
               <div className="flex items-center gap-4">
                 <span className="text-xs font-bold text-gray-400 uppercase">Zoom</span>
                 <input type="range" value={zoom} min={1} max={3} step={0.1} onChange={(e) => setZoom(Number(e.target.value))} className="flex-1 accent-maroon" />
               </div>
               <div className="grid grid-cols-2 gap-3">
                 <button onClick={() => setTempImage(null)} className="bg-gray-100 text-gray-600 py-3 rounded-xl font-bold text-sm">Cancel</button>
                 <button onClick={handleConfirmCrop} className="bg-maroon text-white py-3 rounded-xl font-bold text-sm">Apply Crop</button>
               </div>
            </div>
          </div>
        ) : image ? (
          <div className="relative w-full aspect-[4/5] rounded-3xl overflow-hidden border-4 border-tilla shadow-xl">
            <img src={image} className="w-full h-full object-cover" alt="user" />
            <button onClick={() => setImage(null)} className="absolute top-4 right-4 bg-white/90 p-3 rounded-full text-maroon shadow-lg hover:bg-white transition-colors">
              <i className="fa-solid fa-rotate-left"></i>
            </button>
          </div>
        ) : (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="w-full aspect-[4/5] bg-gray-50 rounded-[2.5rem] border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-white hover:border-maroon/20 transition-all"
          >
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-maroon shadow-md border border-gray-100">
              <i className="fa-solid fa-camera-retro text-2xl"></i>
            </div>
            <div className="text-center">
              <p className="text-gray-900 font-bold">Upload Your Profile</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Front-facing, clear lighting</p>
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
          </div>
        )}

        {image && !loading && !tempImage && (
          <div className="w-full space-y-5">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] px-1">
                {isBride ? "AR Try-On Presets" : "Creative Filters"}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {presets.map(look => (
                  <button
                    key={look.id}
                    onClick={() => { setSelectedLookId(look.id); setCustomLook(''); }}
                    className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${selectedLookId === look.id ? 'border-maroon bg-maroon/5 ring-2 ring-maroon/10' : 'border-gray-100 bg-gray-50'}`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs ${selectedLookId === look.id ? 'bg-maroon text-white' : 'bg-white text-gray-400 border'}`}>
                      <i className={`fa-solid ${look.icon}`}></i>
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-tight ${selectedLookId === look.id ? 'text-maroon' : 'text-gray-500'}`}>{look.label}</span>
                  </button>
                ))}
              </div>
              <input 
                type="text" placeholder="Or describe your custom look..." value={customLook}
                onChange={(e) => { setCustomLook(e.target.value); setSelectedLookId(null); }}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 text-xs focus:bg-white focus:border-maroon focus:outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 w-full pt-2">
              <button onClick={processAdvice} className="bg-white border-2 border-maroon text-maroon py-4 rounded-2xl font-bold text-xs hover:bg-maroon/5 transition-all">
                AI ANALYSIS
              </button>
              <button onClick={processTryOn} className="bg-maroon text-white py-4 rounded-2xl font-bold text-xs shadow-xl shadow-maroon/20 hover:scale-[1.02] transition-transform">
                GENERATE LOOK
              </button>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center py-10 gap-4">
            <div className="w-10 h-10 border-4 border-maroon border-t-tilla rounded-full animate-spin"></div>
            <p className="text-[10px] font-black text-maroon uppercase tracking-widest animate-pulse">Consulting the AI Stylist...</p>
          </div>
        )}
      </div>

      {advice && !tempImage && (
        <div className="bg-white rounded-[2rem] shadow-sm border p-6 animate-fade-in border-l-8 border-l-maroon">
          <h3 className="text-lg font-bold text-maroon mb-2 flex items-center gap-2">
            <i className="fa-solid fa-comment-sparkles text-tilla"></i> ZoonAi Insights
          </h3>
          <p className="text-gray-700 leading-relaxed text-sm italic">"{advice}"</p>
        </div>
      )}

      {tryOnImage && !tempImage && (
        <div className="bg-white rounded-[2rem] shadow-sm border p-6 animate-fade-in">
          <div className="flex justify-between items-center mb-4">
             <h3 className="text-lg font-bold text-maroon flex items-center gap-2">
               <i className="fa-solid fa-wand-magic-sparkles text-tilla"></i> Virtual Transformation
             </h3>
             <button className="text-[10px] font-black text-tilla uppercase tracking-widest">Share</button>
          </div>
          <div className="rounded-2xl overflow-hidden shadow-2xl border-2 border-tilla/30 relative">
            <img src={tryOnImage} className="w-full h-auto" alt="AI Transformation" />
          </div>
          <button className="w-full mt-4 bg-gray-900 text-white py-4 rounded-2xl text-xs font-bold flex items-center justify-center gap-3">
            <i className="fa-solid fa-cloud-arrow-down"></i> SAVE TO MOODBOARD
          </button>
        </div>
      )}
    </div>
  );
};

export default AIStylist;
