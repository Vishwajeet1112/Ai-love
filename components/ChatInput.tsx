
import React from 'react';
import { SendIcon, MicrophoneIcon } from './Icons';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  input: string;
  setInput: (value: string) => void;
  isRecording: boolean;
  toggleRecording: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading, input, setInput, isRecording, toggleRecording }) => {

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading && !isRecording) {
      onSendMessage(input.trim());
    }
  };

  const placeholderText = isRecording ? "सुनो, मैं सुन रहा हूँ..." : "अपने दिल की बात कहो...";

  return (
    <div className="bg-white/80 backdrop-blur-md p-4 border-t border-rose-100 shadow-[0_-4px_10px_rgba(251,113,133,0.05)]">
      <form onSubmit={handleSubmit} className="flex items-center space-x-3 max-w-4xl mx-auto">
        <div className="relative flex-1">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={placeholderText}
            disabled={isLoading || isRecording}
            className="w-full px-5 py-3.5 bg-white border border-rose-200 rounded-full text-rose-950 text-lg focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent transition-all duration-300 placeholder-rose-300 shadow-inner"
            aria-label="संदेश लिखें"
          />
        </div>
        <button
          type="button"
          onClick={toggleRecording}
          disabled={isLoading}
          className={`p-3.5 rounded-full text-white hover:bg-rose-600 active:bg-rose-700 disabled:bg-rose-200 disabled:cursor-not-allowed transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex-shrink-0 ${isRecording ? 'bg-red-500 animate-pulse ring-4 ring-red-100' : 'bg-rose-400'}`}
          aria-label={isRecording ? "Recording Roko" : "Recording Shuru Karo"}
        >
          <MicrophoneIcon className="w-6 h-6" />
        </button>
        <button
          type="submit"
          disabled={isLoading || isRecording || !input.trim()}
          className="p-3.5 rounded-full bg-rose-500 text-white hover:bg-rose-600 active:bg-rose-700 disabled:bg-rose-200 disabled:cursor-not-allowed transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex-shrink-0"
          aria-label="Bhejo"
        >
          <SendIcon className="w-6 h-6" />
        </button>
      </form>
    </div>
  );
};

export default ChatInput;
