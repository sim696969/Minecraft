import React, { useState } from 'react';
import { useStore } from '../store';
import { TEXTURES, BLOCKS, BlockType } from '../types';
import { generateStructureFromPrompt } from '../services/geminiService';
import { Loader2, Send, Terminal, Save, RotateCcw, Box } from 'lucide-react';
import clsx from 'clsx';

export const UI = () => {
  const { texture, setTexture, saveWorld, resetWorld, generateStructure, loadWorld } = useStore();
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAi, setShowAi] = useState(false);

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setIsGenerating(true);
    // Generate 5 blocks in front of player (roughly)
    // In a real app we'd get actual player pos, for now we spawn at 0, 5, 0 offset
    const structure = await generateStructureFromPrompt(aiPrompt, [0, 5, 0]);
    if (structure.length > 0) {
        generateStructure(structure);
        setAiPrompt('');
        setShowAi(false);
    }
    setIsGenerating(false);
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4">
      {/* Top Bar */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div className="bg-black/50 backdrop-blur text-white p-4 rounded-lg border border-white/20 shadow-xl max-w-md">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Box className="text-blue-400" /> VoxelVerse AI
          </h1>
          <p className="text-sm text-gray-300 mt-1">
            WASD to Move | Space to Jump | Click to Place | Alt+Click to Break
          </p>
          <div className="flex gap-2 mt-3">
             <button onClick={saveWorld} className="px-3 py-1 bg-green-600/80 hover:bg-green-600 rounded text-xs flex items-center gap-1 transition-colors">
                <Save size={14} /> Save
             </button>
             <button onClick={loadWorld} className="px-3 py-1 bg-blue-600/80 hover:bg-blue-600 rounded text-xs flex items-center gap-1 transition-colors">
                Load
             </button>
             <button onClick={resetWorld} className="px-3 py-1 bg-red-600/80 hover:bg-red-600 rounded text-xs flex items-center gap-1 transition-colors">
                <RotateCcw size={14} /> Reset
             </button>
          </div>
        </div>

        {/* AI Architect Panel */}
        <div className="flex flex-col items-end gap-2">
            <button 
                onClick={() => setShowAi(!showAi)}
                className="pointer-events-auto bg-purple-600 hover:bg-purple-700 text-white p-2 rounded-full shadow-lg transition-all"
            >
                <Terminal size={24} />
            </button>
            
            {showAi && (
                <div className="bg-black/80 backdrop-blur p-4 rounded-lg border border-purple-500/50 w-80 pointer-events-auto animate-in fade-in slide-in-from-right-10 duration-200">
                    <h3 className="text-purple-300 font-bold mb-2 text-sm uppercase tracking-wider">AI Architect</h3>
                    <p className="text-xs text-gray-400 mb-3">Ask Gemini to build structures for you.</p>
                    <form onSubmit={handleAiSubmit} className="flex gap-2">
                        <input 
                            type="text" 
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            placeholder="e.g. 'Build a small gold pyramid'"
                            className="bg-gray-800 text-white text-sm rounded px-3 py-2 flex-1 outline-none focus:ring-2 ring-purple-500"
                        />
                        <button 
                            type="submit" 
                            disabled={isGenerating}
                            className="bg-purple-600 text-white p-2 rounded hover:bg-purple-700 disabled:opacity-50"
                        >
                            {isGenerating ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
                        </button>
                    </form>
                </div>
            )}
        </div>
      </div>

      {/* Crosshair (Center) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="w-1 h-1 bg-white rounded-full shadow-[0_0_4px_black]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 border border-white/40 rounded-full" />
      </div>

      {/* Hotbar (Bottom) */}
      <div className="pointer-events-auto self-center mb-6 bg-black/50 backdrop-blur p-2 rounded-xl border border-white/10 flex gap-2 overflow-x-auto max-w-full">
        {BLOCKS.map((t) => (
          <button
            key={t}
            onClick={() => setTexture(t)}
            className={clsx(
              "w-12 h-12 rounded-lg border-2 transition-all flex items-center justify-center relative group",
              texture === t ? "border-white scale-110 z-10 shadow-lg" : "border-transparent opacity-70 hover:opacity-100 hover:scale-105"
            )}
            style={{ backgroundColor: TEXTURES[t] }}
            title={t}
          >
             <span className="sr-only">{t}</span>
             <span className="absolute -top-8 bg-black/80 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                {t.charAt(0).toUpperCase() + t.slice(1)}
             </span>
          </button>
        ))}
      </div>
    </div>
  );
};
