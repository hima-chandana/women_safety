import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, X, MessageSquare, Send } from 'lucide-react';

import { GoogleGenerativeAI } from '@google/generative-ai';

const VoiceChatbot: React.FC = () => {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<{ text: string, sender: 'user' | 'bot' }[]>([
        { text: "Hi! I'm your Safety Assistant. Ask me how to handle any situation.", sender: 'bot' }
    ]);
    const [isListening, setIsListening] = useState(false);
    const [inputText, setInputText] = useState("");

    // Speech Recognition Setup
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        if ('webkitSpeechRecognition' in window) {
            // @ts-ignore
            const speech = new window.webkitSpeechRecognition();
            speech.continuous = false;
            speech.lang = 'en-US';
            speech.interimResults = false;

            speech.onresult = (event: any) => {
                const transcript = event.results[0][0].transcript;
                handleUserMessage(transcript);
                setIsListening(false);
            };

            speech.onerror = () => setIsListening(false);
            speech.onend = () => setIsListening(false);

            recognitionRef.current = speech;
        }
    }, []);

    const speak = (text: string) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1;
        utterance.pitch = 1.1; // Slightly female/friendly pitch
        window.speechSynthesis.speak(utterance);
    };

    const handleUserMessage = async (text: string) => {
        setMessages(prev => [...prev, { text, sender: 'user' }]);

        try {
            const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
            if (!apiKey) {
                const errorMsg = "API key missing! Please add VITE_GEMINI_API_KEY to your .env file.";
                setMessages(prev => [...prev, { text: errorMsg, sender: 'bot' }]);
                speak(errorMsg);
                return;
            }

            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const prompt = `You are a Women's Safety Assistant named Shield AI. Someone is asking you: "${text}". Provide a concise, helpful, and empathetic safety response in 2-3 short sentences.`;

            const result = await model.generateContent(prompt);
            const response = result.response.text().replace(/\*/g, '');

            setMessages(prev => [...prev, { text: response, sender: 'bot' }]);
            speak(response);
        } catch (error: any) {
            console.error(error);
            const fallbackResponse = "I'm having trouble connecting to my AI right now. Stay safe or hit SOS!";
            setMessages(prev => [...prev, { text: fallbackResponse, sender: 'bot' }]);
            speak(fallbackResponse);
        }
    };

    const toggleMic = () => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
        } else {
            recognitionRef.current?.start();
            setIsListening(true);
        }
    };

    const handleSend = () => {
        if (inputText.trim()) {
            handleUserMessage(inputText);
            setInputText("");
        }
    };

    return (
        <>
            {/* Floating Trigger */}
            <button
                onClick={() => setOpen(!open)}
                style={{
                    position: 'fixed',
                    bottom: '90px', // Above Navigation
                    left: '20px',
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    background: 'var(--accent)',
                    border: 'none',
                    color: 'white',
                    zIndex: 1000,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}
            >
                {open ? <X size={24} /> : <MessageSquare size={24} />}
            </button>

            {/* Chat Interface */}
            {open && (
                <div className="glass-panel animate-enter" style={{
                    position: 'fixed',
                    bottom: '150px',
                    left: '20px',
                    width: '300px',
                    height: '400px',
                    zIndex: 1001,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    background: 'rgba(30, 41, 59, 0.95)',
                    border: '1px solid rgba(255,255,255,0.1)'
                }}>
                    {/* Header */}
                    <div style={{ padding: '15px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ background: 'var(--accent)', padding: '6px', borderRadius: '50%' }}>
                            <Volume2 size={16} color="white" />
                        </div>
                        <h4 style={{ margin: 0, fontSize: '0.9rem' }}>Safety Assistant</h4>
                    </div>

                    {/* Chat Area */}
                    <div style={{ flex: 1, padding: '15px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {messages.map((msg, idx) => (
                            <div key={idx} style={{
                                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                background: msg.sender === 'user' ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                                padding: '8px 12px',
                                borderRadius: '12px',
                                maxWidth: '80%',
                                fontSize: '0.85rem',
                                borderBottomRightRadius: msg.sender === 'user' ? '2px' : '12px',
                                borderBottomLeftRadius: msg.sender === 'bot' ? '2px' : '12px'
                            }}>
                                {msg.text}
                            </div>
                        ))}
                    </div>

                    {/* Input Area */}
                    <div style={{ padding: '10px', display: 'flex', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                        <button
                            onClick={toggleMic}
                            style={{ background: isListening ? 'var(--danger)' : 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer' }}
                        >
                            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                        </button>
                        <input
                            type="text"
                            value={inputText}
                            onChange={e => setInputText(e.target.value)}
                            placeholder="Type or speak..."
                            style={{ flex: 1, background: 'transparent', border: 'none', color: 'white', outline: 'none', fontSize: '0.9rem' }}
                            onKeyDown={e => e.key === 'Enter' && handleSend()}
                        />
                        <button
                            onClick={handleSend}
                            style={{ background: 'none', border: 'none', color: 'var(--success)', cursor: 'pointer' }}
                        >
                            <Send size={18} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default VoiceChatbot;
