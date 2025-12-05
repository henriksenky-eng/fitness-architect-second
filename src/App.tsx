import React, { useState, useEffect, useRef } from 'react';

import { Activity, Dumbbell, Calendar, ChevronRight, RotateCcw, Flame, Trophy, Info, HeartPulse, MessageCircle, Send, Bot, User, Sparkles, Paperclip, X, PlayCircle, ExternalLink, Youtube, CheckCircle } from 'lucide-react';

import { initializeApp } from 'firebase/app';

import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';



// --- Firebase Configuration & Initialization ---

// Get Firebase config from environment variable
const getFirebaseConfig = () => {
  try {
    const configStr = import.meta.env.VITE_FIREBASE_CONFIG || '{}';
    return JSON.parse(configStr);
  } catch {
    return {};
  }
};

const firebaseConfig = getFirebaseConfig();
const appId = import.meta.env.VITE_APP_ID || 'default-app-id';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);



// --- Types & Data Models ---



type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

type Goal = 'muscle' | 'weight_loss' | 'endurance' | 'strength';

type Equipment = 'gym' | 'dumbbells' | 'bodyweight';

type Duration = '30' | '45' | '60';



interface UserProfile {

  name: string;

  goal: Goal;

  level: ExperienceLevel;

  daysPerWeek: number;

  equipment: Equipment;

  duration: Duration;

}



interface Exercise {

  name: string;

  sets: string;

  reps: string;

  rest: string;

  note?: string;

}



interface WorkoutDay {

  title: string;

  focus: string;

  exercises: Exercise[];

}



interface Message {

  role: 'user' | 'model';

  text: string;

  image?: string;

}



// --- API & AI Logic ---



const SYSTEM_PROMPT = `

You are an elite fitness coach AI named "Titan". Your goal is to construct a highly personalized workout plan for the user and analyze their performance data.



1. INTERACTION PHASE:

   - Ask clarifying questions to understand their specific goal (e.g., "Sub 58 Hyrox", "Add 10lbs muscle").

   - IF AN IMAGE IS UPLOADED: Analyze it thoroughly. If it's heart rate data, run splits, or physique photos, provide specific feedback based on the visual data.

   - Keep responses encouraging but concise.



2. GENERATION PHASE:

   - When you have sufficient information to build a routine, tell the user you are generating their plan.

   - You MUST output the plan as a valid JSON object within a markdown code block labeled "json".

   - The JSON structure must strictly follow this TypeScript interface:

     Array<{ title: string; focus: string; exercises: Array<{ name: string; sets: string; reps: string; rest: string; note?: string }> }>



   - Example of the required JSON output format:

     \`\`\`json

     [

       {

         "title": "Day 1",

         "focus": "Hyrox Functional Power",

         "exercises": [

           { "name": "Sled Push", "sets": "4", "reps": "20m", "rest": "90s", "note": "Heavy focus" }

         ]

       }

     ]

     \`\`\`

`;



const callGemini = async (history: Message[], apiKey: string): Promise<string> => {

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

  

  const contents = [

    { role: 'user', parts: [{ text: SYSTEM_PROMPT }] }, 

    ...history.map(msg => {

        const parts: any[] = [{ text: msg.text }];

        if (msg.image) {

            const base64Data = msg.image.split(',')[1];

            parts.push({

                inlineData: {

                    mimeType: "image/jpeg", 

                    data: base64Data

                }

            });

        }

        return {

            role: msg.role,

            parts: parts

        };

    })

  ];



  const payload = { contents };



  for (let attempt = 0; attempt < 5; attempt++) {

    try {

      const response = await fetch(url, {

        method: 'POST',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify(payload)

      });



      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);



      const data = await response.json();

      return data.candidates?.[0]?.content?.parts?.[0]?.text || "I apologize, but I couldn't generate a response. Please try again.";

    } catch (error) {

      if (attempt === 4) return "Sorry, I'm having trouble connecting right now. Please check your connection and try again.";

      await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));

    }

  }

  return "Error connecting to service.";

};



// --- Logic Engine (Fallback / Manual) ---



const generateManualPlan = (profile: UserProfile): WorkoutDay[] => {

  const plan: WorkoutDay[] = [];

  const { goal, level, daysPerWeek, equipment, duration } = profile;



  let splitType = 'full_body';

  if (daysPerWeek >= 4 && goal === 'muscle') splitType = 'upper_lower';

  if (daysPerWeek >= 5 && equipment === 'gym') splitType = 'ppl'; 

  

  const getVolume = (baseSets: number) => {

    let sets = baseSets;

    if (level === 'beginner') sets = Math.max(2, sets - 1);

    if (level === 'advanced') sets += 1;

    if (duration === '30') sets = Math.max(2, sets - 1);

    return sets.toString();

  };



  const getReps = (exerciseType: 'compound' | 'isolation' | 'cardio') => {

    if (goal === 'strength') return exerciseType === 'compound' ? '3-5' : '8-10';

    if (goal === 'muscle') return exerciseType === 'compound' ? '8-12' : '12-15';

    if (goal === 'endurance' || goal === 'weight_loss') return '15-20';

    return '10-12';

  };



  const getRest = () => {

    if (goal === 'strength') return '2-3 min';

    if (goal === 'weight_loss') return '30-60 sec';

    return '60-90 sec';

  };



  const exercisesDB = {

    gym: {

      push: ['Bench Press', 'Overhead Press', 'Incline Dumbbell Press', 'Tricep Pushdowns', 'Lateral Raises'],

      pull: ['Deadlift', 'Lat Pulldowns', 'Seated Cable Row', 'Face Pulls', 'Bicep Curls'],

      legs: ['Squats', 'Leg Press', 'Romanian Deadlifts', 'Leg Extensions', 'Calf Raises'],

      full: ['Goblet Squats', 'Dumbbell Bench Press', 'Lunges', 'Lat Pulldowns', 'Plank'],

    },

    dumbbells: {

      push: ['Dumbbell Floor Press', 'Seated DB Shoulder Press', 'DB Flyes', 'DB Skullcrushers', 'DB Lateral Raises'],

      pull: ['DB Deadlift', 'DB Bent Over Row', 'DB Shrugs', 'DB Reverse Fly', 'Hammer Curls'],

      legs: ['DB Goblet Squat', 'DB Lunges', 'DB RDL', 'DB Step Ups', 'Calf Raises'],

      full: ['DB Thrusters', 'Renegade Rows', 'DB Lunges', 'DB Floor Press', 'Russian Twists']

    },

    bodyweight: {

      push: ['Push-ups', 'Pike Push-ups', 'Dips', 'Diamond Push-ups', 'Bear Crawl'],

      pull: ['Pull-ups', 'Inverted Rows', 'Superman Holds', 'Scapular Retractions', 'Doorframe Curls'],

      legs: ['Air Squats', 'Walking Lunges', 'Glute Bridges', 'Bulgarian Split Squats', 'Calf Raises'],

      full: ['Burpees', 'Mountain Climbers', 'Jump Squats', 'Push-ups', 'Plank'],

    }

  };



  const selectedDB = exercisesDB[equipment];



  for (let i = 0; i < daysPerWeek; i++) {

    let dayTitle = `Day ${i + 1}`;

    let dayFocus = '';

    let dayExercises: Exercise[] = [];



    if (splitType === 'ppl') {

      const cycle = ['Push', 'Pull', 'Legs', 'Rest', 'Upper', 'Lower'];

      const type = cycle[i % cycle.length];

      dayFocus = `${type} Focus`;

      

      if (type === 'Push' || type === 'Pull' || type === 'Legs') {

        const typeKey = type.toLowerCase() as 'push' | 'pull' | 'legs';

        dayExercises = selectedDB[typeKey].map((name, idx) => ({

          name,

          sets: getVolume(idx < 2 ? 4 : 3),

          reps: getReps(idx < 2 ? 'compound' : 'isolation'),

          rest: getRest()

        }));

      } else {

        dayFocus = "Active Recovery / Cardio";

        dayExercises = [{ name: 'Light Cardio', sets: '1', reps: '30 mins', rest: 'N/A' }];

      }

    } else {

      dayFocus = "Full Body";

      const e = selectedDB;

      const mix = [e.legs[0], e.push[0], e.pull[0], e.legs[1], e.push[1]];

      if (goal === 'weight_loss' || goal === 'endurance') mix.push('Burpees');



      dayExercises = mix.map((name) => ({

        name,

        sets: getVolume(3),

        reps: getReps('compound'),

        rest: getRest()

      }));

    }



    plan.push({ title: dayTitle, focus: dayFocus, exercises: dayExercises });

  }



  return plan;

};



// --- Components ---

// Component to format AI messages for better readability
const FormattedMessage = ({ text }: { text: string }) => {
  // Split by double newlines to create paragraphs
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim());
  
  return (
    <div className="space-y-3">
      {paragraphs.map((paragraph, idx) => {
        const trimmed = paragraph.trim();
        
        // Check if it's a heading (starts with ## or ###)
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={idx} className="text-base font-bold text-white mt-4 mb-2 first:mt-0">
              {trimmed.replace(/^## /, '')}
            </h3>
          );
        }
        
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="text-sm font-semibold text-slate-100 mt-3 mb-1.5 first:mt-0">
              {trimmed.replace(/^### /, '')}
            </h4>
          );
        }
        
        // Check if it's a list item
        if (trimmed.match(/^[\*\-\•]\s/)) {
          const items = trimmed.split(/\n(?=[\*\-\•])/).filter(i => i.trim());
          return (
            <ul key={idx} className="list-disc list-outside ml-5 space-y-1.5">
              {items.map((item, itemIdx) => {
                const cleanItem = item.replace(/^[\*\-\•]\s+/, '').trim();
                // Handle bold text
                const parts = cleanItem.split(/(\*\*[^\*]+\*\*)/g);
                return (
                  <li key={itemIdx} className="text-slate-200 leading-relaxed">
                    {parts.map((part, partIdx) => {
                      if (part.startsWith('**') && part.endsWith('**')) {
                        return <strong key={partIdx} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
                      }
                      return <span key={partIdx}>{part}</span>;
                    })}
                  </li>
                );
              })}
            </ul>
          );
        }
        
        // Regular paragraph with markdown formatting
        const parts = trimmed.split(/(\*\*[^\*]+\*\*|_[^_]+_)/g);
        return (
          <p key={idx} className="text-slate-200 leading-relaxed">
            {parts.map((part, partIdx) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={partIdx} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
              }
              if (part.startsWith('_') && part.endsWith('_')) {
                return <em key={partIdx} className="italic">{part.slice(1, -1)}</em>;
              }
              // Preserve single line breaks within paragraphs
              return <span key={partIdx}>{part.split('\n').map((line, lineIdx, arr) => 
                lineIdx < arr.length - 1 ? <span key={lineIdx}>{line}<br /></span> : line
              )}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
};

const ChatMessage = ({ msg }: { msg: Message }) => {

  const isBot = msg.role === 'model';

  return (

    <div className={`flex gap-3 ${isBot ? 'justify-start' : 'justify-end'} mb-6`}>

      {isBot && (

        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">

          <Bot size={16} className="text-white" />

        </div>

      )}

      <div className={`

        max-w-[85%] flex flex-col gap-2

        ${!isBot ? 'items-end' : 'items-start'}

      `}>

          {msg.image && (

             <div className="mb-2 rounded-xl overflow-hidden border border-white/10 max-w-[200px]">

                 <img src={msg.image} alt="Uploaded content" className="w-full h-auto" />

             </div>

          )}

          <div className={`

            px-5 py-4 rounded-2xl text-sm leading-relaxed max-w-full

            ${isBot 

              ? 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700' 

              : 'bg-blue-600 text-white rounded-tr-none shadow-lg shadow-blue-900/20'}

          `}>

            <FormattedMessage text={msg.text} />

          </div>

      </div>

      {!isBot && (

        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">

          <User size={16} className="text-slate-300" />

        </div>

      )}

    </div>

  );

};



const ChatInterface = ({ 

    messages, 

    setMessages, 

    onPlanGenerated,

    pendingMessage,

    clearPending

}: { 

    messages: Message[], 

    setMessages: React.Dispatch<React.SetStateAction<Message[]>>,

    onPlanGenerated: (plan: WorkoutDay[]) => void,

    pendingMessage?: string | null,

    clearPending: () => void

}) => {

    const [inputText, setInputText] = useState('');

    const [isTyping, setIsTyping] = useState(false);

    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    const chatEndRef = useRef<HTMLDivElement>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    

    // Handle pending messages

    useEffect(() => {

        if (pendingMessage) {

            setInputText(pendingMessage);

            handleSendMessage(pendingMessage);

            clearPending();

        }

    }, [pendingMessage]);



    // Auto-scroll chat

    useEffect(() => {

        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });

    }, [messages]);



    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {

        const file = e.target.files?.[0];

        if (file) {

            const reader = new FileReader();

            reader.onloadend = () => {

                setSelectedImage(reader.result as string);

            };

            reader.readAsDataURL(file);

        }

    };



    const handleSendMessage = async (overrideText?: string) => {

        const textToSend = overrideText || inputText;

        if (!textToSend.trim() && !selectedImage) return;



        const userMsg: Message = { 

            role: 'user', 

            text: textToSend,

            image: selectedImage || undefined

        };



        setMessages(prev => [...prev, userMsg]);

        setInputText('');

        setSelectedImage(null);

        setIsTyping(true);



        const apiKey = import.meta.env.VITE_GEMINI_API_KEY || ""; 

        const responseText = await callGemini([...messages, userMsg], apiKey);



        const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);

        

        if (jsonMatch) {

            try {

                const generatedPlan = JSON.parse(jsonMatch[1]);

                const cleanText = responseText.replace(/```json[\s\S]*?```/, '').trim();

                

                setMessages(prev => [...prev, { role: 'model', text: cleanText || "I've designed your plan based on our conversation. You can view it in the 'Plan' tab." }]);

                onPlanGenerated(generatedPlan);

            } catch (e) {

                setMessages(prev => [...prev, { role: 'model', text: responseText }]);

            }

        } else {

            setMessages(prev => [...prev, { role: 'model', text: responseText }]);

        }

        

        setIsTyping(false);

    };



    return (

        <div className="flex flex-col h-full">

            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">

                {messages.map((m, i) => <ChatMessage key={i} msg={m} />)}

                {isTyping && (

                     <div className="flex gap-3 justify-start">

                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">

                            <Bot size={16} className="text-white" />

                        </div>

                        <div className="bg-slate-800 px-4 py-3 rounded-2xl rounded-tl-none border border-slate-700 flex gap-1 items-center h-10">

                            <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '0ms'}}/>

                            <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '150ms'}}/>

                            <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '300ms'}}/>

                        </div>

                     </div>

                )}

                <div ref={chatEndRef} />

            </div>



            <div className="bg-slate-900 border-t border-white/5 p-4 z-20">

                {selectedImage && (

                    <div className="mb-2 relative inline-block">

                        <img src={selectedImage} alt="Preview" className="h-20 rounded-lg border border-white/20" />

                        <button 

                            onClick={() => setSelectedImage(null)}

                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"

                        >

                            <X size={12} />

                        </button>

                    </div>

                )}

                

                <div className="relative flex gap-2 items-end">

                    <input 

                        type="file" 

                        accept="image/*" 

                        ref={fileInputRef} 

                        onChange={handleImageUpload} 

                        className="hidden" 

                    />

                    <button 

                        onClick={() => fileInputRef.current?.click()}

                        className="bg-slate-800 hover:bg-slate-700 text-slate-400 p-3 rounded-xl transition-colors mb-[1px]"

                        title="Upload run splits or heart rate data"

                    >

                        <Paperclip size={20} />

                    </button>

                    <textarea 

                        value={inputText}

                        onChange={(e) => setInputText(e.target.value)}

                        onKeyDown={(e) => {

                            if (e.key === 'Enter' && !e.shiftKey) {

                                e.preventDefault();

                                handleSendMessage();

                            }

                        }}

                        placeholder="Type a message or upload stats..."

                        className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none h-[50px] max-h-[120px]"

                    />

                    <button 

                        onClick={() => handleSendMessage()}

                        disabled={(!inputText.trim() && !selectedImage) || isTyping}

                        className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-xl transition-colors mb-[1px]"

                    >

                        <Send size={20} />

                    </button>

                </div>

            </div>

        </div>

    );

};



// --- Modal Component ---



const ExerciseModal = ({ exercise, onClose, onAskAI }: { exercise: Exercise, onClose: () => void, onAskAI: (text: string) => void }) => {

    return (

        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">

            <div className="bg-slate-900 border border-white/10 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-slide-up">

                <div className="bg-gradient-to-r from-blue-900/40 to-slate-900 p-6 border-b border-white/5 flex justify-between items-start">

                    <div>

                        <h3 className="text-2xl font-bold text-white mb-1">{exercise.name}</h3>

                        <p className="text-sm text-slate-400">Target: {exercise.sets} Sets x {exercise.reps} Reps</p>

                    </div>

                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors">

                        <X size={20} />

                    </button>

                </div>



                <div className="p-6 space-y-4">

                    <div className="bg-blue-900/20 border border-blue-500/20 p-4 rounded-xl flex gap-3 items-start">

                        <Info className="text-blue-400 shrink-0 mt-1" size={18} />

                        <div className="text-sm text-blue-100/80">

                            Perform this movement with controlled tempo. Focus on the muscle contraction and maintain proper alignment.

                        </div>

                    </div>



                    <div className="grid grid-cols-1 gap-3">

                        <a 

                            href={`https://www.youtube.com/results?search_query=how+to+do+${exercise.name.replace(/\s/g, '+')}+exercise+form`}

                            target="_blank"

                            rel="noopener noreferrer"

                            className="flex items-center justify-between p-4 bg-slate-800 hover:bg-red-600 hover:text-white border border-slate-700 hover:border-red-500 rounded-xl transition-all group"

                        >

                            <div className="flex items-center gap-3">

                                <Youtube size={24} className="text-red-500 group-hover:text-white transition-colors" />

                                <div className="flex flex-col">

                                    <span className="font-bold">Watch Video Tutorial</span>

                                    <span className="text-xs text-slate-400 group-hover:text-white/80">Search on YouTube</span>

                                </div>

                            </div>

                            <ExternalLink size={18} className="opacity-50 group-hover:opacity-100" />

                        </a>



                        <button 

                            onClick={() => onAskAI(`Explain proper form and common mistakes for ${exercise.name}`)}

                            className="flex items-center justify-between p-4 bg-slate-800 hover:bg-purple-600 hover:text-white border border-slate-700 hover:border-purple-500 rounded-xl transition-all group"

                        >

                            <div className="flex items-center gap-3">

                                <Sparkles size={24} className="text-purple-500 group-hover:text-white transition-colors" />

                                <div className="flex flex-col text-left">

                                    <span className="font-bold">Ask AI Coach</span>

                                    <span className="text-xs text-slate-400 group-hover:text-white/80">Get instant form tips & cues</span>

                                </div>

                            </div>

                            <ChevronRight size={18} className="opacity-50 group-hover:opacity-100" />

                        </button>

                    </div>

                </div>



                <div className="bg-slate-950 p-4 border-t border-white/5 text-center">

                    <button onClick={onClose} className="text-sm text-slate-500 hover:text-slate-300">Close Details</button>

                </div>

            </div>

        </div>

    );

};



export default function FitnessApp() {

  const [user, setUser] = useState<FirebaseUser | null>(null);

  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');



  const [mode, setMode] = useState<'wizard' | 'ai_chat' | 'results' | 'landing'>('landing');

  const [activeTab, setActiveTab] = useState<'plan' | 'chat'>('plan');

  

  const [profile, setProfile] = useState<UserProfile>({

    name: '', goal: 'muscle', level: 'beginner', daysPerWeek: 3, equipment: 'gym', duration: '45'

  });

  

  const [plan, setPlan] = useState<WorkoutDay[] | null>(null);

  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  

  // Chat State

  const [messages, setMessages] = useState<Message[]>([

    { role: 'model', text: "Hello! I'm Titan, your AI performance coach. Tell me about your fitness goals. You can also upload screenshots of your current run times or heart rate data for analysis." }

  ]);

  const [pendingChatMsg, setPendingChatMsg] = useState<string | null>(null);



  // --- Auth & Data Loading ---

  useEffect(() => {

    const initAuth = async () => {

        const initialAuthToken = import.meta.env.VITE_INITIAL_AUTH_TOKEN;

        if (initialAuthToken) {

            await signInWithCustomToken(auth, initialAuthToken);

        } else {

            await signInAnonymously(auth);

        }

    };

    initAuth();

    return onAuthStateChanged(auth, setUser);

  }, []);



  // Load Data on Startup

  useEffect(() => {

    if (!user) return;

    const loadData = async () => {

        try {

            const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'fitnessData', 'currentSession');

            const snapshot = await getDoc(docRef);

            if (snapshot.exists()) {

                const data = snapshot.data();

                if (data.profile) setProfile(data.profile);

                if (data.plan) setPlan(data.plan);

                if (data.messages) setMessages(data.messages);

                if (data.mode) setMode(data.mode);

                // Don't auto-set activeTab, let them start fresh on view or default

            }

        } catch (err) {

            console.error("Error loading data", err);

        }

    };

    loadData();

  }, [user]);



  // Auto-Save Effect (Debounced)

  useEffect(() => {

      if (!user) return;

      setSaveStatus('saving');

      

      const timeoutId = setTimeout(async () => {

          try {

              const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'fitnessData', 'currentSession');

              await setDoc(docRef, {

                  profile,

                  plan,

                  messages,

                  mode,

                  lastUpdated: new Date()

              }, { merge: true });

              setSaveStatus('saved');

          } catch (err: any) {

              console.error("Error saving data", err);

              // Don't show error for permission denied if Firestore isn't set up yet
              // This is expected if the user hasn't configured Firestore
              if (err?.code === 'permission-denied' || err?.code === 'unavailable') {
                  // Silently fail - Firestore might not be configured yet
                  setSaveStatus('saved');
              } else {
                  setSaveStatus('error');
              }

          }

      }, 1500); // 1.5s debounce



      return () => clearTimeout(timeoutId);

  }, [user, profile, plan, messages, mode]);





  const handleManualGenerate = () => {

    const generated = generateManualPlan(profile);

    setPlan(generated);

    setMode('results');

    setActiveTab('plan');

    

    if (messages.length <= 1) {

        setMessages(prev => [

            ...prev, 

            { role: 'model', text: "I see you've generated a plan using the quick builder. I'm here if you want to customize it further or analyze your progress photos/data!" }

        ]);

    }

  };



  const handlePlanGenerated = (generatedPlan: WorkoutDay[]) => {

      setPlan(generatedPlan);

      setMode('results');

      setActiveTab('plan');

  };



  const handleAskAI = (question: string) => {

      setSelectedExercise(null); 

      setActiveTab('chat');

      setPendingChatMsg(question);

  };



  const reset = () => {

    setMode('landing');

    setPlan(null);

    setMessages([{ role: 'model', text: "Hello! I'm Titan, your AI performance coach. Tell me about your fitness goals. You can also upload screenshots of your current run times or heart rate data for analysis." }]);

    setActiveTab('plan');

    setSelectedExercise(null);

  };



  // --- Render ---

  

  const SaveIndicator = () => (

      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold text-slate-500 bg-slate-900/50 px-2 py-1 rounded-md border border-white/5">

          {saveStatus === 'saving' && <><Activity size={10} className="animate-spin text-blue-500" /> Saving...</>}

          {saveStatus === 'saved' && <><CheckCircle size={10} className="text-green-500" /> Saved</>}

          {saveStatus === 'error' && (
              <div className="flex items-center gap-1" title="Firestore may not be configured. Check browser console for details.">
                  <span className="text-red-500">Error saving</span>
              </div>
          )}

      </div>

  );



  // ... (Shared Landing Page Logic)

  if (mode === 'landing') {

    return (

        <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col items-center justify-center p-4 relative overflow-hidden">

             {/* Background decoration */}

             <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">

                 <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]" />

                 <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-purple-600/20 rounded-full blur-[100px]" />

             </div>



             <div className="absolute top-4 right-4 z-20">

                 <SaveIndicator />

             </div>



             <div className="text-center max-w-2xl z-10">

                <div className="flex justify-center mb-6">

                    <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-4 rounded-2xl shadow-xl shadow-blue-900/50">

                        <Activity size={48} className="text-white" />

                    </div>

                </div>

                <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400 mb-6 tracking-tight">

                    Fitness Architect

                </h1>

                <p className="text-lg text-slate-400 mb-10 leading-relaxed">

                    Generate a scientifically structured workout plan. Choose the manual wizard for a quick routine, or consult our AI Coach to analyze your data and build a custom strategy.

                </p>



                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-lg mx-auto">

                    <button 

                        onClick={() => setMode('wizard')}

                        className="group flex flex-col items-center p-6 bg-slate-900/50 hover:bg-slate-800 border border-white/10 hover:border-blue-500/50 rounded-2xl transition-all duration-300"

                    >

                        <Calendar className="mb-3 text-blue-400 group-hover:scale-110 transition-transform" size={32} />

                        <span className="font-bold text-lg mb-1">Quick Builder</span>

                        <span className="text-xs text-slate-500">Standard splits & routines</span>

                    </button>



                    <button 

                        onClick={() => setMode('ai_chat')}

                        className="group flex flex-col items-center p-6 bg-slate-900/50 hover:bg-slate-800 border border-white/10 hover:border-purple-500/50 rounded-2xl transition-all duration-300 relative overflow-hidden"

                    >

                        <div className="absolute top-0 right-0 p-2 opacity-50"><Sparkles size={16} className="text-purple-400 animate-pulse"/></div>

                        <MessageCircle className="mb-3 text-purple-400 group-hover:scale-110 transition-transform" size={32} />

                        <span className="font-bold text-lg mb-1">AI Coach</span>

                        <span className="text-xs text-slate-500">Interactive & Multimodal</span>

                    </button>

                </div>

             </div>

        </div>

    );

  }



  // --- AI Chat Mode (Initial) ---

  if (mode === 'ai_chat') {

    return (

        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">

            <div className="bg-slate-900 border-b border-white/5 p-4 flex items-center justify-between sticky top-0 z-20 shadow-md">

                <div className="flex items-center gap-3">

                    <div className="bg-purple-600 p-2 rounded-lg"><Bot size={20} className="text-white"/></div>

                    <div>

                        <h2 className="font-bold text-white">Titan AI Coach</h2>

                        <p className="text-xs text-slate-400">Performance Consultant</p>

                    </div>

                </div>

                <div className="flex items-center gap-3">

                    <SaveIndicator />

                    <button onClick={reset} className="text-slate-400 hover:text-white transition-colors">

                        <RotateCcw size={20} />

                    </button>

                </div>

            </div>



            <ChatInterface 

                messages={messages} 

                setMessages={setMessages} 

                onPlanGenerated={handlePlanGenerated}

                pendingMessage={pendingChatMsg}

                clearPending={() => setPendingChatMsg(null)}

            />

        </div>

    );

  }



  // --- Wizard Mode ---

  if (mode === 'wizard') {

    return (

      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-10">

         <div className="bg-slate-900 border-b border-white/5 p-4 flex items-center justify-between mb-8">

            <div className="flex items-center gap-3">

                <button onClick={reset} className="hover:bg-slate-800 p-2 rounded-full transition-colors"><ChevronRight className="rotate-180" size={20}/></button>

                <h2 className="font-bold text-white">Quick Builder</h2>

            </div>

            <SaveIndicator />

         </div>



         <div className="max-w-2xl mx-auto px-4">

            <div className="bg-slate-900/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6 md:p-8 shadow-2xl">

              <div className="mb-4">

                <label className="block text-sm font-medium text-slate-300 mb-2">What is your primary goal?</label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                    {[{id: 'muscle', l: 'Build Muscle', i: Dumbbell}, {id: 'weight_loss', l: 'Lose Weight', i: Flame}, {id: 'strength', l: 'Build Strength', i: Trophy}, {id: 'endurance', l: 'Endurance', i: HeartPulse}].map(opt => (

                        <button key={opt.id} 

                            onClick={() => setProfile({...profile, goal: opt.id as Goal})}

                            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border transition-all w-full ${profile.goal === opt.id ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}

                        >

                            <opt.i size={18} /> <span className="font-medium">{opt.l}</span>

                        </button>

                    ))}

                </div>

              </div>

              

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">

                 <div>

                    <label className="block text-sm font-medium text-slate-300 mb-2">Experience</label>

                    <div className="flex flex-col gap-2">

                        {['beginner', 'intermediate', 'advanced'].map(l => (

                             <button key={l} onClick={() => setProfile({...profile, level: l as ExperienceLevel})} className={`px-4 py-2 text-left rounded-lg text-sm border ${profile.level === l ? 'bg-blue-600/20 border-blue-500 text-blue-200' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>{l.charAt(0).toUpperCase() + l.slice(1)}</button>

                        ))}

                    </div>

                 </div>

                 <div>

                    <label className="block text-sm font-medium text-slate-300 mb-2">Equipment</label>

                    <div className="flex flex-col gap-2">

                        {[{v: 'gym', l: 'Full Gym'}, {v: 'dumbbells', l: 'Dumbbells Only'}, {v: 'bodyweight', l: 'Bodyweight'}].map(e => (

                             <button key={e.v} onClick={() => setProfile({...profile, equipment: e.v as Equipment})} className={`px-4 py-2 text-left rounded-lg text-sm border ${profile.equipment === e.v ? 'bg-blue-600/20 border-blue-500 text-blue-200' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>{e.l}</button>

                        ))}

                    </div>

                 </div>

              </div>



               <div className="mb-6">

                 <label className="block text-sm font-medium text-slate-300 mb-2">Frequency: {profile.daysPerWeek} Days/Week</label>

                 <input type="range" min="2" max="6" value={profile.daysPerWeek} onChange={(e) => setProfile({...profile, daysPerWeek: parseInt(e.target.value)})} className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500" />

               </div>



               <button onClick={handleManualGenerate} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2">

                  Generate Plan <ChevronRight size={20}/>

               </button>

            </div>

         </div>

      </div>

    );

  }



  // --- Results Mode (With Tabs) ---

  return (

    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col">

      {selectedExercise && (

        <ExerciseModal 

            exercise={selectedExercise} 

            onClose={() => setSelectedExercise(null)} 

            onAskAI={handleAskAI}

        />

      )}



      {/* Sticky Header */}

      <div className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-white/10 px-4 py-4 flex items-center justify-between shrink-0">

        <div className="flex items-center gap-3">

           <div className="bg-blue-600 p-2 rounded-lg">

              <Activity size={20} className="text-white" />

           </div>

           <div>

             <h2 className="font-bold text-white leading-tight">Your Strategy</h2>

             <p className="text-xs text-slate-400">Plan & Analysis</p>

           </div>

        </div>

        <div className="flex items-center gap-3">

            <SaveIndicator />

            <button 

            onClick={reset}

            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white px-3 py-2 hover:bg-white/5 rounded-lg transition-colors"

            >

            <RotateCcw size={16} /> Start Over

            </button>

        </div>

      </div>



      {/* Tabs */}

      <div className="flex justify-center p-4 pb-0 shrink-0">

          <div className="bg-slate-900 p-1 rounded-xl flex border border-white/5">

              <button 

                onClick={() => setActiveTab('plan')}

                className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'plan' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-300'}`}

              >

                  Workout Plan

              </button>

              <button 

                onClick={() => setActiveTab('chat')}

                className={`px-6 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'chat' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-300'}`}

              >

                  <Sparkles size={14} /> AI Coach

              </button>

          </div>

      </div>



      {/* Content Area */}

      <div className="flex-1 overflow-hidden flex flex-col">

          {activeTab === 'plan' ? (

             <div className="overflow-y-auto p-4 max-w-4xl mx-auto w-full pb-12">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 mt-4">

                    <div className="bg-slate-900 border border-white/10 p-4 rounded-xl flex items-center gap-4">

                        <div className="p-3 bg-purple-500/10 text-purple-400 rounded-lg"><Calendar size={24}/></div>

                        <div>

                            <p className="text-xs text-slate-400 uppercase tracking-wider">Schedule</p>

                            <p className="font-bold">{plan?.length || 0} Sessions / Week</p>

                        </div>

                    </div>

                    <div className="bg-slate-900 border border-white/10 p-4 rounded-xl flex items-center gap-4">

                        <div className="p-3 bg-orange-500/10 text-orange-400 rounded-lg"><Info size={24}/></div>

                        <div>

                            <p className="text-xs text-slate-400 uppercase tracking-wider">Focus</p>

                            <p className="font-bold">Performance</p>

                        </div>

                    </div>

                </div>



                <div className="space-y-6">

                {plan?.map((day, idx) => (

                    <div key={idx} className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden shadow-lg">

                    <div className="bg-white/5 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-white/5">

                        <div className="flex items-center gap-3">

                        <span className="bg-blue-600 text-xs font-bold px-2 py-1 rounded text-white uppercase tracking-wider">

                            {day.title}

                        </span>

                        <h3 className="text-xl font-bold text-white">{day.focus}</h3>

                        </div>

                    </div>

                    

                    <div className="p-0">

                        <div className="overflow-x-auto">

                        <table className="w-full text-left text-sm">

                            <thead className="bg-slate-950/30 text-slate-400 uppercase text-xs font-semibold">

                            <tr>

                                <th className="px-6 py-3">Exercise</th>

                                <th className="px-6 py-3">Sets</th>

                                <th className="px-6 py-3">Reps</th>

                                <th className="px-6 py-3">Rest/Notes</th>

                            </tr>

                            </thead>

                            <tbody className="divide-y divide-white/5">

                            {day.exercises.map((ex, i) => (

                                <tr 

                                    key={i} 

                                    onClick={() => setSelectedExercise(ex)}

                                    className="hover:bg-white/5 transition-colors cursor-pointer group"

                                >

                                <td className="px-6 py-4 font-medium text-slate-200 flex items-center gap-2">

                                    <PlayCircle size={16} className="text-blue-500 opacity-50 group-hover:opacity-100 transition-opacity" />

                                    <span className="group-hover:text-blue-400 transition-colors underline decoration-dotted underline-offset-4 decoration-slate-600 group-hover:decoration-blue-500">

                                        {ex.name}

                                    </span>

                                </td>

                                <td className="px-6 py-4 text-slate-400">{ex.sets}</td>

                                <td className="px-6 py-4 text-slate-400">{ex.reps}</td>

                                <td className="px-6 py-4 text-slate-400 text-xs">

                                    <div className="flex flex-col">

                                        <span>{ex.rest}</span>

                                        {ex.note && <span className="text-slate-500 italic mt-1">{ex.note}</span>}

                                    </div>

                                </td>

                                </tr>

                            ))}

                            </tbody>

                        </table>

                        </div>

                    </div>

                    </div>

                ))}

                </div>

                <div className="mt-8 mb-12 text-center">

                    <p className="text-xs text-slate-500 max-w-lg mx-auto">

                        This plan is generated based on general fitness principles. Always consult with a physician or fitness professional before starting a new workout program.

                    </p>

                </div>

             </div>

          ) : (

            <div className="flex-1 bg-slate-950 max-w-3xl mx-auto w-full border-x border-white/5 h-full overflow-hidden">

                <ChatInterface 

                    messages={messages} 

                    setMessages={setMessages} 

                    onPlanGenerated={handlePlanGenerated}

                    pendingMessage={pendingChatMsg}

                    clearPending={() => setPendingChatMsg(null)}

                />

            </div>

          )}

      </div>

    </div>

  );

}

