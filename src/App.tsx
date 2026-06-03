import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  Plus,
  Heart,
  Brain,
  Award,
  Users,
  CheckCircle2,
  AlertCircle,
  TrendingDown,
  ChevronRight,
  ChevronLeft,
  PlayCircle,
  Share2,
  Bookmark,
  Calendar,
  Sparkles,
  Search,
  BookOpen,
  ArrowLeft,
  Check,
  Edit2,
  Trash2,
  CloudOff,
  CloudCheck,
  Info,
  Smartphone,
  Save,
  MessageSquare,
  Activity,
  Smile,
  CircleAlert,
  Sliders,
  Sparkle
} from 'lucide-react';

import { Child, ObservationEvent, EarlyAlert, ActivityGuide, AIAnalysisResult } from './types';
import { INITIAL_CHILDREN, INITIAL_OBSERVATIONS, ALERTS, ACTIVITIES } from './data';

export default function App() {
  // Screens: 'home' | 'record' | 'ai-understand' | 'profile-view' | 'early-alert' | 'activity-guide' | 'reports-view' | 'profile-settings'
  const [activeScreen, setActiveScreen] = useState<string>('home');
  const [children, setChildren] = useState<Child[]>(INITIAL_CHILDREN);
  const [observations, setObservations] = useState<Record<string, ObservationEvent[]>>(INITIAL_OBSERVATIONS);
  const [selectedChildId, setSelectedChildId] = useState<string>('riya');
  const [offline, setOffline] = useState<boolean>(true); // Starts offline as shown in screenshots

  // Observation state
  const [observationText, setObservationText] = useState<string>('');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isPhotoAdded, setIsPhotoAdded] = useState<boolean>(false);
  const [addedPhotoUrl, setAddedPhotoUrl] = useState<string | null>(null);

  // Filter state for home screen child grid
  // 'all' | 'On Track' | 'Monitor' | 'Needs Attention'
  const [childFilter, setChildFilter] = useState<string>('all');

  // AI analysis processing state
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<AIAnalysisResult | null>(null);

  // Edit action state for individual AI suggestions
  const [editingDomain, setEditingDomain] = useState<string | null>(null);
  const [editTextValue, setEditTextValue] = useState<string>('');

  // Active child for view details
  const activeChild = children.find(c => c.id === selectedChildId) || children[0];
  const activeObservations = observations[activeChild.id] || [];

  // Simulate or trigger audio input text
  const PRESET_OBSERVATIONS = [
    {
      text: "Riya ne blocks se tower banaya aur do doston ke saath share kiya",
      label: "Riya: Built block tower & shared with friends"
    },
    {
      text: "Aarav has successfully identified complex geometric shapes and drawn a perfect circle",
      label: "Aarav: Draw shapes & visual logic"
    },
    {
      text: "Rahul ran very fast during the sprint test and climbed safely up the platform ladder",
      label: "Rahul: Gross physical climbing run"
    },
    {
      text: "Priya listened silently to the story book, and repeated five new vocabulary words",
      label: "Priya: Attention to stories & word repeating"
    }
  ];

  // Micro-interaction: Play voice indicator simulator
  const handleSimulateVoice = (presetText: string) => {
    setIsRecording(true);
    setObservationText("");
    let currentIdx = 0;
    const words = presetText.split(" ");
    
    const interval = setInterval(() => {
      if (currentIdx < words.length) {
        setObservationText(prev => prev + (prev ? " " : "") + words[currentIdx]);
        currentIdx++;
      } else {
        clearInterval(interval);
        setIsRecording(false);
      }
    }, 180);
  };

  // Analyze observation action - calls server API
  const handleAnalyzeWithAI = async () => {
    if (!observationText.trim()) return;
    setIsAnalyzing(true);
    setActiveScreen('ai-understand');

    try {
      const response = await fetch('/api/analyze-observation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: observationText }),
      });

      if (!response.ok) {
        throw new Error("HTTP error " + response.status);
      }

      const data = await response.json();
      setAiAnalysisResult(data);
    } catch (err) {
      console.error("AI analysis call failed, using mock local extractor:", err);
      // Fallback is handled server-side too but if local network completely fails:
      setAiAnalysisResult({
        cognitive: { approved: true, confidence: 92, description: "Problem solving (built a block tower)" },
        socioEmotional: { approved: true, confidence: 88, description: "Sharing toys with classmates" },
        physical: { approved: true, confidence: 80, description: "Fine motor control (blocks building)" }
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Save Approved Observations after AI confirmation
  const handleConfirmAndSaveAIAnalysis = () => {
    if (!aiAnalysisResult) return;

    // Build the observation detail sentence based on what is approved
    const approvals: string[] = [];
    if (aiAnalysisResult.cognitive?.approved) approvals.push(`Cognitive: ${aiAnalysisResult.cognitive.description}`);
    if (aiAnalysisResult.socioEmotional?.approved) approvals.push(`Social: ${aiAnalysisResult.socioEmotional.description}`);
    if (aiAnalysisResult.physical?.approved) approvals.push(`Physical: ${aiAnalysisResult.physical.description}`);

    const newObservation: ObservationEvent = {
      id: "custom-" + Date.now(),
      date: new Date().toLocaleDateString('hi-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      type: "Observer Entry",
      title: "AI Assessed Observation",
      description: approvals.join(" | ") || observationText,
      icon: "Sparkles"
    };

    // Update observations history
    setObservations(prev => ({
      ...prev,
      [activeChild.id]: [newObservation, ...(prev[activeChild.id] || [])]
    }));

    // Dynamically update child growth score
    setChildren(prev => prev.map(c => {
      if (c.id === activeChild.id) {
        const milestones = { ...c.milestones };
        // Increase values if specific domains are approved
        if (aiAnalysisResult.cognitive?.approved && milestones.cognitive) {
          milestones.cognitive.score = Math.min(milestones.cognitive.score + 5, 100);
        }
        if (aiAnalysisResult.socioEmotional?.approved && milestones.social) {
          milestones.social.score = Math.min(milestones.social.score + 5, 100);
        }
        if (aiAnalysisResult.physical?.approved && milestones.physical) {
          milestones.physical.score = Math.min(milestones.physical.score + 5, 100);
        }
        return {
          ...c,
          milestones
        };
      }
      return c;
    }));

    // Reset observation states and direct to profile screen
    setObservationText("");
    setIsPhotoAdded(false);
    setAddedPhotoUrl(null);
    setActiveScreen('profile-view');
  };

  // Complete Suggested Activity (Language Naam Bolo Game) to resolve the alert
  const handleCompleteActivity = () => {
    // Elevate Riya's language score, resolve 'Needs Attention', change status to On Track
    setChildren(prev => prev.map(c => {
      if (c.id === 'riya') {
        return {
          ...c,
          status: 'On Track',
          milestones: {
            ...c.milestones,
            language: {
              score: 68, // Raised from 42%
              description: "Forms complete 4-word sentences comfortably",
              status: "On Track"
            }
          }
        };
      }
      return c;
    }));

    // Add a success history item to observations
    const progressObservation: ObservationEvent = {
      id: "activity-comp-" + Date.now(),
      date: "Today",
      type: "Drawing Skills",
      title: "Completed Naam Bolo Game 🎉",
      description: "Successfully carried out Name the Objects language exercises. Riya's sentence phrasing has significantly improved.",
      icon: "Award"
    };

    setObservations(prev => ({
      ...prev,
      riya: [progressObservation, ...(prev.riya || [])]
    }));

    alert("बधाई! Riya's Language development has been successfully completed and updated dynamically to On Track!");
    setActiveScreen('profile-view');
  };

  // Simulate Photo evidence attachment
  const handleAddPhotoEvidence = () => {
    setIsPhotoAdded(true);
    // Provide a cute mock preschool environment picture
    setAddedPhotoUrl("https://lh3.googleusercontent.com/aida-public/AB6AXuC_Cjxf9gapUikg3klMoO8AoFtK9i1EqdMQim4jBCufngr1yf0PY_t2EB5bLwKrbHV2NUr4wjJ6jd2xQT_NutcgP3gyvsx-u9UwkbPmXFAIa4NcLPnLd5YYcA1z4n7Sn7nYEpDHx2zA77wCGxRw7A8iVmiuSmLW4xzqcHoMlEfq0Ul0qDsuBOo-rlJgNhTZR0WxAcSQrknNgPNr6wTUM7CD6xFPnVpADs4HmjRSXlgumpCZYEgL9-oSGE4fC0ajsDA8SH7bYRj4K34");
  };

  // Count children statistics for the bento grids
  const totalChildrenCount = children.length;
  const onTrackCount = children.filter(c => c.status === 'On Track').length;
  const monitorCount = children.filter(c => c.status === 'Monitor').length;
  const attentionCount = children.filter(c => c.status === 'Needs Attention').length;

  // Filter children list to render on Home Grid
  const filteredChildren = children.filter(c => {
    if (childFilter === 'all') return true;
    return c.status === childFilter;
  });

  return (
    <div className="max-w-md mx-auto min-h-screen bg-background text-on-background relative flex flex-col shadow-2xl rounded-3xl overflow-hidden border border-surface-container-high pb-24">
      
      {/* GLOBAL BANAL HEADER FOR DEMO DEVICE DECORATION */}
      <div className="bg-primary/5 px-4 py-1.5 flex justify-between items-center text-[11px] font-mono border-b border-outline-variant/10 text-outline z-50">
        <div className="flex items-center gap-1">
          <Smartphone size={12} />
          <span>MOCK CONTAINER INSIGHTS</span>
        </div>
        <div className="flex items-center gap-2">
          <span>PORT: 3000</span>
          <span>DEV_ENV: LIVE</span>
        </div>
      </div>

      {/* TOP COMPANION HEADER */}
      <header className="bg-surface-container-lowest sticky top-0 px-5 h-16 flex justify-between items-center border-b border-surface-container-high/60 z-40 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-primary shadow-sm">
            <img 
              alt="Worker Profile" 
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDBnamIKmUCToCJ1yDp6Iw7G3-bG0oF_mRWFhdmFzDI1l0md5iMpx-reOzF89kh8Gh1awLGd-Idoa_-_8-NalyIHcAvrH0mkwx0Cl5PVkCL-it7nNqVA12Td7XlZSpUFwxpSHQkHAc6Ugk26fc2wyeWgGgMFVLTqI8c5cuO4SoIbU6k4uUQkB1HJlr8E1hh-fCBIPsN-4BEyuKluEf0l0M_DmCoNlBy1E6iMd5WLyx-ELF2XNN3ouBactxHpoP0iLu6EircdHdIUOw"
            />
          </div>
          <div>
            <h1 className="text-sm font-bold text-primary flex items-center gap-1">
              नमस्ते, Sunita Didi 🌸
            </h1>
            <p className="text-[10px] text-on-surface-variant font-medium">Ankur Growth Assistant</p>
          </div>
        </div>

        {/* Offline/Online toggle switch */}
        <button 
          onClick={() => setOffline(!offline)}
          className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs transition-all squishy-press shadow-sm border border-outline-variant/20 ${
            offline 
              ? 'bg-surface-container-high text-on-surface-variant' 
              : 'bg-primary-fixed text-primary font-semibold'
          }`}
          title="Toggle cloud sync mode"
        >
          {offline ? <CloudOff size={13} className="text-outline" /> : <Sparkles size={13} className="text-primary animate-pulse" />}
          <span>{offline ? 'Offline' : 'Online AI'}</span>
        </button>
      </header>

      {/* APP VIEWS SECTION */}
      <main className="p-4 flex-grow">
        <AnimatePresence mode="wait">
          
          {/* SCREEN 1: HOME SCREEN */}
          {activeScreen === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              {/* Daily Focus Recommendation banner */}
              <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-container to-primary p-4 text-on-primary-container shadow-md">
                <div className="absolute right-[-10px] top-[-10px] opacity-15">
                  <BookOpen size={100} strokeWidth={1} />
                </div>
                <div className="relative z-10 space-y-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase opacity-90 text-primary-fixed">
                    <Sparkle size={13} className="fill-current" />
                    <span>Today's Focus / आज का ध्यान</span>
                  </div>
                  <h2 className="text-lg font-bold leading-snug">
                    Observe how children build a block tower / आज देखें
                  </h2>
                  <button 
                    onClick={() => {
                      setSelectedChildId('riya');
                      setActiveScreen('activity-guide');
                    }}
                    className="bg-surface-container-lowest text-primary px-4 py-2 rounded-xl text-xs font-bold shadow hover:bg-neutral-50 transition-all squishy-press flex items-center gap-1.5"
                  >
                    <span>Get Tips / सुझाव ले</span>
                    <PlayCircle size={14} />
                  </button>
                </div>
              </section>

              {/* Bento Grid layout with filtering toggles */}
              <section className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <span className="text-[11px] font-bold text-outline tracking-wide uppercase">Insight Statistics</span>
                  {childFilter !== 'all' && (
                    <button 
                      onClick={() => setChildFilter('all')}
                      className="text-[10px] font-bold text-primary underline"
                    >
                      Clear Filter
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {/* Total children */}
                  <button
                    onClick={() => setChildFilter('all')}
                    className={`p-3.5 rounded-2xl flex flex-col justify-between text-left h-28 border transition-all ${
                      childFilter === 'all' 
                        ? 'bg-surface-container border-primary ring-2 ring-primary/25' 
                        : 'bg-surface-container-low border-surface-variant/40 hover:bg-surface-container-high'
                    }`}
                  >
                    <span className="text-xs font-semibold text-on-surface-variant">Total Children</span>
                    <span className="text-3xl font-extrabold text-on-surface">{totalChildrenCount}</span>
                  </button>

                  {/* On Track */}
                  <button
                    onClick={() => setChildFilter('On Track')}
                    className={`p-3.5 rounded-2xl flex flex-col justify-between text-left h-28 transition-all ${
                      childFilter === 'On Track' 
                        ? 'bg-primary-fixed border-primary ring-2 ring-primary/25 shadow-md' 
                        : 'bg-primary-container/10 border-primary-fixed/20 hover:bg-primary-container/20'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-xs font-semibold text-primary">On Track</span>
                      <span className="w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-primary/10"></span>
                    </div>
                    <span className="text-3xl font-extrabold text-primary">{onTrackCount}</span>
                  </button>

                  {/* Monitor */}
                  <button
                    onClick={() => setChildFilter('Monitor')}
                    className={`p-3.5 rounded-2xl flex flex-col justify-between text-left h-28 transition-all ${
                      childFilter === 'Monitor' 
                        ? 'bg-secondary-container border-secondary ring-2 ring-secondary/25 shadow-md' 
                        : 'bg-secondary-container/15 border-secondary/20 hover:bg-secondary-container/30'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-xs font-semibold text-secondary">Monitor</span>
                      <span className="w-2.5 h-2.5 rounded-full bg-secondary ring-4 ring-secondary/15"></span>
                    </div>
                    <span className="text-3xl font-extrabold text-secondary">{monitorCount}</span>
                  </button>

                  {/* Attention */}
                  <button
                    onClick={() => setChildFilter('Needs Attention')}
                    className={`p-3.5 rounded-2xl flex flex-col justify-between text-left h-28 transition-all ${
                      childFilter === 'Needs Attention' 
                        ? 'bg-error-container border-error ring-2 ring-error/25 shadow-md' 
                        : 'bg-error-container/20 border-error/20 hover:bg-error-container/30'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-xs font-semibold text-on-error-container">Attention</span>
                      <span className="w-2.5 h-2.5 rounded-full bg-error ring-4 ring-error/15"></span>
                    </div>
                    <span className="text-3xl font-extrabold text-[#ba1a1a]">{attentionCount}</span>
                  </button>
                </div>
              </section>

              {/* Children Title bar */}
              <section className="space-y-3 pt-1">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-bold text-on-surface">Children / बच्चे</h3>
                  <span className="text-[12px] font-semibold text-outline">
                    Showing {filteredChildren.length}
                  </span>
                </div>

                {/* Grid of Children cards (similar to lists) */}
                <div className="space-y-2.5">
                  {filteredChildren.map((child, index) => (
                    <motion.div
                      key={child.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => {
                        setSelectedChildId(child.id);
                        setActiveScreen('profile-view');
                      }}
                      className="p-3 bg-surface-container-lowest border border-outline-variant/20 rounded-2xl flex items-center gap-3.5 shadow-sm hover:shadow active:scale-[0.99] transition-all cursor-pointer"
                    >
                      <div className="relative">
                        <img 
                          alt={child.name} 
                          className="w-12 h-12 rounded-full object-cover border-2 border-surface-container"
                          src={child.avatar}
                        />
                        <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${
                          child.status === 'On Track' 
                            ? 'bg-primary' 
                            : child.status === 'Monitor' 
                              ? 'bg-secondary' 
                              : 'bg-error'
                        }`} />
                      </div>
                      <div className="flex-grow">
                        <p className="text-sm font-bold text-on-surface">{child.name}</p>
                        <p className="text-xs text-on-surface-variant font-medium flex items-center gap-1 mt-0.5">
                          <TrendingDown size={11} className="text-outline" />
                          <span>{child.lastCheckedLabel}</span>
                        </p>
                      </div>
                      <ChevronRight size={18} className="text-outline" />
                    </motion.div>
                  ))}
                </div>
              </section>
            </motion.div>
          )}

          {/* SCREEN 2: MICROPHONE / OBSERVATION RECORDER */}
          {activeScreen === 'record' && (
            <motion.div
              key="record"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-5"
            >
              {/* Back button */}
              <button 
                onClick={() => setActiveScreen('home')}
                className="flex items-center gap-1.5 text-primary text-sm font-bold mb-1 hover:underline"
              >
                <ArrowLeft size={16} />
                <span>होम पर जाएं (Back to Home)</span>
              </button>

              {/* Child selected info badge */}
              <section className="flex flex-col items-center p-3 bg-surface-container-low border border-outline-variant/30 rounded-2xl">
                <p className="text-[11px] font-bold tracking-wide uppercase text-outline mb-2">Selected Child for Observation</p>
                <div className="flex items-center gap-3">
                  <img 
                    className="w-11 h-11 rounded-full object-cover border-2 border-primary-fixed"
                    src={activeChild.avatar}
                    alt={activeChild.name}
                  />
                  <div>
                    <h4 className="text-sm font-bold">{activeChild.name}</h4>
                    <p className="text-xs text-on-surface-variant">ID: {activeChild.idLabel} | Age {activeChild.age}</p>
                  </div>
                </div>
                
                {/* Switch child selector */}
                <div className="flex gap-1.5 mt-3 pt-2.5 border-t border-outline-variant/20 w-full justify-center">
                  {children.map(c => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedChildId(c.id)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-semibold tracking-wide border transition-all ${
                        selectedChildId === c.id 
                          ? 'bg-primary text-white border-primary shadow-sm' 
                          : 'bg-surface-container-lowest text-on-surface border-outline-variant/30 hover:bg-neutral-50'
                      }`}
                    >
                      {c.name.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </section>

              {/* Simulated microphone centerpiece */}
              <section className="flex flex-col items-center justify-center py-4 space-y-4">
                {/* Simulated Audio levels if active */}
                {isRecording ? (
                  <div className="flex items-center justify-center gap-1.5 h-10">
                    <span className="w-1 bg-primary rounded animate-pulse h-4" />
                    <span className="w-1 bg-primary rounded animate-pulse h-8" style={{ animationDelay: '0.2s' }} />
                    <span className="w-1 bg-primary rounded animate-pulse h-6" style={{ animationDelay: '0.4s' }} />
                    <span className="w-1 bg-primary rounded animate-pulse h-10" style={{ animationDelay: '0.1s' }} />
                    <span className="w-1 bg-primary rounded animate-pulse h-5" style={{ animationDelay: '0.3s' }} />
                    <span className="w-1 bg-primary rounded animate-pulse h-3" style={{ animationDelay: '0.5s' }} />
                  </div>
                ) : (
                  <div className="h-10 flex items-center text-xs text-outline italic">Tap below to speak matching preset</div>
                )}

                <button
                  onClick={() => {
                    const preset = PRESET_OBSERVATIONS[0]; // Riya's standard
                    handleSimulateVoice(preset.text);
                  }}
                  className={`relative w-40 h-40 rounded-full flex flex-col items-center justify-center shadow-lg transition-all squishy-press border-4 border-primary/10 ${
                    isRecording 
                      ? 'bg-primary text-white shadow-inner pulse-animation' 
                      : 'bg-primary-container text-on-primary-container hover:bg-primary/5'
                  }`}
                >
                  <Mic size={54} className="mb-2" />
                  <span className="text-xs font-bold leading-tight uppercase tracking-wider text-center px-4">
                    Tap to Speak<br />
                    <span className="opacity-95 font-medium text-[11px] font-hindi">बोलें</span>
                  </span>
                </button>

                <p className={`text-xs text-center font-bold font-hindi ${isRecording ? 'text-primary' : 'text-outline'}`}>
                  {isRecording ? 'Listening... सुन रहे हैं...' : 'Click the button or tap a quick preset below'}
                </p>
              </section>

              {/* Quick Preset select block */}
              <section className="bg-surface-container-low p-3.5 rounded-2xl space-y-2">
                <span className="text-[10px] font-bold text-outline uppercase tracking-wider block">Observer Presets / त्वरित उदाहरण:</span>
                <div className="grid grid-cols-1 gap-1.5">
                  {PRESET_OBSERVATIONS.map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSimulateVoice(preset.text)}
                      className="p-2 text-left bg-surface-container-lowest hover:bg-neutral-50 active:bg-neutral-100 rounded-xl text-[11px] font-medium border border-outline-variant/30 text-on-surface"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </section>

              {/* Typing Observation notes form */}
              <section className="space-y-2">
                <label className="text-xs font-bold text-outline uppercase tracking-wider block">Custom Observation Statement:</label>
                <div className="relative">
                  <textarea
                    value={observationText}
                    onChange={(e) => setObservationText(e.target.value)}
                    placeholder="Enter what you observed... (Hindi or English)"
                    className="w-full h-24 p-3 border-2 border-outline-variant/30 rounded-2xl text-sm focus:outline-none focus:border-primary font-sans bg-surface-container-lowest resize-none"
                  />
                  {observationText && (
                    <button 
                      onClick={() => setObservationText("")}
                      className="absolute right-3.5 bottom-3 text-xs font-bold text-error"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </section>

              {/* Photo Evidence attachments block */}
              <section className="space-y-3.5">
                <button
                  onClick={handleAddPhotoEvidence}
                  className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 border shadow-sm transition-all squishy-press ${
                    isPhotoAdded 
                      ? 'bg-primary-container/10 border-primary-fixed text-primary' 
                      : 'bg-secondary-container text-on-secondary-container border-secondary-fixed hover:bg-secondary-container/80'
                  }`}
                >
                  <Plus size={20} />
                  <div className="text-left text-xs">
                    <p className="font-bold uppercase tracking-wider">EVIDENCE / साक्ष्य फ़ोटो</p>
                    <p className="font-medium text-[11px]">
                      {isPhotoAdded ? '✓ Presets Photo Added' : 'Add Photo / सबूत फोटो जोड़ें'}
                    </p>
                  </div>
                </button>

                {isPhotoAdded && addedPhotoUrl && (
                  <div className="relative w-full h-20 rounded-xl overflow-hidden border border-outline-variant/30">
                    <img src={addedPhotoUrl} alt="preschool observation" className="w-full h-full object-cover" />
                    <button 
                      onClick={() => { setIsPhotoAdded(false); setAddedPhotoUrl(null); }}
                      className="absolute right-2 top-2 p-1 bg-black/60 rounded-full text-white"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
              </section>

              {/* PRIMARY FLOATING RUN SUBMISSION CTA */}
              <section className="pt-2">
                <button
                  onClick={handleAnalyzeWithAI}
                  disabled={!observationText.trim()}
                  className={`w-full py-4 text-sm font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all squishy-press ${
                    observationText.trim() 
                      ? 'bg-primary text-on-primary shadow-primary/20 hover:opacity-90' 
                      : 'bg-surface-container-high text-outline cursor-not-allowed'
                  }`}
                >
                  <Sparkles size={16} />
                  <span>Analyze Observation / AI को समझने दें</span>
                </button>
              </section>
            </motion.div>
          )}

          {/* SCREEN 3: AI NE YE SAMJHA / WHAT AI UNDERSTOOD */}
          {activeScreen === 'ai-understand' && (
            <motion.div
              key="ai-understand"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-5"
            >
              {/* Back to record */}
              <button 
                onClick={() => setActiveScreen('record')}
                className="flex items-center gap-1.5 text-primary text-sm font-bold mb-1 hover:underline"
              >
                <ArrowLeft size={16} />
                <span>विवरण संपादन (Back to Record)</span>
              </button>

              {/* Loading sparkler overlay if calling fetch */}
              {isAnalyzing ? (
                <div className="py-20 flex flex-col items-center justify-center space-y-4">
                  <div className="p-4 bg-primary-container/20 rounded-full animate-bounce">
                    <Sparkles size={48} className="text-primary animate-pulse-slow" />
                  </div>
                  <h3 className="text-base font-bold text-primary italic text-center animate-pulse">
                    ✨ Analysing child's activity... <br />
                    <span className="text-xs text-outline font-normal">AI ne process kar raha hai</span>
                  </h3>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Transcription block */}
                  <section className="space-y-2">
                    <div className="bg-surface-container-high p-4 bubble-shape border-l-4 border-primary shadow-sm space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wide">
                        <Mic size={14} />
                        <span>Transcription / आवाज़</span>
                      </div>
                      <p className="text-sm text-on-surface font-semibold leading-relaxed italic">
                        "{observationText}"
                      </p>
                    </div>
                  </section>

                  {/* Domain main understood heading */}
                  <section>
                    <h2 className="text-lg font-bold text-on-surface leading-tight">
                      AI ne ye samjha / <span className="text-on-surface-variant font-normal">What AI understood</span>
                    </h2>
                    <p className="text-xs text-outline mt-0.5 font-medium">Verify domains identified mapped to early childhood milestones</p>
                  </section>

                  {/* Asymmetric lists of understood milestone cards */}
                  <section className="space-y-3.5">
                    
                    {/* ID 1: Cognitive */}
                    {aiAnalysisResult?.cognitive && (
                      <div className="p-4 rounded-2xl border border-outline-variant/30 bg-surface-container-low flex flex-col gap-3 shadow-sm">
                        <div className="flex justify-between items-start">
                          <div className="flex items-start gap-3">
                            <span className="text-xl">🧩</span>
                            <div>
                              <h3 className="text-sm font-bold text-on-surface">Cognitive / संज्ञानात्मक</h3>
                              {editingDomain === 'cognitive' ? (
                                <input 
                                  type="text" 
                                  value={editTextValue}
                                  onChange={(e) => setEditTextValue(e.target.value)}
                                  className="border border-primary px-1.5 py-0.5 rounded text-xs text-on-surface bg-surface-container-lowest mt-1 focus:outline-none"
                                />
                              ) : (
                                <p className="text-xs text-on-surface-variant mt-0.5">{aiAnalysisResult.cognitive.description}</p>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            <span className="bg-tertiary text-on-tertiary text-[10px] font-bold px-2 py-0.5 rounded-full">
                              {aiAnalysisResult.cognitive.confidence}%
                            </span>
                          </div>
                        </div>

                        {/* Card CTA triggers */}
                        <div className="flex gap-2 pt-1 border-t border-outline-variant/10">
                          <button
                            onClick={() => {
                              setAiAnalysisResult(prev => {
                                if (!prev || !prev.cognitive) return prev;
                                return {
                                  ...prev,
                                  cognitive: { ...prev.cognitive, approved: !prev.cognitive.approved }
                                };
                              });
                            }}
                            className={`flex-1 py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-all squishy-press ${
                              aiAnalysisResult.cognitive.approved 
                                ? 'bg-primary text-white border-primary shadow-sm' 
                                : 'bg-surface-container-lowest text-outline border-outline-variant/30 hover:bg-neutral-50'
                            }`}
                          >
                            <CheckCircle2 size={13} className={aiAnalysisResult.cognitive.approved ? 'text-white' : 'text-outline'} />
                            <span>{aiAnalysisResult.cognitive.approved ? 'Approved' : 'Approve'}</span>
                          </button>

                          {editingDomain === 'cognitive' ? (
                            <button
                              onClick={() => {
                                setAiAnalysisResult(prev => {
                                  if (!prev || !prev.cognitive) return prev;
                                  return { ...prev, cognitive: { ...prev.cognitive, description: editTextValue } };
                                });
                                setEditingDomain(null);
                              }}
                              className="px-3.5 bg-primary text-white rounded-xl text-xs font-bold"
                            >
                              Save
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingDomain('cognitive');
                                setEditTextValue(aiAnalysisResult.cognitive?.description || "");
                              }}
                              className="w-10 h-9 rounded-xl bg-surface-variant/40 hover:bg-surface-variant flex items-center justify-center text-on-surface-variant"
                            >
                              <Edit2 size={13} />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setAiAnalysisResult(prev => {
                                if (!prev) return prev;
                                const clone = { ...prev };
                                delete clone.cognitive;
                                return clone;
                              });
                            }}
                            className="w-10 h-9 rounded-xl bg-error-container/20 hover:bg-error-container text-error flex items-center justify-center"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ID 2: Socio-Emotional */}
                    {aiAnalysisResult?.socioEmotional && (
                      <div className="p-4 rounded-2xl border border-outline-variant/30 bg-surface-container-low flex flex-col gap-3 shadow-sm">
                        <div className="flex justify-between items-start">
                          <div className="flex items-start gap-3">
                            <span className="text-xl">❤️</span>
                            <div>
                              <h3 className="text-sm font-bold text-on-surface">Socio-Emotional / सामाजिक-भावनात्मक</h3>
                              {editingDomain === 'socioEmotional' ? (
                                <input 
                                  type="text" 
                                  value={editTextValue}
                                  onChange={(e) => setEditTextValue(e.target.value)}
                                  className="border border-primary px-1.5 py-0.5 rounded text-xs text-on-surface bg-surface-container-lowest mt-1 focus:outline-none"
                                />
                              ) : (
                                <p className="text-xs text-on-surface-variant mt-0.5">{aiAnalysisResult.socioEmotional.description}</p>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            <span className="bg-secondary text-on-secondary text-[10px] font-bold px-2 py-0.5 rounded-full">
                              {aiAnalysisResult.socioEmotional.confidence}%
                            </span>
                          </div>
                        </div>

                        {/* Socio visual block edit */}
                        <div className="flex gap-2 pt-1 border-t border-outline-variant/10">
                          <button
                            onClick={() => {
                              setAiAnalysisResult(prev => {
                                if (!prev || !prev.socioEmotional) return prev;
                                return {
                                  ...prev,
                                  socioEmotional: { ...prev.socioEmotional, approved: !prev.socioEmotional.approved }
                                };
                              });
                            }}
                            className={`flex-1 py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-all squishy-press ${
                              aiAnalysisResult.socioEmotional.approved 
                                ? 'bg-primary text-white border-primary shadow-sm' 
                                : 'bg-surface-container-lowest text-outline border-outline-variant/30 hover:bg-neutral-50'
                            }`}
                          >
                            <CheckCircle2 size={13} />
                            <span>{aiAnalysisResult.socioEmotional.approved ? 'Approved' : 'Approve'}</span>
                          </button>

                          {editingDomain === 'socioEmotional' ? (
                            <button
                              onClick={() => {
                                setAiAnalysisResult(prev => {
                                  if (!prev || !prev.socioEmotional) return prev;
                                  return { ...prev, socioEmotional: { ...prev.socioEmotional, description: editTextValue } };
                                });
                                setEditingDomain(null);
                              }}
                              className="px-3.5 bg-primary text-white rounded-xl text-xs font-bold"
                            >
                              Save
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingDomain('socioEmotional');
                                setEditTextValue(aiAnalysisResult.socioEmotional?.description || "");
                              }}
                              className="w-10 h-9 rounded-xl bg-surface-variant/40 hover:bg-surface-variant flex items-center justify-center text-on-surface-variant"
                            >
                              <Edit2 size={13} />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setAiAnalysisResult(prev => {
                                if (!prev) return prev;
                                const clone = { ...prev };
                                delete clone.socioEmotional;
                                return clone;
                              });
                            }}
                            className="w-10 h-9 rounded-xl bg-error-container/20 hover:bg-error-container text-error flex items-center justify-center"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ID 3: Physical */}
                    {aiAnalysisResult?.physical && (
                      <div className="p-4 rounded-2xl border border-outline-variant/30 bg-surface-container-low flex flex-col gap-3 shadow-sm">
                        <div className="flex justify-between items-start">
                          <div className="flex items-start gap-3">
                            <span className="text-xl">🏃</span>
                            <div>
                              <h3 className="text-sm font-bold text-on-surface">Physical / शारीरिक</h3>
                              {editingDomain === 'physical' ? (
                                <input 
                                  type="text" 
                                  value={editTextValue}
                                  onChange={(e) => setEditTextValue(e.target.value)}
                                  className="border border-primary px-1.5 py-0.5 rounded text-xs text-on-surface bg-surface-container-lowest mt-1 focus:outline-none"
                                />
                              ) : (
                                <p className="text-xs text-on-surface-variant mt-0.5">{aiAnalysisResult.physical.description}</p>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            <span className="bg-outline text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                              {aiAnalysisResult.physical.confidence}%
                            </span>
                          </div>
                        </div>

                        {/* Physical action indicators split */}
                        <div className="flex gap-2 pt-1 border-t border-outline-variant/10">
                          <button
                            onClick={() => {
                              setAiAnalysisResult(prev => {
                                if (!prev || !prev.physical) return prev;
                                return {
                                  ...prev,
                                  physical: { ...prev.physical, approved: !prev.physical.approved }
                                };
                              });
                            }}
                            className={`flex-1 py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-all squishy-press ${
                              aiAnalysisResult.physical.approved 
                                ? 'bg-primary text-white border-primary shadow-sm' 
                                : 'bg-surface-container-lowest text-outline border-outline-variant/30 hover:bg-neutral-50'
                            }`}
                          >
                            <CheckCircle2 size={13} />
                            <span>{aiAnalysisResult.physical.approved ? 'Approved' : 'Approve'}</span>
                          </button>

                          {editingDomain === 'physical' ? (
                            <button
                              onClick={() => {
                                setAiAnalysisResult(prev => {
                                  if (!prev || !prev.physical) return prev;
                                  return { ...prev, physical: { ...prev.physical, description: editTextValue } };
                                });
                                setEditingDomain(null);
                              }}
                              className="px-3.5 bg-primary text-white rounded-xl text-xs font-bold"
                            >
                              Save
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingDomain('physical');
                                setEditTextValue(aiAnalysisResult.physical?.description || "");
                              }}
                              className="w-10 h-9 rounded-xl bg-surface-variant/40 hover:bg-surface-variant flex items-center justify-center text-on-surface-variant"
                            >
                              <Edit2 size={13} />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setAiAnalysisResult(prev => {
                                if (!prev) return prev;
                                const clone = { ...prev };
                                delete clone.physical;
                                return clone;
                              });
                            }}
                            className="w-10 h-9 rounded-xl bg-error-container/20 hover:bg-error-container text-error flex items-center justify-center"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* Save everything */}
                  <section className="pt-2">
                    <button
                      onClick={handleConfirmAndSaveAIAnalysis}
                      className="w-full h-14 bg-primary text-white text-base font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:bg-primary-container squishy-press"
                    >
                      <Save size={18} />
                      <span>Confirm & Save / सहेजें</span>
                    </button>
                  </section>
                </div>
              )}
            </motion.div>
          )}

          {/* SCREEN 4: CHILD DETAILS PROFILE */}
          {activeScreen === 'profile-view' && (
            <motion.div
              key="profile-view"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-4"
            >
              {/* Profile nav guide */}
              <button 
                onClick={() => setActiveScreen('home')}
                className="flex items-center gap-1 text-primary text-sm font-bold mb-1 hover:underline"
              >
                <ArrowLeft size={16} />
                <span>होम पर जाएं (Back to Home)</span>
              </button>

              {/* Identity chip details card */}
              <section className="flex items-center gap-4 bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/10">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-3 border-primary-fixed shadow-md">
                    <img className="w-full h-full object-cover" src={activeChild.avatar} alt={activeChild.name} />
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-surface-container-lowest rounded-full p-0.5 shadow">
                    <CheckCircle2 size={16} className="text-primary fill-current" />
                  </div>
                </div>

                <div className="flex-1">
                  <h2 className="text-lg font-bold text-on-surface">{activeChild.name}</h2>
                  <div className="mt-1 flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                      activeChild.status === 'On Track' 
                        ? 'bg-primary-container/10 text-primary' 
                        : 'bg-error-container text-on-error-container'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${activeChild.status === 'On Track' ? 'bg-primary' : 'bg-error'}`} />
                      {activeChild.status}
                    </span>
                    <span className="text-[11px] text-on-surface-variant font-medium">ID: {activeChild.idLabel} | Age {activeChild.age}</span>
                  </div>
                </div>
              </section>

              {/* Milestone alert triggers */}
              <section className="space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-bold text-on-surface">Milestones / मुख्य पड़ाव</h3>
                  <span className="text-xs font-semibold text-outline">Progress Status</span>
                </div>

                <div className="space-y-3">
                  {/* Needs Language attention highlight card if Riya */}
                  {activeChild.id === 'riya' && activeChild.milestones.language.status === 'Needs Attention' && (
                    <div 
                      onClick={() => setActiveScreen('early-alert')}
                      className="bg-error-container/30 border-2 border-error/25 p-4 rounded-2xl cursor-pointer hover:bg-error-container/40 active:scale-[0.99] transition-all space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1.5 text-error font-bold text-xs">
                          <MessageSquare size={15} />
                          <span>🗣️ Language Milestones</span>
                        </div>
                        <span className="bg-error text-white font-bold text-[9px] uppercase tracking-wide px-2 py-0.5 rounded">
                          Needs Attention
                        </span>
                      </div>
                      
                      {/* Percent slide bar */}
                      <div className="space-y-1">
                        <div className="h-2.5 w-full bg-outline-variant/30 rounded-full overflow-hidden">
                          <div className="h-full bg-error rounded-full" style={{ width: `${activeChild.milestones.language.score}%` }} />
                        </div>
                        <div className="flex justify-between text-[10px] font-bold text-on-error-container">
                          <span>Observation percentile: {activeChild.milestones.language.score}%</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-on-error-container/95 italic font-medium leading-relaxed">
                        Riya struggles with forming complete 4-word sentences. Tap here to view early alert & support options.
                      </p>
                    </div>
                  )}

                  {/* Ordinary domain indicators checklist */}
                  <div className="bg-surface-container-low p-4 rounded-2xl space-y-4">
                    {/* Language */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="flex items-center gap-1.5 text-tertiary">
                          <MessageSquare size={14} />
                          Language
                        </span>
                        <span>{activeChild.milestones.language.score}%</span>
                      </div>
                      <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                        <div className="h-full bg-tertiary rounded-full" style={{ width: `${activeChild.milestones.language.score}%` }} />
                      </div>
                      <p className="text-[10px] text-on-surface-variant">{activeChild.milestones.language.description}</p>
                    </div>

                    {/* Cognitive */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="flex items-center gap-1.5 text-primary">
                          <Brain size={14} />
                          Cognitive
                        </span>
                        <span>{activeChild.milestones.cognitive.score}%</span>
                      </div>
                      <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${activeChild.milestones.cognitive.score}%` }} />
                      </div>
                      <p className="text-[10px] text-on-surface-variant">{activeChild.milestones.cognitive.description}</p>
                    </div>

                    {/* Physical */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="flex items-center gap-1.5 text-secondary">
                          <Activity size={14} />
                          Physical Growth
                        </span>
                        <span>{activeChild.milestones.physical.score}%</span>
                      </div>
                      <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                        <div className="h-full bg-secondary rounded-full" style={{ width: `${activeChild.milestones.physical.score}%` }} />
                      </div>
                      <p className="text-[10px] text-on-surface-variant">{activeChild.milestones.physical.description}</p>
                    </div>

                    {/* Social/Emotional */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="flex items-center gap-1.5 text-purple-600">
                          <Smile size={14} />
                          Social / Emotional
                        </span>
                        <span>{activeChild.milestones.social.score}%</span>
                      </div>
                      <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500 rounded-full" style={{ width: `${activeChild.milestones.social.score}%` }} />
                      </div>
                      <p className="text-[10px] text-on-surface-variant">{activeChild.milestones.social.description}</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* AI summary summary cards */}
              <section className="relative overflow-hidden bg-primary-container text-on-primary-container p-4 rounded-2xl shadow-sm border border-primary/10">
                <div className="absolute right-[-10px] top-[-10px] opacity-10">
                  <Sparkles size={60} />
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold mb-1 text-primary-fixed">
                  <Sparkles size={14} />
                  <span>AI Developmental Summary</span>
                </div>
                <p className="text-xs leading-relaxed font-medium">
                  {activeChild.id === 'riya' 
                    ? "Riya is showing excellent physical fine motor control and shares building materials with classmate groups. story-telling techniques and name game exercises will significantly accelerate her expression milestones."
                    : `${activeChild.name} displays stable coordination indexes and positive social feedback. Continuous stimulation during target tasks is recommended.`
                  }
                </p>
              </section>

              {/* Observations timeline events */}
              <section className="space-y-3.5 pb-20">
                <h3 className="text-base font-bold text-on-surface flex items-center gap-1.5">
                  <Calendar size={16} className="text-outline" />
                  <span>Recent Observations / हाल के अवलोकन</span>
                </h3>

                <div className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-outline-variant/30">
                  {activeObservations.map((obs) => (
                    <div key={obs.id} className="relative space-y-1.5">
                      <span className="absolute left-[-21px] top-1.5 w-4.5 h-4.5 rounded-full bg-surface-container border-2 border-background flex items-center justify-center text-[10px]" />
                      <div className="p-3.5 rounded-xl bg-surface-container-low border border-surface-container-high/40 space-y-1">
                        <div className="flex justify-between items-center text-[10px] font-bold text-outline uppercase tracking-wider">
                          <span>{obs.date}</span>
                          <span className="bg-surface-container px-2 py-0.5 rounded text-on-surface-variant">{obs.type}</span>
                        </div>
                        <h4 className="text-xs font-bold text-on-surface mt-1">{obs.title}</h4>
                        <p className="text-xs text-on-surface-variant leading-relaxed">{obs.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Suggested Activities triggers sticky footer CTA */}
              <div className="fixed bottom-20 left-4 right-4 pointer-events-none z-40">
                <button 
                  onClick={() => {
                    setSelectedChildId(activeChild.id);
                    setActiveScreen('activity-guide');
                  }}
                  className="pointer-events-auto w-full py-3.5 bg-primary hover:bg-primary-container text-white rounded-xl text-xs font-bold shadow-lg shadow-primary/20 hover:opacity-95 flex items-center justify-center gap-1.5 transition-all squishy-press transform translate-y-1"
                >
                  <PlayCircle size={15} />
                  <span>See Suggested Activity / सुझाए गए खेल</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* SCREEN 5: EARLY ALERT DETAILS */}
          {activeScreen === 'early-alert' && (
            <motion.div
              key="early-alert"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4"
            >
              {/* Profile nav guide */}
              <button 
                onClick={() => setActiveScreen('profile-view')}
                className="flex items-center gap-1 text-primary text-sm font-bold mb-1 hover:underline"
              >
                <ArrowLeft size={16} />
                <span>वापस (Back to Profile)</span>
              </button>

              <h2 className="text-lg font-bold text-on-surface">Early Alert Details</h2>

              {/* Alert core glass card */}
              <div className="glass-card rounded-2xl p-4.5 shadow border border-outline-variant/30 space-y-4 relative overflow-hidden">
                <div className="flex justify-between items-start">
                  <span className="bg-secondary-container text-on-secondary-container text-[11px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                    Medium Risk
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-on-surface flex items-center gap-2">
                    <AlertCircle size={16} className="text-secondary" />
                    Language development gap detected for Riya
                  </h3>
                  <p className="text-xs text-on-surface-variant font-medium">
                    Based on the last 3 weeks of observations, Language milestones are lagging.
                  </p>
                </div>

                {/* VISUAL CURVED SVGs GRAPH chart area */}
                <div className="bg-surface-container-lowest p-3 rounded-xl border border-outline-variant/20 space-y-3">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="font-bold text-outline tracking-wider">LANGUAGE MILESTONE TREND</span>
                    <span className="text-error font-extrabold flex items-center gap-0.5">
                      <TrendingDown size={12} />
                      -12% Decline
                    </span>
                  </div>

                  <div className="h-32 w-full relative">
                    <svg className="w-full h-full" viewBox="0 0 340 100" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="gradientLine" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#765b00" stopOpacity="0.2" />
                          <stop offset="100%" stopColor="#765b00" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      
                      {/* Reference line */}
                      <line x1="0" y1="30" x2="340" y2="30" stroke="#bdcabc" strokeDasharray="4" strokeWidth="1" />
                      <text x="5" y="24" className="text-[9px] fill-outline font-bold">Target Milestone Baseline</text>

                      {/* Area beneath */}
                      <path d="M0,20 Q100,22 170,45 T340,75 L340,100 L0,100 Z" fill="url(#gradientLine)" />

                      {/* Line path */}
                      <path d="M0,20 Q100,22 170,45 T340,75" fill="none" stroke="#765b00" strokeWidth="4" strokeLinecap="round" />

                      {/* Tracker dot indexes */}
                      <circle cx="0" cy="20" r="4.5" fill="#765b00" />
                      <circle cx="170" cy="45" r="4.5" fill="#765b00" />
                      <circle cx="340" cy="75" r="4.5" fill="#765b00" />
                    </svg>
                  </div>

                  <div className="flex justify-between items-center text-[10px] font-bold text-outline px-1">
                    <span>Week 1 (Normal)</span>
                    <span>Week 2 (Decline)</span>
                    <span>Current (Requires Support)</span>
                  </div>
                </div>

                {/* Explanation points bullet list */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                    <Info size={14} className="text-secondary" />
                    Why flagged? / क्यों चुना गया?
                  </h4>
                  <div className="bg-surface-container-low p-3 rounded-xl space-y-2 text-xs">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle size={14} className="text-error mt-0.5" />
                      <p className="text-on-surface-variant">Riya is not yet combining two words into simple phrases (expected at 24 months).</p>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <AlertCircle size={14} className="text-error mt-0.5" />
                      <p className="text-on-surface-variant">Vocabulary utterance count observed (approx. 20 words) is below normal thresholds.</p>
                    </div>
                  </div>
                </div>

                {/* Support action CTA */}
                <button 
                  onClick={() => setActiveScreen('activity-guide')}
                  className="w-full py-3 bg-primary hover:bg-primary-container text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-md transition-all squishy-press"
                >
                  <MessageSquare size={13} />
                  <span>View Suggested Support / खेल देखे (Naam Bolo Game)</span>
                </button>
              </div>

              {/* Bento Additional guides */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="p-3 rounded-2xl bg-surface-container border border-surface-container-high flex flex-col gap-2">
                  <div className="w-10 h-10 rounded-full bg-tertiary-fixed-dim/20 flex items-center justify-center text-on-tertiary-fixed-variant">
                    <BookOpen size={18} />
                  </div>
                  <h4 className="text-[11px] font-bold text-on-surface">Home Activity</h4>
                  <p className="text-[10px] text-on-surface-variant">Read coloring picture storybooks with parents daily at home.</p>
                </div>

                <div className="p-3 rounded-2xl bg-surface-container border border-surface-container-high flex flex-col gap-2">
                  <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed-variant">
                    <Users size={18} />
                  </div>
                  <h4 className="text-[11px] font-bold text-on-surface">Peer Interaction</h4>
                  <p className="text-[10px] text-on-surface-variant">Encourage cooperative verbal dialogues in small groups helper.</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* SCREEN 6: ACTIVITY GUIDE SCREEN */}
          {activeScreen === 'activity-guide' && (
            <motion.div
              key="activity-guide"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-4"
            >
              {/* Profile nav guide */}
              <button 
                onClick={() => setActiveScreen('profile-view')}
                className="flex items-center gap-1 text-primary text-sm font-bold mb-1 hover:underline"
              >
                <ArrowLeft size={16} />
                <span>वापस (Back to Profile)</span>
              </button>

              <section className="space-y-1">
                <h2 className="text-lg font-bold text-on-surface">Cheerful "Help Riya with Language 🗣️"</h2>
                <p className="text-xs text-on-surface-variant leading-relaxed font-semibold">Language development is key to a child's early growth.</p>
              </section>

              {/* Activity illustration hero card */}
              <div className="bg-surface-container-lowest rounded-2xl border border-surface-container-high/60 overflow-hidden shadow">
                <div className="relative h-44 w-full">
                  <img 
                    alt="game illustration" 
                    className="w-full h-full object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuC_Cjxf9gapUikg3klMoO8AoFtK9i1EqdMQim4jBCufngr1yf0PY_t2EB5bLwKrbHV2NUr4wjJ6jd2xQT_NutcgP3gyvsx-u9UwkbPmXFAIa4NcLPnLd5YYcA1z4n7Sn7nYEpDHx2zA77wCGxRw7A8iVmiuSmLW4xzqcHoMlEfq0Ul0qDsuBOo-rlJgNhTZR0WxAcSQrknNgPNr6wTUM7CD6xFPnVpADs4HmjRSXlgumpCZYEgL9-oSGE4fC0ajsDA8SH7bYRj4K34"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4">
                    <h3 className="text-base font-bold text-white">Naam Bolo Game / Name the Objects</h3>
                  </div>
                </div>
                
                <div className="p-3.5 bg-secondary-container/10 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-on-secondary-container">
                    <span className="material-symbols-outlined text-secondary">schedule</span>
                    <span>⏰ 5–10 min duration</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-bold text-primary">
                    <span className="material-symbols-outlined text-primary">star</span>
                    <span>★ Difficulty: Easy</span>
                  </div>
                </div>
              </div>

              {/* Step checklist details */}
              <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-surface-container-high relative">
                <h4 className="text-[11px] font-bold text-primary uppercase tracking-wider mb-4">HOW TO PLAY / खेलने की प्रक्रिया</h4>
                
                {/* Stepper dots progress line */}
                <div className="absolute left-[33px] top-[60px] bottom-[30px] w-1 bg-primary-fixed rounded-full" />

                <div className="space-y-5 relative">
                  {/* Step 1 */}
                  <div className="flex gap-4 relative z-10">
                    <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-white font-bold shrink-0 shadow-md">
                      1
                    </div>
                    <div>
                      <p className="text-xs font-bold text-on-surface">Step 1: Pick Objects</p>
                      <p className="text-[11px] text-on-surface-variant leading-relaxed">Gather 3-5 familiar items like a ball, spoon, or book.</p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="flex gap-4 relative z-10">
                    <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-white font-bold shrink-0 shadow-md">
                      2
                    </div>
                    <div>
                      <p className="text-xs font-bold text-on-surface">Step 2: Show & Say</p>
                      <p className="text-[11px] text-on-surface-variant leading-relaxed">Point to an object, say its name clearly, and ask Riya to repeat.</p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="flex gap-4 relative z-10">
                    <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-white font-bold shrink-0 shadow-md">
                      3
                    </div>
                    <div>
                      <p className="text-xs font-bold text-on-surface">Step 3: Applaud! / बधाई!</p>
                      <p className="text-[11px] text-on-surface-variant leading-relaxed">Clap and cheer when she names it correctly to build high confidence.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Complete guides actions list */}
              <section className="space-y-3.5 pt-2">
                <button
                  onClick={handleCompleteActivity}
                  className="w-full py-4 bg-primary hover:bg-primary-container text-white text-sm font-bold rounded-2xl shadow-md transition-all squishy-press"
                >
                  Mark as Done ✓ / खेल पूरा हुआ
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => alert("Simulated: Sharing tips with parents on WhatsApp!")}
                    className="py-3 bg-[#25D366] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all squishy-press"
                  >
                    <Share2 size={13} />
                    <span>Send to Parent</span>
                  </button>
                  <button 
                    onClick={() => alert("Activity bookmarked!")}
                    className="py-3 bg-surface-container-high text-on-surface text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 border border-outline-variant/30 shadow-sm transition-all squishy-press"
                  >
                    <Bookmark size={13} />
                    <span>Save for later</span>
                  </button>
                </div>
              </section>
            </motion.div>
          )}

          {/* SCREEN 7: REPORTS VIEW SUMMARY */}
          {activeScreen === 'reports-view' && (
            <motion.div
              key="reports"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-4"
            >
              <div className="space-y-1">
                <h2 className="text-lg font-bold">Class Reports & Metrics</h2>
                <p className="text-xs text-outline font-semibold">Track Anganwadi center developmental parameters</p>
              </div>

              {/* Status alerts summary */}
              <section className="bg-surface-container-low p-4 rounded-2xl space-y-3 shadow-inner">
                <h3 className="text-xs font-extrabold text-outline tracking-wider uppercase">Active Early Alerts</h3>
                
                {/* Languages alert */}
                {children.some(c => c.id === 'riya' && c.status === 'Needs Attention') ? (
                  <div 
                    onClick={() => { setSelectedChildId('riya'); setActiveScreen('early-alert'); }}
                    className="p-3 bg-error-container/30 border border-error/20 rounded-xl cursor-pointer hover:bg-error-container/40 flex justify-between items-center transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">🗣️</span>
                      <div>
                        <h4 className="text-xs font-bold text-on-surface">Language delay group alert</h4>
                        <p className="text-[10px] text-on-surface-variant font-medium">Child: Riya | Medium Risk detected</p>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-error" />
                  </div>
                ) : (
                  <div className="p-3 bg-primary-container/10 border border-primary/20 rounded-xl flex items-center gap-3">
                    <span className="text-lg">🗣️</span>
                    <div>
                      <h4 className="text-xs font-bold text-primary">All Language Milestones Solved!</h4>
                      <p className="text-[10px] text-on-surface-variant">Language learning indices on track.</p>
                    </div>
                  </div>
                )}

                {/* Weights alert */}
                <div className="p-3 bg-secondary-container/20 border border-secondary/20 rounded-xl flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">⚖️</span>
                    <div>
                      <h4 className="text-xs font-bold text-secondary-container">Underweight status highlight</h4>
                      <p className="text-[10px] text-on-secondary-container">Child: Rahul Sharma | Metrics monitoring list</p>
                    </div>
                  </div>
                  <ChevronRight size={14} className="text-secondary" />
                </div>
              </section>

              {/* Bento Class distribution metrics summary */}
              <section className="space-y-3 pt-1">
                <h3 className="text-sm font-bold">Center Progress Overview</h3>
                <div className="grid grid-cols-1 gap-3">
                  <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold text-on-surface">
                      <span>Total Children Assessed</span>
                      <span>4 / 4 Complete</span>
                    </div>
                    <div className="h-2.5 w-full bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: '100%' }} />
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold text-on-surface">
                      <span>Physical Height/Weight Milestones</span>
                      <span>3 / 4 On Track</span>
                    </div>
                    <div className="h-2.5 w-full bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: '75%' }} />
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold text-on-surface">
                      <span>Expressive Phrasing Milestone</span>
                      <span>{children.some(c => c.id === 'riya' && c.status === 'Needs Attention') ? '75%' : '100%'} On Track</span>
                    </div>
                    <div className="h-2.5 w-full bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: children.some(c => c.id === 'riya' && c.status === 'Needs Attention') ? '75%' : '100%' }} />
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* SCREEN 8: PROFILE INFO */}
          {activeScreen === 'profile-settings' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-4"
            >
              <div className="space-y-1">
                <h2 className="text-lg font-bold">Anganwadi Sahayak Profile</h2>
                <p className="text-xs text-outline font-semibold">User management & settings details</p>
              </div>

              {/* Profile details header badge */}
              <section className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/20 shadow-sm flex flex-col items-center justify-center space-y-3.5">
                <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-primary ring-4 ring-primary-fixed/20 shadow">
                  <img 
                    alt="user profile" 
                    className="w-full h-full object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDBnamIKmUCToCJ1yDp6Iw7G3-bG0oF_mRWFhdmFzDI1l0md5iMpx-reOzF89kh8Gh1awLGd-Idoa_-_8-NalyIHcAvrH0mkwx0Cl5PVkCL-it7nNqVA12Td7XlZSpUFwxpSHQkHAc6Ugk26fc2wyeWgGgMFVLTqI8c5cuO4SoIbU6k4uUQkB1HJlr8E1hh-fCBIPsN-4BEyuKluEf0l0M_DmCoNlBy1E6iMd5WLyx-ELF2XNN3ouBactxHpoP0iLu6EircdHdIUOw"
                  />
                </div>
                <div className="text-center">
                  <h3 className="text-base font-bold text-on-surface">Sunita Didi</h3>
                  <p className="text-xs text-on-surface-variant">Senior Anganwadi Supervisor Lead</p>
                  <p className="text-[10px] text-outline font-mono mt-1">ID: #AW-WORKER-904</p>
                </div>
              </section>

              {/* Center status details */}
              <section className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/10 shadow-sm space-y-3 text-xs font-semibold">
                <div className="flex justify-between py-1.5 border-b border-surface-container">
                  <span className="text-outline">Assigned Center:</span>
                  <span className="text-on-surface">Sector 4 Early Learning Preschool</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-surface-container">
                  <span className="text-outline">Distict supervisor:</span>
                  <span className="text-on-surface">Gurugram Central (Haryana)</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-surface-container">
                  <span className="text-outline">Synced offline records:</span>
                  <span className="text-primary font-bold">✓ Fully Synced</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-outline">System version status:</span>
                  <span className="text-outline">Ankur v2.1-Prod</span>
                </div>
              </section>

              {/* Reset application state for testing */}
              <button 
                onClick={() => {
                  setChildren(INITIAL_CHILDREN);
                  setObservations(INITIAL_OBSERVATIONS);
                  alert("Application state reset to standard presets successfully!");
                  setActiveScreen('home');
                }}
                className="w-full py-3.5 rounded-2xl bg-error-container/20 border border-error/30 text-error hover:bg-error-container text-xs font-bold transition-all squishy-press shadow-sm"
              >
                Reset Prototype Data
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FIXED FLOATING MICROPHONE CTA BAR (only shown on relevant footer-less panels, except recording screens) */}
      {['home', 'profile-view', 'reports-view'].includes(activeScreen) && (
        <button
          onClick={() => {
            // Default to Riya for simple prompt flow mapping unless custom selected
            setActiveScreen('record');
          }}
          className="fixed bottom-[88px] right-4 bg-surface-container-lowest hover:bg-surface-container-low text-on-surface shadow-xl rounded-full w-14 h-14 flex items-center justify-center squishy-press z-30 transition-all cursor-pointer border border-outline-variant/30 select-none animate-bounce"
          style={{ animationDuration: '3s' }}
        >
          <div className="relative flex items-center justify-center">
            <Mic size={24} className="text-primary animate-pulse" />
            <span className="absolute -top-2 -right-2 bg-error text-white text-[10px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center shadow-sm">
              1
            </span>
          </div>
        </button>
      )}

      {/* BOTTOM NAVIGATION SHELL BAR */}
      <nav className="fixed bottom-0 left-4 right-4 w-[calc(100%-32px)] mx-auto z-40 bg-surface-container-lowest border border-outline-variant/20 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] rounded-t-2xl pb-4 pt-2.5 flex justify-around items-center select-none">
        
        {/* Nav 1: Home */}
        <button
          onClick={() => {
            setChildFilter('all');
            setActiveScreen('home');
          }}
          className={`flex flex-col items-center justify-center transition-all px-2 py-1 select-none ${
            activeScreen === 'home' 
              ? 'text-on-secondary-container bg-secondary-container rounded-xl font-bold border border-secondary-fixed/50 scale-102 shadow-sm' 
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
          style={{ width: '76px', height: '48px' }}
        >
          <span className={`material-symbols-outlined text-[20px] transition-transform ${activeScreen === 'home' ? 'scale-105' : ''}`}>home</span>
          <span className="text-[9px] mt-0.5 tracking-tight uppercase leading-none font-hindi">होम (Home)</span>
        </button>

        {/* Nav 2: Children */}
        <button
          onClick={() => {
            // Focus on children details/list
            setActiveScreen('profile-view');
          }}
          className={`flex flex-col items-center justify-center transition-all px-2 py-1 select-none ${
            activeScreen === 'profile-view' || activeScreen === 'activity-guide' || activeScreen === 'early-alert'
              ? 'text-on-secondary-container bg-secondary-container rounded-xl font-bold border border-secondary-fixed/50 scale-102 shadow-sm' 
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
          style={{ width: '76px', height: '48px' }}
        >
          <span className={`material-symbols-outlined text-[20px] transition-transform ${activeScreen === 'profile-view' ? 'scale-105' : ''}`}>child_care</span>
          <span className="text-[9px] mt-0.5 tracking-tight uppercase leading-none font-hindi">बच्चे (Kids)</span>
        </button>

        {/* Nav 3: Reports */}
        <button
          onClick={() => setActiveScreen('reports-view')}
          className={`flex flex-col items-center justify-center transition-all px-2 py-1 select-none ${
            activeScreen === 'reports-view' 
              ? 'text-on-secondary-container bg-secondary-container rounded-xl font-bold border border-secondary-fixed/50 scale-102 shadow-sm' 
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
          style={{ width: '76px', height: '48px' }}
        >
          <span className="material-symbols-outlined text-[20px]">description</span>
          <span className="text-[9px] mt-0.5 tracking-tight uppercase leading-none font-hindi">रिपोर्ट (Reports)</span>
        </button>

        {/* Nav 4: Profile */}
        <button
          onClick={() => setActiveScreen('profile-settings')}
          className={`flex flex-col items-center justify-center transition-all px-2 py-1 select-none ${
            activeScreen === 'profile-settings' 
              ? 'text-on-secondary-container bg-secondary-container rounded-xl font-bold border border-secondary-fixed/50 scale-102 shadow-sm' 
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
          style={{ width: '76px', height: '48px' }}
        >
          <span className="material-symbols-outlined text-[20px]">person</span>
          <span className="text-[9px] mt-0.5 tracking-tight uppercase leading-none font-hindi">प्रोफ़ाइल (Profile)</span>
        </button>

      </nav>

    </div>
  );
}
