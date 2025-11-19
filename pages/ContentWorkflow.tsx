
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { generateScript, translateScript, generateScenes, simulateTTS, simulateImageGen, simulateVideoRendering } from '../services/geminiService';
import { AppStep, Scene } from '../types';
import { ArrowLeft, CheckCircle, Loader2, FileText, Languages, Clapperboard, Mic, Image as ImageIcon, Video, ChevronRight, FileStack, AlignLeft } from 'lucide-react';

const Workflow: React.FC = () => {
  const { contentId } = useParams<{ contentId: string }>();
  const navigate = useNavigate();
  const { contents, getChannel, getStructure, updateContent } = useApp();
  
  const content = contents.find(c => c.id === contentId);
  const channel = content ? getChannel(content.channelId) : undefined;
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Local state for edits before saving/proceeding
  const [scriptEdit, setScriptEdit] = useState('');
  const [translationEdit, setTranslationEdit] = useState('');
  const [scenesEdit, setScenesEdit] = useState<Scene[]>([]);

  // Initialize local state when content loads
  useEffect(() => {
    if (content) {
      setScriptEdit(content.originalScript || '');
      setTranslationEdit(content.translatedScript || '');
      setScenesEdit(content.scenes || []);
    }
  }, [content]);

  // Refs for auto-scrolling to bottom of logs/content
  const contentEndRef = useRef<HTMLDivElement>(null);

  if (!content || !channel) return <div className="text-white p-8">Project not found.</div>;

  const currentStep = content.currentStep;

  // Resolve structure if it exists
  const activeStructure = channel.defaultStructureId ? getStructure(channel.defaultStructureId) : undefined;

  // Helpers
  const getWordCount = (text: string) => {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  };

  // --- Handlers ---

  const handleGenerateScript = async () => {
    setLoading(true);
    setError(null);
    try {
      // Pass structure content if available
      const structureText = activeStructure ? activeStructure.content : undefined;
      // Pass additional instructions if available
      const instructions = channel.additionalInstructions;
      
      const script = await generateScript(content.topic, channel.style, structureText, instructions);
      
      updateContent(content.id, { 
        originalScript: script, 
        currentStep: AppStep.TRANSLATION,
        status: 'scripting'
      });
    } catch (e) {
      setError("Failed to generate script. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleTranslate = async () => {
    setLoading(true);
    setError(null);
    try {
      // Use edited script if modified
      const src = scriptEdit || content.originalScript || '';
      const translated = await translateScript(src, channel.targetLanguage);
      updateContent(content.id, { 
        originalScript: scriptEdit, // Save edits
        translatedScript: translated, 
        currentStep: AppStep.SCENES,
        status: 'translating'
      });
    } catch (e) {
      setError("Translation failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateScenes = async () => {
    setLoading(true);
    setError(null);
    try {
      const src = translationEdit || content.translatedScript || '';
      const scenes = await generateScenes(src, channel.style);
      updateContent(content.id, { 
        translatedScript: translationEdit, // Save edits
        scenes: scenes, 
        currentStep: AppStep.AUDIO,
        status: 'scening'
      });
    } catch (e) {
      setError("Scene generation failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAudio = async () => {
    setLoading(true);
    setError(null);
    try {
      // Save manual scene text edits first if any logic existed for that (skipped for brevity, assuming simple pass-through)
      const processedScenes = await simulateTTS(scenesEdit, channel.voiceId);
      updateContent(content.id, {
        scenes: processedScenes,
        currentStep: AppStep.IMAGES,
        status: 'assets'
      });
    } catch (e) {
      setError("Audio generation failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateImages = async () => {
    setLoading(true);
    setError(null);
    try {
      const processedScenes = await simulateImageGen(content.scenes || []);
      updateContent(content.id, {
        scenes: processedScenes,
        currentStep: AppStep.VIDEO,
        status: 'assets'
      });
    } catch (e) {
      setError("Image generation failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleRenderVideo = async () => {
    setLoading(true);
    setError(null);
    try {
      const url = await simulateVideoRendering();
      updateContent(content.id, {
        finalVideoUrl: url,
        currentStep: AppStep.VIDEO, // Stay on last step but mark complete
        status: 'completed'
      });
    } catch (e) {
      setError("Rendering failed.");
    } finally {
      setLoading(false);
    }
  };

  // --- UI Components ---

  const StepIcon = ({ step, icon: Icon }: { step: AppStep, icon: any }) => {
    const isCompleted = currentStep > step || (currentStep === step && content.status === 'completed');
    const isCurrent = currentStep === step && content.status !== 'completed';

    return (
      <div className={`flex flex-col items-center gap-2 relative z-10`}>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all border-2 
          ${isCompleted ? 'bg-green-500 border-green-500 text-white' : 
            isCurrent ? 'bg-brand-600 border-brand-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]' : 
            'bg-slate-800 border-slate-600 text-slate-500'}`}>
          {isCompleted ? <CheckCircle size={20} /> : <Icon size={20} />}
        </div>
        <span className={`text-xs font-medium ${isCurrent ? 'text-brand-400' : 'text-slate-500'}`}>
          {AppStep[step]}
        </span>
      </div>
    );
  };

  const ProgressBar = () => (
    <div className="relative flex justify-between items-center mb-12 px-4">
      {/* Connecting Line */}
      <div className="absolute left-0 top-5 w-full h-0.5 bg-slate-700 -z-0"></div>
      <div 
        className="absolute left-0 top-5 h-0.5 bg-green-500 -z-0 transition-all duration-500" 
        style={{ width: `${((currentStep - 1) / 5) * 100}%` }}
      ></div>

      <StepIcon step={AppStep.TOPIC} icon={FileText} />
      <StepIcon step={AppStep.TRANSLATION} icon={Languages} />
      <StepIcon step={AppStep.SCENES} icon={Clapperboard} />
      <StepIcon step={AppStep.AUDIO} icon={Mic} />
      <StepIcon step={AppStep.IMAGES} icon={ImageIcon} />
      <StepIcon step={AppStep.VIDEO} icon={Video} />
    </div>
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link to={`/channels/${channel.id}`} className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            Workflow: {content.topic}
            <span className="px-2 py-0.5 rounded text-xs bg-slate-700 text-slate-300 font-normal border border-slate-600">
              {channel.name}
            </span>
          </h1>
        </div>
      </div>

      <ProgressBar />

      {/* Main Work Area */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden min-h-[500px] flex flex-col">
        
        {/* Step 1: Topic & Script Generation */}
        {currentStep === AppStep.TOPIC && (
          <div className="p-8 flex flex-col h-full justify-center items-center text-center space-y-6">
            <div className="w-20 h-20 bg-brand-900/50 rounded-full flex items-center justify-center text-brand-400 mb-4">
              <FileText size={40} />
            </div>
            <h2 className="text-2xl font-bold text-white">Step 1: Generate Script</h2>
            
            <div className="text-slate-400 max-w-md space-y-2">
              <p>
                Topic: <span className="text-white font-medium">"{content.topic}"</span>
              </p>
              <p>
                Style: <span className="text-white font-medium">{channel.style.substring(0, 30)}...</span>
              </p>
              {activeStructure ? (
                <div className="flex items-center justify-center gap-2 text-green-400 text-sm bg-green-900/20 py-1 px-3 rounded-full border border-green-800/50 w-fit mx-auto mt-2">
                  <FileStack size={14} />
                  Using Structure: <strong>{activeStructure.name}</strong>
                </div>
              ) : (
                <p className="text-xs text-slate-500">No specific structure selected (AI Default).</p>
              )}
              {channel.additionalInstructions && (
                <div className="text-xs text-brand-300 mt-2 italic max-w-xs mx-auto">
                  "Includes additional custom instructions"
                </div>
              )}
            </div>

            <button 
              onClick={handleGenerateScript}
              disabled={loading}
              className="bg-brand-600 hover:bg-brand-700 disabled:bg-brand-800 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 text-lg shadow-lg shadow-brand-900/20"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Video />}
              Generate Script
            </button>
          </div>
        )}

        {/* Step 2: Review & Translate */}
        {currentStep === AppStep.TRANSLATION && (
          <div className="p-6 flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-white">Step 2: Review & Translate</h2>
              <span className="text-sm text-slate-400">Target: {channel.targetLanguage}</span>
            </div>
            <div className="flex-1 bg-slate-900 rounded-lg p-4 border border-slate-700 mb-6 overflow-hidden flex flex-col">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs text-slate-500 uppercase font-bold tracking-wider">Generated Script (Editable)</label>
                <div className="flex items-center gap-1 text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded">
                  <AlignLeft size={12} />
                  Words: {getWordCount(scriptEdit)}
                </div>
              </div>
              <textarea 
                className="flex-1 bg-transparent text-slate-200 focus:outline-none resize-none font-mono text-sm leading-relaxed custom-scrollbar"
                value={scriptEdit}
                onChange={(e) => setScriptEdit(e.target.value)}
              />
            </div>
            <div className="flex justify-end">
               <button 
                onClick={handleTranslate}
                disabled={loading}
                className="bg-brand-600 hover:bg-brand-700 disabled:bg-slate-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Languages />}
                Approve & Translate
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Review Translation & Create Scenes */}
        {currentStep === AppStep.SCENES && (
          <div className="p-6 flex flex-col h-full">
             <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-white">Step 3: Review Translation</h2>
            </div>
            <div className="grid grid-cols-2 gap-6 flex-1 mb-6 min-h-0">
              <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700 overflow-auto custom-scrollbar flex flex-col">
                 <div className="flex justify-between items-center mb-2">
                   <label className="text-xs text-slate-500 block uppercase font-bold">Original</label>
                   <span className="text-xs text-slate-500">{getWordCount(content.originalScript || '')} words</span>
                 </div>
                 <p className="text-slate-400 text-sm whitespace-pre-wrap">{content.originalScript}</p>
              </div>
              <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 flex flex-col">
                 <div className="flex justify-between items-center mb-2">
                   <label className="text-xs text-brand-400 block uppercase font-bold">Translated (Editable)</label>
                   <div className="flex items-center gap-1 text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded">
                      <AlignLeft size={12} />
                      Words: {getWordCount(translationEdit)}
                    </div>
                 </div>
                 <textarea 
                  className="flex-1 bg-transparent text-white focus:outline-none resize-none font-mono text-sm leading-relaxed custom-scrollbar"
                  value={translationEdit}
                  onChange={(e) => setTranslationEdit(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end">
               <button 
                onClick={handleGenerateScenes}
                disabled={loading}
                className="bg-brand-600 hover:bg-brand-700 disabled:bg-slate-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Clapperboard />}
                Generate Scenes
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Review Scenes & Generate Audio */}
        {currentStep === AppStep.AUDIO && (
          <div className="p-6 flex flex-col h-full">
            <h2 className="text-xl font-bold text-white mb-4">Step 4: Scene Breakdown & Audio</h2>
            <div className="flex-1 overflow-auto space-y-4 mb-6 pr-2 custom-scrollbar">
              {scenesEdit.map((scene, idx) => (
                <div key={scene.id} className="bg-slate-900 border border-slate-700 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-xs font-bold text-brand-500">SCENE {idx + 1}</span>
                  </div>
                  <p className="text-white mb-3">{scene.narrative}</p>
                  <div className="bg-slate-950 p-3 rounded border border-slate-800">
                    <span className="text-xs text-slate-500 uppercase font-bold block mb-1">Visual Prompt</span>
                    <p className="text-slate-400 text-sm italic">{scene.visualPrompt}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
               <button 
                onClick={handleGenerateAudio}
                disabled={loading}
                className="bg-brand-600 hover:bg-brand-700 disabled:bg-slate-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Mic />}
                Generate TTS Audio
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Review Audio & Generate Images */}
        {currentStep === AppStep.IMAGES && (
          <div className="p-6 flex flex-col h-full">
            <h2 className="text-xl font-bold text-white mb-4">Step 5: Audio Ready - Generate Visuals</h2>
             <div className="flex-1 overflow-auto space-y-4 mb-6 pr-2 custom-scrollbar">
              {scenesEdit.map((scene, idx) => (
                <div key={scene.id} className="bg-slate-900 border border-slate-700 rounded-lg p-4 flex gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-bold text-brand-500 mb-1 block">SCENE {idx + 1}</span>
                    <p className="text-white text-sm mb-2">{scene.narrative}</p>
                    <div className="flex items-center gap-2 text-xs text-green-400 bg-green-900/20 px-2 py-1 rounded w-fit">
                      <Mic size={12} />
                      Audio Generated ({scene.duration?.toFixed(1)}s)
                    </div>
                  </div>
                  <div className="w-1/3 bg-slate-950 border border-slate-800 rounded flex items-center justify-center text-slate-600">
                    <div className="text-center p-4">
                      <ImageIcon className="mx-auto mb-2 opacity-50" />
                      <span className="text-xs">Waiting for Image</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
               <button 
                onClick={handleGenerateImages}
                disabled={loading}
                className="bg-brand-600 hover:bg-brand-700 disabled:bg-slate-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" /> : <ImageIcon />}
                Generate Images
              </button>
            </div>
          </div>
        )}

        {/* Step 6: Final Review & Render */}
        {currentStep === AppStep.VIDEO && (
          <div className="p-6 flex flex-col h-full">
            <h2 className="text-xl font-bold text-white mb-4">
              {content.status === 'completed' ? 'Project Completed' : 'Step 6: Final Assembly'}
            </h2>
            
            <div className="flex-1 overflow-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6 pr-2 custom-scrollbar">
              {scenesEdit.map((scene, idx) => (
                <div key={scene.id} className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden relative group">
                  <img src={scene.imageUrl} alt={`Scene ${idx}`} className="w-full h-32 object-cover" />
                  <div className="p-3">
                    <span className="text-xs font-bold text-brand-500 block mb-1">SCENE {idx + 1}</span>
                    <p className="text-slate-300 text-xs line-clamp-3">{scene.narrative}</p>
                  </div>
                  <div className="absolute top-2 right-2 bg-black/70 rounded px-1.5 py-0.5 text-[10px] text-white flex items-center gap-1">
                    <Mic size={10} />
                    {scene.duration?.toFixed(1)}s
                  </div>
                </div>
              ))}
            </div>

            {content.status === 'completed' ? (
              <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-6 flex flex-col items-center text-center">
                <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">Video Rendered Successfully!</h3>
                <p className="text-slate-400 mb-6">Your video is ready for download or upload.</p>
                <div className="flex gap-4">
                   <button className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-2 rounded-lg font-medium">
                    Download MP4
                  </button>
                  <button onClick={() => navigate('/channels')} className="text-slate-400 hover:text-white px-6 py-2">
                    Back to Dashboard
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex justify-end">
                 <button 
                  onClick={handleRenderVideo}
                  disabled={loading}
                  className="bg-brand-600 hover:bg-brand-700 disabled:bg-slate-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2"
                >
                  {loading ? <Loader2 className="animate-spin" /> : <Video />}
                  Render Final Video
                </button>
              </div>
            )}
          </div>
        )}
        
        {/* Error Banner */}
        {error && (
          <div className="bg-red-900/50 border-t border-red-500/50 p-4 text-red-200 text-sm text-center">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default Workflow;
