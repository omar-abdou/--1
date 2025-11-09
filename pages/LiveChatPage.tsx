import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob } from '@google/genai';
import { encode, decode, decodeAudioData } from '../utils/audioUtils';
import MicrophoneIcon from '../components/icons/MicrophoneIcon';

const LiveChatPage: React.FC = () => {
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcription, setTranscription] = useState<{ user: string; model: string; history: { sender: string; text: string }[] }>({
    user: '',
    model: '',
    history: [],
  });

  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const stopAudioPlayback = () => {
    if (outputAudioContextRef.current) {
        audioSourcesRef.current.forEach(source => {
            try { source.stop(); } catch (e) { /* already stopped */ }
        });
        audioSourcesRef.current.clear();
        nextStartTimeRef.current = 0;
    }
  };
  
  const stopMicrophone = () => {
      if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach(track => track.stop());
          mediaStreamRef.current = null;
      }
      if (scriptProcessorRef.current) {
          scriptProcessorRef.current.disconnect();
          scriptProcessorRef.current = null;
      }
  };
  
  const cleanup = useCallback(() => {
    stopAudioPlayback();
    stopMicrophone();

    if(sessionPromiseRef.current) {
        sessionPromiseRef.current.then(session => session.close()).catch(console.error);
        sessionPromiseRef.current = null;
    }
    
    if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
      inputAudioContextRef.current.close();
    }
    if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
      outputAudioContextRef.current.close();
    }
    
    setIsSessionActive(false);
    setIsListening(false);
  }, []);

  const startSession = async () => {
    setErrorMessage(null); // Clear previous errors

    // 1. Request permissions first
    try {
        mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
        console.error('Error getting user media:', err);
        let message = 'حدث خطأ أثناء الوصول إلى الميكروفون.';
        if (err instanceof DOMException) {
            if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                message = 'تم رفض الوصول إلى الميكروفون. الرجاء السماح بالوصول في إعدادات المتصفح لاستخدام هذه الميزة.';
            } else if (err.name === 'NotFoundError') {
                message = 'لم يتم العثور على ميكروفون. يرجى توصيل ميكروفون والمحاولة مرة أخرى.';
            }
        }
        setErrorMessage(message);
        return;
    }

    // 2. If permission granted, connect to Gemini
    try {
      if (!process.env.API_KEY) {
        setErrorMessage('API_KEY environment variable not set.');
        return;
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      setIsSessionActive(true);
      setTranscription({ user: '', model: '', history: [] });

      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            console.log('Session opened.');
            setIsListening(true);
            const source = inputAudioContextRef.current!.createMediaStreamSource(mediaStreamRef.current!);
            scriptProcessorRef.current = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob: Blob = {
                data: encode(new Uint8Array(new Int16Array(inputData.map(f => f * 32768)).buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              if (sessionPromiseRef.current) {
                sessionPromiseRef.current.then((session) => {
                  session.sendRealtimeInput({ media: pcmBlob });
                });
              }
            };
            source.connect(scriptProcessorRef.current);
            scriptProcessorRef.current.connect(inputAudioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              setTranscription(prev => ({ ...prev, user: prev.user + message.serverContent!.inputTranscription!.text }));
            }
            if (message.serverContent?.outputTranscription) {
              setTranscription(prev => ({ ...prev, model: prev.model + message.serverContent!.outputTranscription!.text }));
            }
            if (message.serverContent?.turnComplete) {
              setTranscription(prev => {
                const fullInput = prev.user + (message.serverContent?.inputTranscription?.text || '');
                const fullOutput = prev.model + (message.serverContent?.outputTranscription?.text || '');
                if (fullInput.trim() === '' && fullOutput.trim() === '') return prev;
                const newHistory = [...prev.history];
                if (fullInput.trim()) newHistory.push({ sender: 'user', text: fullInput });
                if (fullOutput.trim()) newHistory.push({ sender: 'model', text: fullOutput });

                return { user: '', model: '', history: newHistory };
              });
            }
            if(message.serverContent?.interrupted){
                stopAudioPlayback();
            }

            const audioDataB64 = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioDataB64 && outputAudioContextRef.current) {
              const audioBytes = decode(audioDataB64);
              const audioBuffer = await decodeAudioData(audioBytes, outputAudioContextRef.current, 24000, 1);
              const source = outputAudioContextRef.current.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputAudioContextRef.current.destination);
              
              const currentTime = outputAudioContextRef.current.currentTime;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, currentTime);

              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;

              audioSourcesRef.current.add(source);
              source.onended = () => {
                  audioSourcesRef.current.delete(source);
              }
            }
          },
          onerror: (e: ErrorEvent) => {
            console.error('Session error:', e);
            setErrorMessage('انقطع الاتصال. يرجى المحاولة مرة أخرى.');
            cleanup();
          },
          onclose: (e: CloseEvent) => {
            console.log('Session closed.');
            cleanup();
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: 'You are a helpful assistant for a young inventor named Mohammed. Speak in Arabic.',
        },
      });

    } catch (error) {
      console.error('Failed to start session:', error);
      setErrorMessage('فشل الاتصال بخدمة المحادثة المباشرة.');
      cleanup();
    }
  };

  useEffect(() => {
    return () => {
        cleanup();
    };
  }, [cleanup]);

  return (
    <div className="flex flex-col h-full bg-light-bg dark:bg-dark-bg p-4">
      <h1 className="text-2xl font-bold text-center text-primary dark:text-secondary mb-4">المحادثة المباشرة</h1>
      
      {errorMessage && (
        <div className="bg-red-100 border-r-4 border-red-500 text-red-700 p-4 rounded-lg relative mb-4" role="alert">
          <p className="font-bold">خطأ!</p>
          <p>{errorMessage}</p>
        </div>
      )}

      <div className="flex-grow bg-white dark:bg-dark-card rounded-lg p-4 space-y-2 overflow-y-auto">
        {transcription.history.map((entry, index) => (
            <div key={index} className={`p-2 rounded-lg ${entry.sender === 'user' ? 'text-right' : 'text-left'}`}>
                <span className={`font-bold ${entry.sender === 'user' ? 'text-primary' : 'text-accent'}`}>{entry.sender === 'user' ? 'أنت' : 'المساعد'}: </span>
                <span>{entry.text}</span>
            </div>
        ))}
        {transcription.user && <div className="p-2 text-right text-gray-500"><span className="font-bold text-primary">أنت: </span>{transcription.user}</div>}
        {transcription.model && <div className="p-2 text-left text-gray-500"><span className="font-bold text-accent">المساعد: </span>{transcription.model}</div>}
      </div>
      <div className="flex-shrink-0 pt-4 flex justify-center items-center">
        {!isSessionActive ? (
          <button
            onClick={startSession}
            className="p-4 bg-primary text-white rounded-full shadow-lg transition-transform transform hover:scale-105"
            aria-label="بدء المحادثة الصوتية"
          >
            <MicrophoneIcon className="w-8 h-8" />
          </button>
        ) : (
          <button
            onClick={cleanup}
            className="p-4 bg-red-500 text-white rounded-full shadow-lg"
            aria-label="إيقاف المحادثة الصوتية"
          >
            <div className="w-8 h-8 flex items-center justify-center">
                <div className="w-4 h-4 bg-white rounded-sm"></div>
            </div>
          </button>
        )}
      </div>
       <p className="text-center text-sm text-gray-500 mt-2 h-5">
        {isSessionActive ? (isListening ? '... أنا أستمع' : '... جاري الاتصال') : 'اضغط على الميكروفون لبدء المحادثة'}
      </p>
    </div>
  );
};

export default LiveChatPage;
