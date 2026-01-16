
import React, { useState, useCallback } from 'react';
import { GameGenre, Intensity, Flavor, GeneratedSnack } from './types';
import * as gemini from './services/geminiService';
import Button from './components/Button';
import { 
  Gamepad2, 
  UtensilsCrossed, 
  Flame, 
  Volume2, 
  ChevronRight, 
  Dices,
  Info,
  CheckCircle2
} from 'lucide-react';

const GENRES: GameGenre[] = ['FPS', 'RPG', 'Cozy', 'Rhythm', 'Horror', 'Strategy'];
const INTENSITIES: Intensity[] = ['Casual', 'Hardcore', 'Competitive'];
const FLAVORS: Flavor[] = ['Sweet', 'Savory', 'Spicy'];

const App: React.FC = () => {
  const [genre, setGenre] = useState<GameGenre>('FPS');
  const [intensity, setIntensity] = useState<Intensity>('Casual');
  const [flavor, setFlavor] = useState<Flavor>('Savory');
  const [isLoading, setIsLoading] = useState(false);
  const [snack, setSnack] = useState<GeneratedSnack | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handleGenerate = async () => {
    setIsLoading(true);
    setSnack(null);
    try {
      const recipe = await gemini.generateSnackRecipe(genre, intensity, flavor);
      
      // Parallelize image and audio generation for speed
      const [imageUrl, audioData] = await Promise.all([
        gemini.generateSnackImage(recipe),
        gemini.generateSnackAudio(recipe)
      ]);

      setSnack({ recipe, imageUrl, audioData });
    } catch (error) {
      console.error("Failed to cook snack:", error);
      alert("The kitchen caught fire! (API Error). Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const playAudio = async () => {
    if (!snack?.audioData || isPlayingAudio) return;

    try {
      setIsPlayingAudio(true);
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const decoded = gemini.decodeBase64(snack.audioData);
      const buffer = await gemini.decodeAudioData(decoded, audioCtx, 24000, 1);
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtx.destination);
      source.onended = () => setIsPlayingAudio(false);
      source.start();
    } catch (err) {
      console.error("Audio playback error:", err);
      setIsPlayingAudio(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 overflow-x-hidden">
      {/* Header */}
      <header className="p-6 md:p-10 flex flex-col items-center">
        <div className="flex items-center gap-3 mb-2">
          <UtensilsCrossed className="text-teal-400 w-8 h-8" />
          <h1 className="text-4xl md:text-5xl font-gaming font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-teal-400 neon-text">
            GAME SNACK BITE
          </h1>
        </div>
        <p className="text-slate-400 max-w-md text-center">
          Power up your play with AI-crafted recipes tailored to your gaming style.
        </p>
      </header>

      <main className="max-w-6xl mx-auto px-6 grid md:grid-cols-[1fr,1.5fr] gap-10">
        
        {/* Controls Sidebar */}
        <section className="space-y-8">
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-6 border-b border-slate-700 pb-3">
              <Gamepad2 className="text-violet-400" />
              <h2 className="font-gaming text-xl uppercase tracking-widest text-violet-400">Settings</h2>
            </div>

            {/* Genre Picker */}
            <div className="mb-6">
              <label className="block text-xs font-gaming text-slate-500 uppercase mb-3 tracking-widest">Select Genre</label>
              <div className="grid grid-cols-2 gap-2">
                {GENRES.map((g) => (
                  <button
                    key={g}
                    onClick={() => setGenre(g)}
                    className={`px-3 py-2 rounded-lg text-sm transition-all ${
                      genre === g 
                      ? 'bg-violet-600 text-white ring-2 ring-violet-500' 
                      : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Intensity Picker */}
            <div className="mb-6">
              <label className="block text-xs font-gaming text-slate-500 uppercase mb-3 tracking-widest">Intensity</label>
              <div className="flex gap-2">
                {INTENSITIES.map((i) => (
                  <button
                    key={i}
                    onClick={() => setIntensity(i)}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm transition-all ${
                      intensity === i 
                      ? 'bg-teal-500 text-slate-900 font-bold' 
                      : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </div>

            {/* Flavor Picker */}
            <div className="mb-8">
              <label className="block text-xs font-gaming text-slate-500 uppercase mb-3 tracking-widest">Profile</label>
              <div className="flex gap-2">
                {FLAVORS.map((f) => (
                  <button
                    key={f}
                    onClick={() => setFlavor(f)}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm transition-all ${
                      flavor === f 
                      ? 'bg-pink-500 text-white font-bold' 
                      : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <Button 
              className="w-full py-4 text-lg" 
              onClick={handleGenerate} 
              isLoading={isLoading}
            >
              {isLoading ? 'COOKING BITE...' : <><Dices className="w-5 h-5" /> SPAWN SNACK</>}
            </Button>
          </div>

          <div className="bg-violet-900/10 p-4 rounded-xl border border-violet-500/20 flex gap-3">
            <Info className="text-violet-400 shrink-0" />
            <p className="text-sm text-violet-300/80 leading-relaxed italic">
              "Did you know? Rhythm gamers prefer snacks that crunch in time with the beat. We take that seriously."
            </p>
          </div>
        </section>

        {/* Result Area */}
        <section className="min-h-[600px] flex flex-col">
          {snack ? (
            <div className="bg-slate-800/30 rounded-3xl border border-slate-700/50 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
              {/* Image Hero */}
              <div className="relative h-64 md:h-80 w-full overflow-hidden">
                {snack.imageUrl ? (
                  <img src={snack.imageUrl} alt={snack.recipe.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                    <UtensilsCrossed className="w-12 h-12 text-slate-700 animate-pulse" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                   <h3 className="text-3xl md:text-4xl font-gaming font-bold text-white mb-1 drop-shadow-md">
                    {snack.recipe.name}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="bg-violet-500/20 text-violet-300 px-2 py-1 rounded text-xs font-gaming uppercase tracking-tighter border border-violet-500/30">
                      {genre} CLASS
                    </span>
                    <span className="bg-teal-500/20 text-teal-300 px-2 py-1 rounded text-xs font-gaming uppercase tracking-tighter border border-teal-500/30">
                      {intensity} XP
                    </span>
                  </div>
                </div>
                {snack.audioData && (
                  <button 
                    onClick={playAudio}
                    disabled={isPlayingAudio}
                    className="absolute top-6 right-6 p-4 bg-white/10 backdrop-blur-md rounded-full border border-white/20 hover:bg-white/20 transition-all text-white group disabled:opacity-50"
                  >
                    <Volume2 className={`w-6 h-6 ${isPlayingAudio ? 'animate-pulse text-teal-400' : 'group-hover:scale-110'}`} />
                  </button>
                )}
              </div>

              {/* Recipe Details */}
              <div className="p-8 space-y-8">
                <div>
                  <h4 className="text-xs font-gaming text-teal-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                    <Flame className="w-4 h-4" /> Gaming Utility
                  </h4>
                  <p className="text-slate-300 text-lg leading-relaxed font-semibold italic">
                    "{snack.recipe.gamingUtility}"
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h4 className="text-xs font-gaming text-slate-500 uppercase tracking-widest border-b border-slate-700 pb-2">Inventory</h4>
                    <ul className="space-y-2">
                      {snack.recipe.ingredients.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-slate-300 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-gaming text-slate-500 uppercase tracking-widest border-b border-slate-700 pb-2">Quest Log (Instructions)</h4>
                    <ol className="space-y-4">
                      {snack.recipe.instructions.map((step, idx) => (
                        <li key={idx} className="flex gap-4 group">
                          <span className="flex-none w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-gaming text-slate-400 group-hover:bg-violet-600 group-hover:text-white transition-colors">
                            {idx + 1}
                          </span>
                          <p className="text-sm text-slate-300 leading-relaxed pt-0.5">{step}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-10 border-2 border-dashed border-slate-700/50 rounded-3xl">
              <div className="relative mb-6">
                <UtensilsCrossed className="w-20 h-20 text-slate-700 opacity-50" />
                {isLoading && (
                   <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-24 h-24 border-b-4 border-violet-500 rounded-full animate-spin" />
                  </div>
                )}
              </div>
              <h3 className="text-2xl font-gaming text-slate-500 mb-2">No Loot Spawned</h3>
              <p className="text-slate-600 max-w-sm">
                Pick your class and hit "Spawn Snack" to generate a custom gaming bite.
              </p>
            </div>
          )}
        </section>
      </main>

      {/* Floating CTA for Mobile */}
      {!isLoading && !snack && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 md:hidden">
          <Button 
            variant="primary" 
            className="shadow-2xl px-12 py-4" 
            onClick={handleGenerate}
          >
            SPAWN NOW
          </Button>
        </div>
      )}

      {/* Footer Decoration */}
      <