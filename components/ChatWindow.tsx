import React, { useRef, useEffect } from 'react';
import { Message } from '../types';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  onPlayAudio: (message: Message) => void;
  onStopAudio: () => void;
  isSpeaking: boolean;
  currentSpeakingMessageId: string | null;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading, onPlayAudio, onStopAudio, isSpeaking, currentSpeakingMessageId }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <div ref={scrollRef} className="flex-1 p-6 space-y-6 overflow-y-auto">
      {messages.map((msg) => (
        <MessageBubble
          key={msg.id}
          message={msg}
          onPlayAudio={onPlayAudio}
          onStopAudio={onStopAudio}
          isSpeaking={isSpeaking}
          currentSpeakingMessageId={currentSpeakingMessageId}
        />
      ))}
      {isLoading && <TypingIndicator />}
    </div>
  );
};

export default ChatWindow;