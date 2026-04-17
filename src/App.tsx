/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Upload, 
  Search, 
  ShieldAlert, 
  ArrowRightCircle, 
  Lightbulb, 
  Smartphone, 
  RefreshCw,
  XCircle,
  CheckCircle2,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Types for structured AI response
interface ResponseData {
  explanation: string;
  steps: string[];
  warnings: string[];
  helpfulTip: string;
  context: string;
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResponseData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const analyzeScreen = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);

    try {
      const base64Data = image.split(',')[1];
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            {
              text: `You are SnapGuide AI, a patient and friendly assistant for senior citizens. 
              Analyze this smartphone screenshot and provide help in a simple, non-technical way.
              
              Follow this JSON schema strictly:
              {
                "explanation": "A very simple description of what is on the screen.",
                "steps": ["Step 1 in clear language", "Step 2", "..."],
                "warnings": ["Identify any scams, suspicious links, or privacy risks. If none, leave empty."],
                "helpfulTip": "A reassuring tip to build confidence.",
                "context": "Briefly identify the app or screen type (e.g., WhatsApp chat, PayPal payment)."
              }
              
              Rules:
              - Use large, easy-to-read words.
              - Avoid technical jargon (e.g., instead of 'UI element', say 'button').
              - Be reassuring: 'You are doing great' or 'It is safe to continue'.
              - If it looks like a scam, provide a strong, clear warning.`
            },
            {
              inlineData: {
                mimeType: "image/png",
                data: base64Data
              }
            }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              explanation: { type: Type.STRING },
              steps: { type: Type.ARRAY, items: { type: Type.STRING } },
              warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
              helpfulTip: { type: Type.STRING },
              context: { type: Type.STRING }
            },
            required: ["explanation", "steps", "warnings", "helpfulTip", "context"]
          }
        }
      });

      const textOutput = response.text;
      if (textOutput) {
        setResult(JSON.parse(textOutput));
      } else {
        throw new Error("I couldn't understand this screen. Please try another picture.");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please check your internet and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream font-sans text-ink pb-20">
      {/* Header */}
      <header className="bg-white border-b-2 border-[#EAE8E4] py-8 px-8 md:px-12 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-trust-blue p-2.5 rounded-[10px] text-white flex items-center justify-center w-10 h-10 text-xl">
              🔍
            </div>
            <div>
              <h1 id="app-title" className="text-3xl font-extrabold text-trust-blue tracking-tight">SnapGuide AI</h1>
              <p className="text-slate-500 font-medium hidden sm:block">Senior Assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="hidden md:block px-6 py-3 bg-white border-2 border-sage rounded-[50px] font-semibold text-lg text-sage hover:bg-slate-50 transition-colors">
              Help / Instructions
            </button>
            {image && (
              <button 
                onClick={reset}
                className="p-3 text-slate-400 hover:text-red-500 transition-colors"
                aria-label="Start over"
              >
                <RefreshCw size={28} />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 md:px-12 pt-10">
        <AnimatePresence mode="wait">
          {!image ? (
            /* Phase 1: Upload */
            <motion.div 
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-10"
            >
              <div className="max-w-3xl mx-auto space-y-8">
                <div className="bg-white border-4 border-dashed border-[#EAE8E4] rounded-[32px] p-16 text-center space-y-8 shadow-sm">
                  <div className="mx-auto bg-cream w-24 h-24 rounded-full flex items-center justify-center shadow-md text-trust-blue border-2 border-[#EAE8E4]">
                    <Upload size={44} />
                  </div>
                  <div className="space-y-3">
                    <h2 className="text-3xl font-bold">Hello! Ready to start?</h2>
                    <p className="text-xl text-slate-600 max-w-sm mx-auto font-medium">
                      Take a picture (screenshot) of your phone screen and upload it here.
                    </p>
                  </div>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-trust-blue hover:bg-blue-700 text-white px-10 py-6 rounded-[20px] text-2xl font-bold shadow-xl transition-all active:scale-95 flex items-center gap-3 mx-auto"
                  >
                    Pick a Picture
                  </button>
                  <input 
                    type="file" 
                    hidden 
                    ref={fileInputRef} 
                    accept="image/*" 
                    onChange={handleImageUpload}
                  />
                  
                  <p className="text-sm text-slate-500 font-bold pt-4 uppercase tracking-wider">
                    Not sure how to take a screenshot? <br/>
                    <span className="text-trust-blue underline decoration-2 underline-offset-4">Press Power and Volume Down together.</span>
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white p-8 rounded-[24px] border border-[#EAE8E4] shadow-sm flex gap-5">
                    <div className="text-sage"><ShieldAlert size={36} /></div>
                    <p className="text-lg font-bold text-slate-700 leading-tight">We keep you safe from tricky links and scams.</p>
                  </div>
                  <div className="bg-white p-8 rounded-[24px] border border-[#EAE8E4] shadow-sm flex gap-5">
                    <div className="text-sage"><Info size={36} /></div>
                    <p className="text-lg font-bold text-slate-700 leading-tight">Simple instructions that are easy for anyone to follow.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* Phase 2: Preview & Results */
            <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-10">
              {/* Left Column: Screenshot Preview */}
              <motion.section 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div className="font-bold text-lg text-[#888] uppercase tracking-[1px]">Your Uploaded Image</div>
                <div className="bg-[#DEDCD8] border-[8px] border-[#EAE8E4] rounded-[32px] overflow-hidden relative shadow-md">
                  <div className="aspect-[9/16] bg-slate-900 flex justify-center items-center">
                    <img 
                      src={image} 
                      alt="Phone screen" 
                      className="h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                    {!result && !loading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 p-4">
                        <button 
                          onClick={analyzeScreen}
                          className="bg-trust-blue text-white w-full py-5 rounded-[20px] text-xl font-bold shadow-2xl flex items-center justify-center gap-3 hover:bg-blue-700 transition-all border-2 border-white/20"
                        >
                          <Search size={28} /> Explain Screen
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                {!loading && !result && (
                  <button 
                    onClick={reset}
                    className="w-full py-4 text-sage font-bold text-lg border-2 border-sage rounded-[50px] hover:bg-white transition-colors"
                  >
                    Use Different Picture
                  </button>
                )}
              </motion.section>

              {/* Right Column: Analysis */}
              <motion.section 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div className="font-bold text-lg text-[#888] uppercase tracking-[1px]">AI Explanation</div>
                
                <AnimatePresence mode="wait">
                  {loading && (
                    <motion.div 
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="bg-white rounded-[32px] p-16 border border-[#EAE8E4] shadow-lg text-center space-y-6"
                    >
                      <RefreshCw size={56} className="text-trust-blue animate-spin mx-auto" />
                      <div>
                        <h3 className="text-2xl font-bold">Checking your screen...</h3>
                        <p className="text-lg text-slate-500 font-medium pt-2">I am looking carefully to give you correct advice.</p>
                      </div>
                    </motion.div>
                  )}

                  {error && (
                    <motion.div 
                      key="error"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="bg-warning-bg border-2 border-warning-border p-8 rounded-[24px] flex gap-5 items-start"
                    >
                      <XCircle className="text-warning-border shrink-0" size={40} />
                      <div className="space-y-2">
                        <h3 className="text-2xl font-bold text-red-700">Oops! Something shared</h3>
                        <p className="text-lg text-red-600 font-medium">{error}</p>
                        <button 
                          onClick={analyzeScreen}
                          className="text-red-800 font-bold underline text-lg decoration-2"
                        >
                          Try Again
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {result && (
                    <motion.div 
                      key="result-content"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white rounded-[32px] p-10 border border-[#EAE8E4] shadow-[0_12px_40px_rgba(0,0,0,0.05)] space-y-10 mb-12"
                    >
                      {/* App Detection Badge */}
                      <div className="inline-block px-4 py-1.5 bg-[#EEF2FF] text-trust-blue rounded-[8px] text-sm font-bold uppercase tracking-wide">
                        APP DETECTED: {result.context}
                      </div>

                      {/* Warning Section */}
                      {result.warnings.length > 0 && (
                        <div className="bg-warning-bg border-2 border-warning-border p-6 rounded-[20px] flex gap-6 items-center">
                          <div className="text-4xl shrink-0">⚠️</div>
                          <div className="space-y-1">
                            <h3 className="text-2xl font-bold text-[#C53030]">Safety Warning</h3>
                            <ul className="space-y-1">
                              {result.warnings.map((warning, i) => (
                                <li key={i} className="text-lg text-[#742A2A] font-medium leading-tight">
                                  • {warning}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}

                      {/* Explanation Section */}
                      <div className="space-y-4">
                        <div className="text-2xl font-bold flex items-center gap-3">
                          <span className="text-3xl">📱</span> What is this?
                        </div>
                        <p className="text-xl text-[#444] leading-[1.6] font-medium pl-10 border-l-4 border-[#EEF2FF]">
                          {result.explanation}
                        </p>
                      </div>

                      {/* Steps Section */}
                      <div className="space-y-4">
                        <div className="text-2xl font-bold flex items-center gap-3">
                          <span className="text-3xl">👉</span> What should you do?
                        </div>
                        <div className="space-y-4 pl-6">
                          {result.steps.map((step, i) => (
                            <div key={i} className="relative pl-7 text-xl text-[#444] leading-[1.6] font-semibold">
                              <span className="absolute left-0 text-trust-blue">●</span>
                              {step}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Reassurance Footer */}
                      <div className="bg-[#F0F4FF] p-6 rounded-[20px] text-center font-medium italic text-trust-blue text-lg leading-relaxed border border-blue-50">
                        💡 "{result.helpfulTip}"
                      </div>
                      
                      <button 
                        onClick={reset}
                        className="w-full mt-6 bg-slate-100 hover:bg-slate-200 text-slate-600 py-5 rounded-[20px] text-xl font-bold transition-all border border-slate-200"
                      >
                        Help with another screen
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.section>
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Senior Help Support Box / Sticky Footer */}
      {result && (
        <footer className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-[#EAE8E4] p-5 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-20">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
             <div className="flex items-center gap-2 text-trust-blue font-bold text-lg">
                <CheckCircle2 size={24} /> <span>You're doing great! You can't break anything.</span>
             </div>
             <button 
              onClick={() => window.print()} 
              className="bg-sage px-6 py-2.5 rounded-[50px] font-bold text-white flex items-center gap-2 hover:bg-opacity-90 transition-all shadow-md"
             >
               Print Instructions
             </button>
          </div>
        </footer>
      )}
    </div>
  );
}
