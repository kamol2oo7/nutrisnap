import React, { useState, useRef, useEffect } from 'react';
import { MealType, FoodItem } from '../types';
import { analyzeFoodWithGemini } from '../services/geminiService';
import { Button } from './ui/Button';

interface AddFoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (item: FoodItem) => void;
  isDarkMode?: boolean;
}

export const AddFoodModal: React.FC<AddFoodModalProps> = ({ isOpen, onClose, onAdd, isDarkMode = false }) => {
  const [activeTab, setActiveTab] = useState<'camera' | 'text'>('camera');
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mealType, setMealType] = useState<MealType>(MealType.SNACK);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  // Live Camera State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Cleanup function to stop camera tracks
  const stopCamera = () => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    if (!isOpen) {
        // Reset state when closed
        setInputText('');
        setSelectedImage(null);
        setError(null);
        setIsLoading(false);
        stopCamera();
    }
    return () => stopCamera(); // Cleanup on unmount
  }, [isOpen]);

  // Effect to attach stream to video element when camera becomes active
  useEffect(() => {
      if (isCameraActive && !streamRef.current) {
          navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
            .then(stream => {
                streamRef.current = stream;
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            })
            .catch(err => {
                console.error("Camera Error:", err);
                setIsCameraActive(false);
                setError("Camera access denied. Please check permissions or use Upload.");
            });
      } else if (isCameraActive && videoRef.current && streamRef.current) {
          videoRef.current.srcObject = streamRef.current;
      }
  }, [isCameraActive]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = (e: React.MouseEvent) => {
      e.stopPropagation(); // Prevent triggering the file input
      setError(null);
      setIsCameraActive(true);
  };

  const takeSnap = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (videoRef.current && canvasRef.current) {
          const video = videoRef.current;
          const canvas = canvasRef.current;
          
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          
          const context = canvas.getContext('2d');
          if (context) {
              context.drawImage(video, 0, 0, canvas.width, canvas.height);
              const dataUrl = canvas.toDataURL('image/jpeg');
              setSelectedImage(dataUrl);
              stopCamera();
          }
      }
  };

  const handleUploadClick = () => {
      fileInputRef.current?.click();
  };

  const handleSubmit = async () => {
    if ((activeTab === 'text' && !inputText) || (activeTab === 'camera' && !selectedImage && !inputText)) {
        setError("Please provide an image or description.");
        return;
    }
    
    setIsLoading(true);
    setError(null);

    try {
      const textToAnalyze = inputText;
      const imageToAnalyze = activeTab === 'camera' ? (selectedImage || undefined) : undefined;

      const result = await analyzeFoodWithGemini(textToAnalyze, imageToAnalyze);
      
      const newItem: FoodItem = {
        id: crypto.randomUUID(),
        name: result.food_name,
        portion: result.portion_estimation,
        calories: result.calories,
        protein: result.protein_g,
        carbs: result.carbs_g,
        fat: result.fat_g,
        mealType: mealType,
        timestamp: Date.now(),
        imageUrl: imageToAnalyze,
        healthScore: result.health_score,
        vitamins: result.vitamins
      };

      onAdd(newItem);
      onClose();
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.toString().toLowerCase();
      
      if (errorMessage.includes('429') || errorMessage.includes('quota') || errorMessage.includes('resource exhausted')) {
         setError("Daily AI limit reached. Please try again tomorrow.");
      } else if (errorMessage.includes('key')) {
         setError("Invalid API Key. Please check configuration.");
      } else {
         setError("Failed to analyze. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-stone-900/60 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div className={`relative w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col transition-all duration-300 animate-pop-in ${isDarkMode ? 'bg-dark-card border border-dark-border' : 'bg-white'}`}>
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-2">
            <h2 className={`text-2xl font-serif font-bold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>Log Meal</h2>
            <button 
                onClick={onClose}
                className={`p-2 rounded-full transition-colors ${isDarkMode ? 'bg-white/5 text-gray-400 hover:text-white' : 'bg-stone-100 text-stone-500 hover:text-stone-900'}`}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 mb-4">
            <div className={`flex p-1 rounded-2xl ${isDarkMode ? 'bg-dark-bg' : 'bg-stone-100'}`}>
                <button 
                    onClick={() => setActiveTab('camera')}
                    className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all ${activeTab === 'camera' ? (isDarkMode ? 'bg-dark-card text-white shadow-sm' : 'bg-white text-stone-900 shadow-sm') : (isDarkMode ? 'text-gray-500 hover:text-gray-300' : 'text-stone-400 hover:text-stone-600')}`}
                >
                    Camera
                </button>
                <button 
                    onClick={() => setActiveTab('text')}
                    className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all ${activeTab === 'text' ? (isDarkMode ? 'bg-dark-card text-white shadow-sm' : 'bg-white text-stone-900 shadow-sm') : (isDarkMode ? 'text-gray-500 hover:text-gray-300' : 'text-stone-400 hover:text-stone-600')}`}
                >
                    Text
                </button>
            </div>
        </div>

        {/* Meal Type Pills */}
        <div className="px-6 mb-4">
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {Object.values(MealType).map((type) => (
                    <button
                        key={type}
                        onClick={() => setMealType(type)}
                        className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                            mealType === type 
                            ? (isDarkMode ? 'bg-primary text-black' : 'bg-stone-900 text-white') 
                            : (isDarkMode ? 'bg-dark-bg border border-dark-border text-gray-500 hover:text-white' : 'bg-stone-50 border border-stone-200 text-stone-500 hover:bg-stone-100')
                        }`}
                    >
                        {type}
                    </button>
                ))}
            </div>
        </div>

        {/* Main Content Area */}
        <div className="px-6 pb-4 h-80 flex flex-col">
            {activeTab === 'camera' && (
                <div className="flex-1 flex flex-col gap-3 h-full">
                     <div 
                        onClick={!isCameraActive && !selectedImage ? handleUploadClick : undefined}
                        className={`flex-1 relative w-full rounded-3xl border-2 border-dashed flex flex-col items-center justify-center transition-all overflow-hidden group ${
                            selectedImage || isCameraActive
                            ? 'border-transparent bg-black' 
                            : (isDarkMode ? 'border-dark-border bg-dark-bg cursor-pointer hover:border-primary/50' : 'border-stone-200 cursor-pointer hover:border-stone-400 bg-stone-50')
                        }`}
                     >
                        {/* Live Camera View */}
                        {isCameraActive && (
                             <>
                                <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover" />
                                <canvas ref={canvasRef} className="hidden" />
                                <div className="absolute bottom-4 z-10 flex gap-6 items-center">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); stopCamera(); }}
                                        className="text-white text-sm font-bold drop-shadow-md bg-black/20 px-4 py-2 rounded-full backdrop-blur-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={takeSnap}
                                        className="h-16 w-16 bg-white rounded-full border-4 border-stone-300 shadow-xl transition-transform active:scale-95"
                                    />
                                </div>
                             </>
                        )}

                        {/* Image Preview State */}
                        {!isCameraActive && selectedImage && (
                            <>
                                <img src={selectedImage} alt="Selected" className="absolute inset-0 w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); setSelectedImage(null); }}
                                        className="bg-white/20 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm font-bold mb-2 hover:bg-white/30"
                                    >
                                        Retake
                                    </button>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                                        className="text-white/80 text-xs hover:text-white"
                                    >
                                        Choose different photo
                                    </button>
                                </div>
                            </>
                        )}

                        {/* Idle State: Camera Button & Upload Area */}
                        {!isCameraActive && !selectedImage && (
                            <div className="flex flex-col items-center p-4 text-center z-10">
                                {/* Large Camera Button */}
                                <button 
                                    onClick={startCamera}
                                    className={`h-16 w-16 rounded-full flex items-center justify-center mb-4 shadow-lg transition-transform hover:scale-110 active:scale-95 ${
                                        isDarkMode 
                                        ? 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20' 
                                        : 'bg-white text-primary border border-stone-100'
                                    }`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </button>
                                
                                <span className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>Take Snap</span>
                                <span className={`text-xs mt-1 ${isDarkMode ? 'text-gray-500' : 'text-stone-400'}`}>or tap here to upload</span>
                            </div>
                        )}
                        
                        <input 
                            ref={fileInputRef}
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={handleFileChange}
                        />
                     </div>
                     <textarea
                        placeholder="Add caption (optional)..."
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        className={`w-full h-20 p-4 rounded-3xl outline-none resize-none transition-colors text-sm ${
                            isDarkMode 
                            ? 'bg-dark-bg text-white placeholder-gray-600' 
                            : 'bg-stone-50 text-stone-800 placeholder-stone-400'
                        }`}
                    />
                </div>
            )}

            {activeTab === 'text' && (
                <div className="flex-1 h-full">
                    <textarea
                        placeholder="Describe your meal (e.g. 2 eggs, 1 toast)..."
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        className={`w-full h-full p-5 rounded-3xl outline-none resize-none text-base leading-relaxed transition-colors ${
                            isDarkMode 
                            ? 'bg-dark-bg text-white placeholder-gray-600' 
                            : 'bg-stone-50 text-stone-800 placeholder-stone-400'
                        }`}
                        autoFocus
                    />
                </div>
            )}
        </div>

        {error && (
            <div className="px-6 pb-2">
                <div className="text-red-500 text-xs text-center font-medium bg-red-500/10 py-2 rounded-xl">
                    {error}
                </div>
            </div>
        )}

        {/* Footer */}
        <div className={`p-6 pt-2 ${isDarkMode ? 'bg-dark-card' : 'bg-white'}`}>
            <Button 
                onClick={handleSubmit} 
                isLoading={isLoading} 
                className={`w-full py-4 text-lg rounded-2xl ${isDarkMode ? 'shadow-none' : ''}`}
            >
                Log Meal
            </Button>
        </div>
      </div>
    </div>
  );
};