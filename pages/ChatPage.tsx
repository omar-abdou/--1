import React, { useState, useRef, useEffect, useContext } from 'react';
// Fix: Add necessary imports from @google/genai
import { GoogleGenAI, Chat, GenerateContentResponse } from '@google/genai';
import { Message } from '../types';
import { SettingsContext } from '../contexts/SettingsContext';
import { AchievementsContext } from '../contexts/AchievementsContext';

const initialMessages: Message[] = [
  {
    id: 1,
    sender: 'bot',
    text: 'أهلاً يا محمد! مستعد لاكتشاف شيء جديد اليوم؟',
    quickReplies: ['تجربة سريعة', 'سؤال اليوم', 'مساعدة في واجب'],
  },
];

const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const settings = useContext(SettingsContext);
  const achievements = useContext(AchievementsContext);
  // Fix: Add a ref for the Chat instance
  const chatRef = useRef<Chat | null>(null);

  useEffect(() => {
    // Attempt to unlock the first chat achievement upon loading the page if a message has been sent
    const chatStats = JSON.parse(localStorage.getItem('chatStats') || '{}');
    if (chatStats.userMessages > 0) {
      achievements?.unlockAchievement('FIRST_CHAT');
    }

    // Fix: Initialize the chat session
    if (!process.env.API_KEY) {
      console.error("API_KEY is not set.");
      // Maybe show an error message to the user
      return;
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    chatRef.current = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: 'You are a friendly and helpful assistant for a young Arabic-speaking boy named Mohammed who is interested in science. Keep your answers concise, engaging, and suitable for a child. Use quick replies to guide the conversation.',
      }
    });

  }, [achievements]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSendMessage = async (text: string, isQuickReply: boolean = false) => {
    if (!text.trim() || !achievements || !chatRef.current) return;

    const userMessage: Message = {
      id: Date.now(),
      sender: 'user',
      text: text.trim(),
    };

    setMessages(prev => [...prev, userMessage]);
    if (!isQuickReply) {
      setUserInput('');
    }
    setIsLoading(true);

    // Achievements Logic
    const chatStats = JSON.parse(localStorage.getItem('chatStats') || '{"userMessages":0, "quickReplies":0}');
    chatStats.userMessages += 1;
    if (isQuickReply) {
      chatStats.quickReplies += 1;
    }
    localStorage.setItem('chatStats', JSON.stringify(chatStats));

    if (chatStats.userMessages === 1) {
      achievements.unlockAchievement('FIRST_CHAT');
    }
    if (chatStats.userMessages >= 5) {
      achievements.unlockAchievement('CURIOUS_MIND');
    }
    if (chatStats.quickReplies >= 3) {
      achievements.unlockAchievement('QUICK_LEARNER');
    }

    try {
      // Fix: Use Gemini API instead of mock service
      const response: GenerateContentResponse = await chatRef.current.sendMessage({ message: text.trim() });
      const botResponseText = response.text;
      
      // A simple heuristic to extract quick replies if the model provides them.
      // E.g. "Here are some options:\n[Option 1]\n[Option 2]"
      const quickReplyRegex = /\[([^\]]+)\]/g;
      const replies = botResponseText.match(quickReplyRegex)?.map(r => r.slice(1, -1));
      const mainText = botResponseText.replace(quickReplyRegex, '').trim();

      const botMessage: Message = {
        id: Date.now() + 1,
        sender: 'bot',
        text: mainText,
        quickReplies: replies,
      };
      
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Error sending message to Gemini:", error);
      const errorMessage: Message = {
        id: Date.now() + 1,
        sender: 'bot',
        text: 'عذراً، حدث خطأ ما. الرجاء المحاولة مرة أخرى.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(userInput, false);
  };

  const handleQuickReplyClick = (reply: string) => {
    handleSendMessage(reply, true);
  };
  
  const fontSizeClass = {
    sm: 'text-sm',
    base: 'text-base',
    lg: 'text-lg',
  }[settings?.fontSize || 'base'];

  return (
    <div className="flex flex-col h-full bg-light-bg dark:bg-dark-bg">
      <div className="flex-grow overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <div key={msg.id}>
            <div className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-2xl ${fontSizeClass} ${
                  msg.sender === 'user'
                    ? 'bg-primary text-white rounded-br-none'
                    : 'bg-white dark:bg-dark-card text-gray-800 dark:text-gray-200 rounded-bl-none'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>
                {msg.image && <img src={msg.image} alt="illustration" className="mt-2 rounded-lg" />}
              </div>
            </div>
            {index === messages.length - 1 && msg.quickReplies && !isLoading && (
              <div className="flex flex-wrap gap-2 mt-3 justify-start">
                {msg.quickReplies.map((reply, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuickReplyClick(reply)}
                    className="px-4 py-2 text-sm bg-secondary text-gray-800 font-semibold rounded-full hover:bg-yellow-400 transition-colors"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-end gap-2 justify-start">
            <div className="bg-white dark:bg-dark-card p-3 rounded-2xl rounded-bl-none">
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex-shrink-0 p-4 bg-white dark:bg-dark-card border-t border-gray-200 dark:border-gray-700">
        <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="اكتب سؤالك هنا..."
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-primary bg-gray-100 dark:bg-gray-800"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !userInput.trim()}
            className="p-3 bg-primary text-white rounded-full disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 transform rotate-180" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 0010 16h.002a1 1 0 00.725-.328l5 5a1 1 0 001.414-1.414l-5-5A1 1 0 0010.894 2.553z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;
