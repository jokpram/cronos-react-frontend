import React, { useState, useEffect, useRef } from 'react';
import {
    MessageSquare,
    Send,
    User,
    Sparkles,
    ChevronDown
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import axios from '../api/axios';
import { useLanguageStore } from '../store/useLanguageStore';

const ChatFloatingUI: React.FC = () => {
    const { t } = useLanguageStore();
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<any[]>([]);
    const [recipient, setRecipient] = useState<any>(null);
    const { user, token } = useAuthStore();
    const stompClient = useRef<Client | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const recipientRef = useRef<any>(null);

    // 1. Fetch support contact (Admin)
    useEffect(() => {
        if (token && !recipient) {
            axios.get('/auth/contacts/support').then(res => {
                const admins = res.data?.data || [];
                if (admins.length > 0) {
                    setRecipient(admins[0]); // Pick first available admin for support
                    recipientRef.current = admins[0];
                }
            });
        }
    }, [token, recipient]);

    // Update ref when recipient changes
    useEffect(() => {
        recipientRef.current = recipient;
    }, [recipient]);

    // 2. Fetch history when opening chat with a recipient
    useEffect(() => {
        if (isOpen && user && recipient) {
            axios.get(`/chat/conversation/${user.id}/${recipient.id}`).then(res => {
                const history = res.data?.data || [];
                setMessages(history.map((m: any) => ({
                    ...m,
                    isMe: m.senderId === user.id
                })));
            });
        }
    }, [isOpen, user, recipient]);

    useEffect(() => {
        if (token && isOpen && !stompClient.current) {
            const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:9000/api';
            const socketUrl = baseUrl.replace('/api', '/ws');
            const socket = new SockJS(socketUrl);
            const client = new Client({
                webSocketFactory: () => socket,
                onConnect: () => {
                    console.log('Connected to WebSocket');
                    client.subscribe(`/user/${user?.email}/queue/messages`, (msg) => {
                        const newMsg = JSON.parse(msg.body);

                        // Use recipientRef to check if message should be shown in current chat
                        if (newMsg.senderId === recipientRef.current?.id) {
                            setMessages((prev) => [...prev, { ...newMsg, isMe: false }]);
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
    }, [token, isOpen, user?.email]); // Removed recipient dependency

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen]);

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

    if (!user) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[60]">
            {!isOpen ? (
                <button
                    onClick={() => setIsOpen(true)}
                    className="bg-primary-600 text-white p-4 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all group relative overflow-hidden"
                >
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary-400 to-transparent opacity-0 group-hover:opacity-30 transition-opacity" />
                    <MessageSquare className="w-6 h-6 relative z-10" />
                    <span className="absolute -top-1 -right-1 bg-red-500 w-3 h-3 rounded-full border-2 border-white" />
                </button>
            ) : (
                <div className="bg-white w-[380px] h-[550px] rounded-[32px] shadow-2xl border border-primary-50 flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 duration-300">
                    {/* Header */}
                    <div className="bg-primary-900 p-6 flex items-center justify-between text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-2 opacity-10">
                            <Sparkles className="w-20 h-20" />
                        </div>
                        <div className="flex items-center gap-3 relative z-10">
                            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                                <User className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="font-bold">{t.chat.title}</p>
                                <div className="flex items-center gap-1.5">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                                    <p className="text-[10px] text-primary-300 font-bold uppercase tracking-widest">{t.chat.status}</p>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-colors relative z-10"
                        >
                            <ChevronDown className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Messages */}
                    <div
                        ref={scrollRef}
                        className="flex-1 p-6 overflow-y-auto space-y-4 bg-surface-gray/50"
                    >
                        <div className="flex justify-center mb-6">
                            <span className="bg-white border border-gray-100 px-3 py-1 rounded-full text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t.chat.today}</span>
                        </div>

                        {messages.length === 0 && (
                            <div className="text-center py-10">
                                <p className="text-gray-400 text-sm font-medium italic">{t.chat.empty}</p>
                            </div>
                        )}

                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-4 rounded-2xl text-sm shadow-sm ${msg.isMe
                                    ? 'bg-primary-600 text-white rounded-tr-none'
                                    : 'bg-white text-gray-800 border border-primary-50 rounded-tl-none'
                                    }`}>
                                    <p className="leading-relaxed">{msg.message}</p>
                                    <p className={`text-[9px] mt-1 font-bold uppercase opacity-60 ${msg.isMe ? 'text-right' : 'text-left'}`}>
                                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Input */}
                    <div className="p-4 bg-white border-t border-gray-100 flex items-center gap-3">
                        <input
                            type="text"
                            placeholder={t.chat.placeholder}
                            className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-primary-500 transition-all font-medium"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        />
                        <button
                            onClick={handleSend}
                            disabled={!message.trim()}
                            className="bg-primary-600 text-white p-3 rounded-2xl shadow-lg shadow-primary-200 hover:bg-primary-700 active:scale-95 transition-all disabled:opacity-50"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatFloatingUI;
