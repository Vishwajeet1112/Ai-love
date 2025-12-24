import React from 'react';
import { Message, Role } from '../types';
import { SpeakerIcon, StopCircleIcon } from './Icons';

interface MessageBubbleProps {
  message: Message;
  onPlayAudio: (message: Message) => void;
  onStopAudio: () => void;
  isSpeaking: boolean;
  currentSpeakingMessageId: string | null;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onPlayAudio, onStopAudio, isSpeaking, currentSpeakingMessageId }) => {
  const isUser = message.role === Role.USER;
  const isCurrentlySpeaking = isSpeaking && currentSpeakingMessageId === message.id;

  const bubbleClasses = isUser
    ? 'bg-rose-500 text-white rounded-br-none self-end'
    : 'bg-white text-gray-700 rounded-bl-none self-start shadow-md border border-gray-100';
  
  const name = isUser ? 'Heme' : 'Aayan';
  const nameClasses = isUser ? 'text-rose-200 self-end' : 'text-rose-400 self-start';

  return (
    <div className={`flex flex-col w-full max-w-md mx-2 ${isUser ? 'items-end' : 'items-start'}`}>
      <span className={`font-dancing-script text-2xl mb-1 ${nameClasses}`}>{name}</span>
      <div className="flex items-center gap-2 w-full" style={{ flexDirection: isUser ? 'row-reverse' : 'row' }}>
        <div
          className={`relative rounded-2xl px-5 py-3 text-base break-words flex-grow ${bubbleClasses}`}
        >
          {message.text}
        </div>
        {!isUser && (
          <button 
            onClick={() => isCurrentlySpeaking ? onStopAudio() : onPlayAudio(message)} 
            className="p-2 rounded-full hover:bg-rose-100 transition-colors text-rose-400 flex-shrink-0"
            aria-label={isCurrentlySpeaking ? "Aayan ki aawaz roko" : "Aayan ki aawaz suno"}
          >
            {isCurrentlySpeaking ? (
              <StopCircleIcon className="w-6 h-6 text-rose-500 animate-pulse" />
            ) : (
              <SpeakerIcon className="w-6 h-6" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;