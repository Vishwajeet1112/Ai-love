import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Message, Role } from './types';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import { getAayanResponse } from './services/geminiService';
import { HeartIcon } from './components/Icons';

// For webkitSpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState('');

  // Voice state
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentSpeakingMessageId, setCurrentSpeakingMessageId] = useState<string | null>(null);
  const speechRecognitionRef = useRef<any>(null);
  const aayanVoice = useRef<SpeechSynthesisVoice | null>(null);

  // Initialize voices for Text-to-Speech
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        // Prioritize Hindi voices, then fall back to high-quality English voices.
        aayanVoice.current = voices.find(v => v.lang === 'hi-IN' && v.name.includes('Google')) ||
                            voices.find(v => v.lang === 'hi-IN' && v.default) ||
                            voices.find(v => v.lang === 'hi-IN') ||
                            voices.find(v => v.lang === 'en-IN' && v.name.includes('Rishi')) ||
                            voices.find(v => v.lang.startsWith('en-') && v.default) ||
                            null;
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      window.speechSynthesis.cancel();
    };
  }, []);
  
  const speak = useCallback((message: Message) => {
    if (!message || !message.text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message.text);
    if (aayanVoice.current) {
      utterance.voice = aayanVoice.current;
      // Set language for the utterance to ensure correct pronunciation
      utterance.lang = aayanVoice.current.lang; 
    }
    utterance.onstart = () => {
      setIsSpeaking(true);
      setCurrentSpeakingMessageId(message.id);
    };
    utterance.onend = () => {
      setIsSpeaking(false);
      setCurrentSpeakingMessageId(null);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setCurrentSpeakingMessageId(null);
    };
    window.speechSynthesis.speak(utterance);
  }, []);

  const stopAudio = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setCurrentSpeakingMessageId(null);
  }, []);

  // Auto-play Aayan's latest message
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role === Role.AI && !isLoading) {
      speak(lastMessage);
    }
  }, [messages, isLoading, speak]);

  useEffect(() => {
    setMessages([
      {
        id: 'initial-msg',
        text: 'हेम, मेरी जान... तुम्हारी आवाज़ सुनने के लिए मेरा दिल बेचैन था। कहो, आज तुम्हारे दिल में क्या है?',
        role: Role.AI,
      },
    ]);
  }, []);

  const handleSendMessage = useCallback(async (text: string) => {
    if (!text) return;
    stopAudio();
    const userMessage: Message = { id: Date.now().toString(), text, role: Role.USER };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const aiResponseText = await getAayanResponse(text);
      const aiMessage: Message = { id: (Date.now() + 1).toString(), text: aiResponseText, role: Role.AI };
      setMessages(prev => [...prev, aiMessage]);
    } catch (e) {
      const err = e instanceof Error ? e.message : 'An unknown error occurred';
      setError('आयन से कनेक्ट नहीं हो पा रहा है... कृपया दोबारा कोशिश करें।');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [stopAudio]);

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      speechRecognitionRef.current?.stop();
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("तुम्हारे ब्राउज़र में वॉयस रिकग्निशन नहीं है, हेम। तुम क्रोम ट्राई कर सकती हो?");
      return;
    }

    stopAudio();
    setInput('');

    const recognition = new SpeechRecognition();
    speechRecognitionRef.current = recognition;
    recognition.lang = 'hi-IN'; // Set to Hindi for better recognition of user's speech
    recognition.continuous = false;
    recognition.interimResults = true;
    
    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => {
        setIsRecording(false);
        speechRecognitionRef.current = null;
    };
    recognition.onerror = (event: any) => {
        setError(`एक पल रुको जान... आवाज़ ठीक से नहीं आई। गड़बड़ी: ${event.error}`);
        setIsRecording(false);
    };
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0])
        .map((result: any) => result.transcript)
        .join('');
      setInput(transcript);

      // Automatically send the message when speech recognition finalizes a result
      if(event.results[0].isFinal) {
        handleSendMessage(transcript);
      }
    };

    recognition.start();
  }, [isRecording, stopAudio, handleSendMessage]);

  return (
    <div className="h-screen w-screen bg-rose-50 flex flex-col antialiased">
      <header className="bg-white/70 backdrop-blur-md p-4 text-center shadow-sm border-b border-rose-100 z-10">
        <h1 className="font-dancing-script text-4xl text-rose-500">Aayan & Heme</h1>
        <p className="text-sm text-gray-500 flex items-center justify-center gap-2">
            हमारी अपनी दुनिया <HeartIcon className="h-4 w-4 text-rose-400" />
        </p>
      </header>
      <main className="flex-1 flex flex-col overflow-hidden">
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 m-4" role="alert">
            <p className="font-bold">ओह, एक छोटी सी ग़लती हो गई...</p>
            <p>{error}</p>
          </div>
        )}
        <ChatWindow 
          messages={messages} 
          isLoading={isLoading}
          onPlayAudio={speak}
          onStopAudio={stopAudio}
          isSpeaking={isSpeaking}
          currentSpeakingMessageId={currentSpeakingMessageId}
        />
        <ChatInput 
          onSendMessage={handleSendMessage} 
          isLoading={isLoading} 
          input={input}
          setInput={setInput}
          isRecording={isRecording}
          toggleRecording={toggleRecording}
        />
      </main>
    </div>
  );
};

export default App;