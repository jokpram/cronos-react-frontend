import React, { useState, useEffect, useRef } from 'react';
import {
    Send,
    User,
    Sparkles,
    Search,
    Clock,
    ShieldCheck,
    Phone,
    Video
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import axios from '../api/axios';
import { motion } from 'framer-motion';
import CallManager from './CallManager';

const ChatView: React.FC = () => {
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<any[]>([]);
    const [contacts, setContacts] = useState<any[]>([]);
    const [recipient, setRecipient] = useState<any>(null);
    const { user, token } = useAuthStore();
    const stompClient = useRef<Client | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const recipientRef = useRef<any>(null);

    // WebRTC State
    const [isCalling, setIsCalling] = useState(false);
    const [audioOnlyCall, setAudioOnlyCall] = useState(false);
    const [incomingSignal, setIncomingSignal] = useState<any>(null);

    // 1. Fetch available contacts (All roles except self)
    useEffect(() => {
        if (token) {
            axios.get('/auth/contacts').then(res => {
                const fetchedContacts = res.data?.data || [];
                setContacts(fetchedContacts);
                if (fetchedContacts.length > 0 && !recipient) {
                    setRecipient(fetchedContacts[0]);
                    recipientRef.current = fetchedContacts[0];
                }
            });
        }
    }, [token, recipient]);

    // Update ref when recipient changes
    useEffect(() => {
        recipientRef.current = recipient;
    }, [recipient]);

    // 2. Fetch history when switching recipient
    useEffect(() => {
        if (user && recipient) {
            axios.get(`/chat/conversation/${user.id}/${recipient.id}`).then(res => {
                const history = res.data?.data || [];
                setMessages(history.map((m: any) => ({
                    ...m,
                    isMe: m.senderId === user.id
                })));
            });
        }
    }, [user, recipient]);

    // 3. WebSocket Connection
    useEffect(() => {
        if (token && user?.email && !stompClient.current) {
            const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:9000/api';
            const socketUrl = baseUrl.replace('/api', '/ws');
            const socket = new SockJS(socketUrl);
            const client = new Client({
                webSocketFactory: () => socket,
                connectHeaders: {
                    Authorization: `Bearer ${token}`
                },
                onConnect: () => {
                    console.log('Connected to WebSocket (Full View)');
                    client.subscribe(`/user/${user.email}/queue/messages`, (msg) => {
                        const newMsg = JSON.parse(msg.body);

                        if (newMsg.senderId === recipientRef.current?.id) {
                            setMessages((prev) => [...prev, { ...newMsg, isMe: false }]);
                        } else {
                            console.log('Message from non-active recipient:', newMsg.senderId);
                        }
                    });

                    // Subscribe to WebRTC Signaling
                    client.subscribe(`/user/${user.id}/queue/webrtc`, (msg) => {
                        const signal = JSON.parse(msg.body);
                        console.log('Received WebRTC Signal:', signal.type);

                        if (signal.type === 'offer') {
                            setIncomingSignal(signal);
                            setIsCalling(true);
                            setAudioOnlyCall(false); // For incoming, CallManager handles detecting video offer
                        } else {
                            // It's an answer, ICE, or hangup.
                            // We pass it down to CallManager by updating the state.
                            setIncomingSignal(signal);
                        }
                    });
                },
                onStompError: (frame) => {
                    console.error('STOMP Error:', frame);
                }
            });
            client.activate();
            stompClient.current = client;
        }

        return () => {
            if (stompClient.current) {
                stompClient.current.deactivate();
                stompClient.current = null;
            }
        };
    }, [token, user?.email]); // Removed recipient?.id from dependency array

    // Effect to filter messages when recipient changes (history already fetched by effect #2)
    // We already fetch history in Effect #2 when recipient changes. 
    // The WebSocket handler above just needs to be careful not to add messages from OTHER people 
    // to the CURRENT display if they are not the active recipient.

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = () => {
        if (message.trim() && stompClient.current && recipient) {
            const chatMsg = {
                senderId: user?.id,
                senderName: user?.name,
                receiverId: recipient.id,
                message: message,
                createdAt: new Date().toISOString()
            };

            stompClient.current.publish({
                destination: '/app/chat',
                body: JSON.stringify(chatMsg)
            });

            setMessages((prev) => [...prev, { ...chatMsg, isMe: true }]);
            setMessage('');
        }
    };

    const handleStartCall = (audioOnly: boolean) => {
        setAudioOnlyCall(audioOnly);
        setIncomingSignal(null);
        setIsCalling(true);
    };

    if (!user) return null;

    return (
        <div className="h-[calc(100vh-200px)] bg-white rounded-[48px] shadow-2xl border border-white flex overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-500">
            {/* Sidebar Contacts */}
            <aside className="w-80 border-r border-slate-50 flex flex-col bg-slate-50/50">
                <div className="p-8 pb-4">
                    <h2 className="text-2xl font-black text-slate-900 mb-6 font-bold italic uppercase tracking-tighter">Messages</h2>
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4 group-focus-within:text-primary-600 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search cryptonym..."
                            className="w-full bg-white border border-slate-100 rounded-2xl pl-12 pr-4 py-3 text-xs font-bold outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-200 transition-all shadow-sm"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-300 ml-4 mb-4">Network Contacts</p>
                    {contacts.map((contact) => (
                        <button
                            key={contact.id}
                            onClick={() => setRecipient(contact)}
                            className={`w-full p-4 rounded-3xl flex items-center gap-4 transition-all duration-300 ${recipient?.id === contact.id
                                ? 'bg-slate-900 text-white shadow-xl shadow-slate-900/20 scale-[1.02]'
                                : 'hover:bg-white text-slate-600'
                                }`}
                        >
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black shadow-lg ${recipient?.id === contact.id ? 'bg-primary-600' : 'bg-slate-200 text-slate-500'}`}>
                                {contact.name?.charAt(0)}
                            </div>
                            <div className="text-left overflow-hidden">
                                <p className="font-black text-xs truncate">{contact.name}</p>
                                <div className="flex items-center gap-1.5 ">
                                    <div className="w-1 h-1 bg-slate-300 rounded-full" />
                                    <p className={`text-[8px] font-black uppercase tracking-widest ${recipient?.id === contact.id ? 'text-primary-300' : 'text-slate-400'}`}>{contact.role?.replace('ROLE_', '')}</p>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </aside>

            {/* Chat Area */}
            <main className="flex-1 flex flex-col min-w-0 bg-white">
                {recipient ? (
                    <>
                        {/* Header */}
                        <header className="p-8 border-b border-slate-50 flex items-center justify-between">
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-16 bg-slate-900 rounded-[24px] flex items-center justify-center text-primary-400 shadow-xl">
                                    <User className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-900 tracking-tight">{recipient.name}</h3>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Connected</span>
                                        </div>
                                        <div className="w-1 h-1 bg-slate-200 rounded-full" />
                                        <span className="text-[9px] font-black text-primary-600 uppercase tracking-widest italic">{recipient.role?.replace('ROLE_', '') || Object.values(recipient.roles || {})[0]?.toString()?.replace('ROLE_', '')}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="bg-primary-50 p-3 rounded-2xl text-primary-600 border border-primary-100 hidden md:block">
                                    <ShieldCheck className="w-6 h-6" />
                                </div>
                                <button onClick={() => handleStartCall(true)} className="bg-slate-50 hover:bg-slate-100 p-3 rounded-2xl text-slate-600 transition-colors">
                                    <Phone className="w-6 h-6" />
                                </button>
                                <button onClick={() => handleStartCall(false)} className="bg-slate-50 hover:bg-slate-100 p-3 rounded-2xl text-slate-600 transition-colors">
                                    <Video className="w-6 h-6" />
                                </button>
                            </div>
                        </header>

                        {/* Messages */}
                        <div
                            ref={scrollRef}
                            className="flex-1 overflow-y-auto p-10 space-y-6 bg-slate-50/30"
                        >
                            <div className="flex justify-center mb-10">
                                <div className="bg-white px-6 py-2 rounded-full border border-slate-100 shadow-sm">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Encrypted Session Established</span>
                                </div>
                            </div>

                            {messages.map((msg, i) => (
                                <div key={i} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[70%] group relative ${msg.isMe ? 'items-end' : 'items-start'}`}>
                                        <div className={`p-6 rounded-[32px] text-sm shadow-sm transition-all duration-300 ${msg.isMe
                                            ? 'bg-slate-900 text-white rounded-tr-none hover:shadow-2xl hover:shadow-slate-900/20'
                                            : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none hover:shadow-2xl hover:shadow-slate-100/50'
                                            }`}>
                                            <p className="leading-relaxed font-medium">{msg.message}</p>
                                        </div>
                                        <div className={`flex items-center gap-2 mt-2 px-2 ${msg.isMe ? 'justify-end' : 'justify-start'}`}>
                                            <Clock className="w-3 h-3 text-slate-300" />
                                            <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest font-bold italic">
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Input Area */}
                        <footer className="p-8 bg-white border-t border-slate-50">
                            <div className="relative flex items-center gap-4">
                                <input
                                    type="text"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Type your secure message..."
                                    className="flex-1 bg-slate-50 border-none rounded-[32px] px-8 py-6 outline-none focus:bg-white focus:ring-[16px] focus:ring-primary-500/5 transition-all font-bold text-slate-900 shadow-inner"
                                />
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleSend}
                                    disabled={!message.trim()}
                                    className="h-16 w-16 bg-primary-600 text-white flex items-center justify-center rounded-[24px] shadow-2xl shadow-primary-900/40 hover:bg-primary-700 transition-all disabled:opacity-50"
                                >
                                    <Send className="w-6 h-6" />
                                </motion.button>
                            </div>
                        </footer>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-20 text-center space-y-8 bg-slate-50/50">
                        <div className="w-32 h-32 bg-white rounded-[48px] flex items-center justify-center shadow-2xl shadow-slate-200/50 animate-bounce duration-[3000ms]">
                            <Sparkles className="w-16 h-16 text-primary-200" />
                        </div>
                        <div>
                            <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter italic">Secure Comms Platform</h3>
                            <p className="text-slate-400 max-w-sm mx-auto font-medium">Initialize a conversation from the node registry on the left to begin encrypted data exchange.</p>
                        </div>
                    </div>
                )}
            </main>

            {isCalling && (
                <CallManager
                    recipient={recipient}
                    stompClient={stompClient.current}
                    incomingSignal={incomingSignal}
                    audioOnly={audioOnlyCall}
                    onEndCall={() => {
                        setIsCalling(false);
                        setIncomingSignal(null);
                    }}
                />
            )}
        </div>
    );
};

export default ChatView;
