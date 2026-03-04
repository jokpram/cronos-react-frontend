import React, { useEffect, useRef, useState } from 'react';
import { Phone, Video, Mic, MicOff, VideoOff, PhoneOff } from 'lucide-react';
import { motion } from 'framer-motion';

interface CallManagerProps {
    recipient: any;
    stompClient: any;
    incomingSignal?: any;
    audioOnly?: boolean;
    onEndCall: () => void;
}

const CallManager: React.FC<CallManagerProps> = ({ recipient, stompClient, incomingSignal, audioOnly = false, onEndCall }) => {
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);
    const peerConnection = useRef<RTCPeerConnection | null>(null);
    const localStream = useRef<MediaStream | null>(null);

    const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'ringing' | 'connected'>('idle');
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [isAudioOnly, setIsAudioOnly] = useState(false);

    // ICE Servers Configuration
    const rtcConfig = {
        iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' }
        ]
    };

    // Initialize Media and Peer Connection
    const initWebRTC = async (audioOnly: boolean) => {
        try {
            setIsAudioOnly(audioOnly);
            const stream = await navigator.mediaDevices.getUserMedia({
                video: !audioOnly,
                audio: true
            });
            localStream.current = stream;

            if (localVideoRef.current && !audioOnly) {
                localVideoRef.current.srcObject = stream;
            }

            peerConnection.current = new RTCPeerConnection(rtcConfig);

            // Add local tracks to peer connection
            stream.getTracks().forEach((track) => {
                peerConnection.current?.addTrack(track, stream);
            });

            // Handle incoming remote tracks
            peerConnection.current.ontrack = (event) => {
                if (remoteVideoRef.current && event.streams[0]) {
                    remoteVideoRef.current.srcObject = event.streams[0];
                    setCallStatus('connected');
                }
            };

            // Handle ICE candidates
            peerConnection.current.onicecandidate = (event) => {
                if (event.candidate && stompClient) {
                    sendSignal('ice', event.candidate);
                }
            };

            return true;
        } catch (error) {
            console.error('Error accessing media devices.', error);
            setCallStatus('idle');
            return false;
        }
    };

    const sendSignal = (type: string, data: any) => {
        if (!stompClient) return;
        const msg = {
            targetUserId: incomingSignal ? incomingSignal.senderUserId : recipient.id,
            type,
            data
        };
        stompClient.publish({
            destination: '/app/webrtc/signal',
            body: JSON.stringify(msg)
        });
    };

    // Start Call (Offer)
    const startCall = async (audioOnly: boolean) => {
        setCallStatus('calling');
        const initialized = await initWebRTC(audioOnly);
        if (!initialized) return;

        try {
            const offer = await peerConnection.current?.createOffer();
            await peerConnection.current?.setLocalDescription(offer);
            sendSignal('offer', offer);
        } catch (error) {
            console.error('Error creating offer.', error);
            handleHangup();
        }
    };

    // Process Incoming Signals
    useEffect(() => {
        if (!incomingSignal) return;

        const handleIncoming = async () => {
            if (incomingSignal.type === 'offer') {
                setCallStatus('ringing');
            } else if (incomingSignal.type === 'answer' && peerConnection.current) {
                const remoteDesc = new RTCSessionDescription(incomingSignal.data);
                await peerConnection.current.setRemoteDescription(remoteDesc);
                setCallStatus('connected');
            } else if (incomingSignal.type === 'ice' && peerConnection.current) {
                const candidate = new RTCIceCandidate(incomingSignal.data);
                peerConnection.current.addIceCandidate(candidate).catch(e => console.error(e));
            } else if (incomingSignal.type === 'hangup') {
                cleanupCall();
                onEndCall();
            }
        };

        handleIncoming();
    }, [incomingSignal]);

    // Accept Call
    const handleAccept = async () => {
        setCallStatus('connected');
        const isVideoOffer = !!incomingSignal?.data?.sdp?.includes('m=video');
        const initialized = await initWebRTC(!isVideoOffer);
        if (!initialized || !peerConnection.current) return;

        const remoteDesc = new RTCSessionDescription(incomingSignal.data);
        await peerConnection.current.setRemoteDescription(remoteDesc);

        const answer = await peerConnection.current.createAnswer();
        await peerConnection.current.setLocalDescription(answer);
        sendSignal('answer', answer);
    };

    const handleHangup = () => {
        sendSignal('hangup', null);
        cleanupCall();
        onEndCall();
    };

    const cleanupCall = () => {
        if (localStream.current) {
            localStream.current.getTracks().forEach(track => track.stop());
            localStream.current = null;
        }
        if (peerConnection.current) {
            peerConnection.current.close();
            peerConnection.current = null;
        }
        setCallStatus('idle');
    };

    const toggleMute = () => {
        if (localStream.current) {
            const audioTrack = localStream.current.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setIsMuted(!audioTrack.enabled);
            }
        }
    };

    const toggleVideo = () => {
        if (localStream.current && !isAudioOnly) {
            const videoTrack = localStream.current.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                setIsVideoOff(!videoTrack.enabled);
            }
        }
    };

    // Initial external trigger capability via a ref or by moving startCall to parent.
    // However, we'll keep it simple for this demonstration and let parent control the render state
    // when call is initiated.

    // Exposed start call logic: We assume if no incomingSignal, we are the caller attempting to start
    useEffect(() => {
        if (callStatus === 'idle' && !incomingSignal) {
            startCall(audioOnly);
        }
    }, []);

    // If idle and we aren't starting anything, just don't render
    if (callStatus === 'idle' && !incomingSignal) return null;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${callStatus === 'connected' ? 'bg-black/90 backdrop-blur-md' : 'bg-black/80 backdrop-blur-md'}`}
        >
            <div className={`relative ${callStatus === 'connected' && !isAudioOnly ? 'w-full h-full max-w-6xl max-h-[80vh]' : 'w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700 p-8 shadow-2xl'}`}>

                {/* Videos Container */}
                {callStatus === 'connected' && !isAudioOnly ? (
                    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-black flex items-center justify-center">
                        <video
                            ref={remoteVideoRef}
                            autoPlay
                            playsInline
                            className="w-full h-full object-contain"
                        />
                        <div className="absolute top-6 right-6 w-48 aspect-video bg-slate-800 rounded-xl overflow-hidden shadow-2xl border-2 border-slate-700 z-10">
                            <video
                                ref={localVideoRef}
                                autoPlay
                                playsInline
                                muted
                                className="w-full h-full object-cover mirror"
                            />
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center space-y-6">
                        <div className="relative">
                            <img src={`https://ui-avatars.com/api/?name=${recipient?.name || incomingSignal?.senderUserId}&background=random`} alt="Avatar" className="w-32 h-32 rounded-full border-4 border-slate-700 shadow-2xl" />
                            {callStatus === 'calling' && (
                                <div className="absolute inset-0 rounded-full border-4 border-primary-500 blur-sm animate-ping opacity-50"></div>
                            )}
                        </div>
                        <h2 className="text-2xl font-black text-white">{recipient?.name || 'Incoming Call...'}</h2>
                        <p className="text-slate-400 font-medium tracking-widest uppercase text-sm animate-pulse">
                            {callStatus === 'calling' ? 'Calling...' : callStatus === 'ringing' ? 'Ringing...' : 'Connected'}
                        </p>

                        <audio ref={remoteVideoRef} autoPlay className="hidden" />
                    </div>
                )}

                {/* Controls Bar */}
                <div className={`absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-6 ${callStatus === 'connected' && !isAudioOnly ? 'bg-slate-900/50 backdrop-blur-lg px-8 py-4 rounded-full border border-white/10' : 'mt-12 relative w-full justify-center'}`}>

                    {callStatus === 'ringing' ? (
                        <>
                            <button onClick={handleHangup} className="p-4 bg-red-500 rounded-full text-white hover:bg-red-600 hover:scale-110 active:scale-95 transition-all shadow-xl">
                                <PhoneOff className="w-6 h-6" />
                            </button>
                            <button onClick={handleAccept} className="p-4 bg-green-500 rounded-full text-white hover:bg-green-600 hover:scale-110 active:scale-95 transition-all shadow-xl animate-bounce">
                                <Phone className="w-6 h-6" />
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={toggleMute} className={`p-4 rounded-full text-white hover:scale-110 active:scale-95 transition-all shadow-xl ${isMuted ? 'bg-rose-500' : 'bg-slate-700 hover:bg-slate-600'}`}>
                                {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                            </button>

                            {!isAudioOnly && (
                                <button onClick={toggleVideo} className={`p-4 rounded-full text-white hover:scale-110 active:scale-95 transition-all shadow-xl ${isVideoOff ? 'bg-rose-500' : 'bg-slate-700 hover:bg-slate-600'}`}>
                                    {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
                                </button>
                            )}

                            <button onClick={handleHangup} className="p-4 bg-red-500 rounded-full text-white hover:bg-red-600 hover:scale-110 active:scale-95 transition-all shadow-xl px-12">
                                <PhoneOff className="w-6 h-6" />
                            </button>
                        </>
                    )}
                </div>

            </div>
        </motion.div>
    );
};

export default CallManager;
