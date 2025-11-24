
import React, { useState, useRef, useEffect } from 'react';
import { SectionId } from '../types';
import { Send, RefreshCw, Paperclip, X, Zap, Mail, AlertTriangle } from 'lucide-react';
import RevealOnScroll from './RevealOnScroll';
import { useSound } from '../context/SoundContext';

interface Log {
  type: 'system' | 'user' | 'error' | 'success';
  content: string;
}

interface ContactTerminalProps {
    godMode?: boolean;
}

const ContactTerminal: React.FC<ContactTerminalProps> = ({ godMode = false }) => {
  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [logs, setLogs] = useState<Log[]>([
    { type: 'system', content: 'Initializing Uplink Protocol...' },
    { type: 'system', content: 'Target: AUGUST_MAIN_SERVER [SECURE]' },
    { type: 'success', content: 'CHANNEL OPEN. Ready for transmission.' },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { play } = useSound();

  const MAX_CHARS = godMode ? 999999 : 2000; 

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, input, attachment]); 

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    play('click');
    
    if (!input.trim() && !attachment) {
        play('error');
        setLogs(prev => [...prev, { type: 'error', content: 'ERROR: Empty payload. Please input text or file.' }]);
        return;
    }

    if (input.length > MAX_CHARS) {
        play('error');
        setLogs(prev => [...prev, { type: 'error', content: `ERROR: Payload exceeds buffer size.` }]);
        return;
    }

    const userContent = input.trim();
    const fileContent = attachment ? `[ATTACHMENT: ${attachment.name}]` : '';
    
    setLogs(prev => [...prev, { type: 'user', content: `> ${userContent} ${fileContent}` }]);
    
    const currentInput = input;
    setInput('');
    setAttachment(null);
    setIsLoading(true);
    
    if (inputRef.current) {
        inputRef.current.style.height = 'auto';
    }

    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, godMode ? 0 : ms));

    try {
        await delay(500);

        if (attachment) {
             setLogs(prev => [...prev, { type: 'system', content: `UPLOADING BINARY DATA: ${attachment.name}... 100%` }]);
             await delay(300);
        }

        setLogs(prev => [...prev, { type: 'system', content: 'Encrypting packet...' }]);
        await delay(600);
        
        setIsLoading(false);
        play('success');

        const ticketId = Math.floor(Math.random() * 99999).toString(16).toUpperCase();

        setLogs(prev => [
            ...prev, 
            { type: 'system', content: `Routing to SMTP Relay... OK` },
            { type: 'success', content: `TRANSMISSION SENT SUCCESSFULLY.` },
            { type: 'success', content: `Receipt #${ticketId} generated. August will respond shortly.` }
        ]);

    } catch (error) {
        setIsLoading(false);
        play('error');
        setLogs(prev => [...prev, { type: 'error', content: 'Uplink Failure. Retrying...' }]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    } else {
       play('typing');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        play('success');
        setAttachment(e.target.files[0]);
        inputRef.current?.focus();
    }
  };

  const borderColor = godMode ? 'border-brand-gold' : 'border-orange-500';
  const textColor = godMode ? 'text-brand-gold' : 'text-orange-500';

  return (
    <section id={SectionId.CONTACT} className="py-24 relative z-10 pb-40">
      <div className="container mx-auto px-6 max-w-4xl">
        <RevealOnScroll>
            <div className="mb-12 text-center">
                <h2 className="text-4xl font-display font-bold text-white mb-4">
                    Direct <span className={textColor}>Uplink</span>
                </h2>
                <p className="text-gray-400">Establish a secure connection to send a project proposal or inquiry.</p>
            </div>
        </RevealOnScroll>
        
        <RevealOnScroll delay={200}>
            <div 
                className={`bg-[#0c0c0c] border rounded-lg overflow-hidden shadow-2xl font-mono text-sm md:text-base relative group transition-all duration-500 ${godMode ? 'border-brand-gold/50 shadow-[0_0_30px_rgba(255,215,0,0.15)]' : `border-gray-800 hover:${borderColor} hover:shadow-[0_0_30px_rgba(255,165,0,0.1)]`}`}
                onClick={() => inputRef.current?.focus()}
            >
                {/* Header */}
                <div className="bg-gray-900 px-4 py-2 border-b border-gray-800 flex items-center justify-between select-none">
                    <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                        <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                        <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                    </div>
                    <div className={`text-xs font-bold tracking-widest ${textColor} flex items-center gap-2`}>
                        <Mail size={12} /> SECURE_SMTP_TUNNEL
                    </div>
                    <div className="text-xs text-gray-600">PORT: 443</div>
                </div>

                {/* Body */}
                <div 
                    ref={scrollRef}
                    className="p-6 h-[300px] overflow-y-auto custom-scrollbar space-y-2 cursor-text relative"
                >
                    <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                        <Zap size={150} />
                    </div>

                    {logs.map((log, i) => (
                        <div key={i} className={`break-words leading-relaxed ${
                            log.type === 'error' ? 'text-red-500' :
                            log.type === 'success' ? (godMode ? 'text-brand-gold' : 'text-green-400') :
                            log.type === 'user' ? 'text-white font-bold' :
                            'text-gray-500 text-xs'
                        }`}>
                            {log.type === 'user' && <span className={`mr-2 text-[10px] uppercase border px-1 rounded select-none ${godMode ? 'border-brand-gold text-brand-gold' : 'border-orange-500 text-orange-500'}`}>DATA</span>}
                            {log.content}
                        </div>
                    ))}
                    
                    {isLoading && (
                         <div className={`${textColor} animate-pulse flex items-center gap-2`}>
                             <span className="w-2 h-2 bg-current rounded-full"></span>
                             TRANSMITTING DATA PACKETS...
                         </div>
                    )}

                    {/* Input Area */}
                    <div className="pt-4 mt-2 border-t border-gray-800/50">
                        {/* Staging */}
                        {attachment && (
                                <div className={`mb-2 inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded text-xs border ${godMode ? 'text-brand-gold border-brand-gold/30' : 'text-orange-500 border-orange-500/30'}`}>
                                    <Paperclip size={12} />
                                    STAGED: {attachment.name}
                                    <button 
                                    onClick={(e) => { e.stopPropagation(); setAttachment(null); }}
                                    className="hover:text-red-400 ml-2"
                                    >
                                        <X size={12} />
                                    </button>
                                </div>
                        )}

                        <div className="flex gap-3 items-start">
                            <span className={`${textColor} font-bold mt-[2px] select-none`}>$</span>
                            <textarea
                                ref={inputRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                disabled={isLoading}
                                className="w-full bg-transparent border-none outline-none resize-none text-white placeholder-gray-700 overflow-hidden leading-relaxed"
                                placeholder={isLoading ? "" : "Enter transmission..."}
                                rows={1}
                                style={{ height: 'auto', minHeight: '24px' }}
                                onInput={(e) => {
                                    const target = e.target as HTMLTextAreaElement;
                                    target.style.height = 'auto';
                                    target.style.height = `${target.scrollHeight}px`;
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="bg-gray-900/50 px-4 py-3 border-t border-gray-800 flex items-center justify-between">
                     <div className="flex gap-4">
                         <button 
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isLoading}
                            className="text-gray-500 hover:text-white transition-colors flex items-center gap-2 text-xs uppercase tracking-wider"
                         >
                             <Paperclip size={14} /> Attach File
                         </button>
                         <button 
                            type="button"
                            onClick={() => { setLogs([]); play('click'); }}
                            className="text-gray-500 hover:text-white transition-colors flex items-center gap-2 text-xs uppercase tracking-wider"
                         >
                             <RefreshCw size={14} /> Clear Log
                         </button>
                     </div>
                     
                     <div className="flex items-center gap-4">
                        <button 
                            onClick={(e) => handleSubmit(e)}
                            disabled={isLoading || (!input.trim() && !attachment)}
                            className={`px-6 py-2 rounded text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
                                isLoading || (!input.trim() && !attachment)
                                ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                                : godMode
                                    ? 'bg-brand-gold text-black hover:bg-white shadow-[0_0_15px_rgba(255,215,0,0.5)]'
                                    : 'bg-orange-500 text-black hover:bg-orange-400 shadow-[0_0_15px_rgba(255,165,0,0.5)]'
                            }`}
                        >
                            {godMode ? 'EXECUTE' : 'SEND'} <Send size={12} />
                        </button>
                     </div>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileSelect} />
            </div>
        </RevealOnScroll>
      </div>
    </section>
  );
};

export default ContactTerminal;
