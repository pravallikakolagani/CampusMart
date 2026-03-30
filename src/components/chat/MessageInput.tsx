"use client";

import { useState, KeyboardEvent, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Loader2, ImagePlus, X, Mic, Square } from 'lucide-react';
import { toast } from 'sonner';
import { validateMessage } from '@/lib/content-moderation';
import Image from 'next/image';

interface MessageInputProps {
    onSend: (text: string, file?: File, audioBlob?: Blob) => Promise<void>;
    disabled?: boolean;
    onTyping?: (isTyping: boolean) => void;
}

export function MessageInput({ onSend, disabled, onTyping }: MessageInputProps) {
    const [text, setText] = useState('');
    const [sending, setSending] = useState(false);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const MAX_LENGTH = 500;
    const MAX_RECORDING_TIME = 30; // 30 seconds limit

    const handleSend = async () => {
        if ((!text.trim() && !selectedImage) || sending) return;

        // Clear typing status immediately on send
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        onTyping?.(false);

        // Validate and sanitize message if there's text
        let finalMessage = '';
        if (text.trim()) {
            const validation = validateMessage(text);
            if (!validation.valid) {
                toast.error(validation.message);
                return;
            }
            finalMessage = validation.message;
        }

        try {
            setSending(true);
            await onSend(finalMessage, selectedImage || undefined);
            setText('');
            removeImage();
        } catch (error) {
            console.error('Error sending message:', error);
            toast.error('Failed to send message. Please try again.');
        } finally {
            setSending(false);
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const isDisabled = disabled || sending || (!text.trim() && !selectedImage);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be less than 5MB");
            return;
        }

        setSelectedImage(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const removeImage = () => {
        setSelectedImage(null);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) audioChunksRef.current.push(e.data);
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                stream.getTracks().forEach(track => track.stop()); // Stop mic
                
                // Immediately send the audio recording
                if (audioBlob.size > 0) {
                    try {
                        setSending(true);
                        await onSend('', undefined, audioBlob);
                    } catch (error) {
                        toast.error('Failed to send voice message.');
                    } finally {
                        setSending(false);
                    }
                }
                
                setIsRecording(false);
                setRecordingTime(0);
                if (timerRef.current) clearInterval(timerRef.current);
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);

            // Start timer
            timerRef.current = setInterval(() => {
                setRecordingTime((prev) => {
                    if (prev >= MAX_RECORDING_TIME - 1) {
                        stopRecording();
                        return MAX_RECORDING_TIME;
                    }
                    return prev + 1;
                });
            }, 1000);

        } catch (error) {
            console.error('Error accessing microphone:', error);
            toast.error('Microphone access denied or unavailable.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
    };

    return (
        <div className="border-t border-slate-200 bg-white p-4">
            {previewUrl && (
                <div className="mb-3 relative w-24 h-24 group">
                    <img 
                        src={previewUrl} 
                        alt="Preview" 
                        className="w-full h-full object-cover rounded-lg border border-slate-200"
                    />
                    <button
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 bg-slate-800 text-white rounded-full p-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity z-10"
                    >
                        <X className="w-3 h-3" />
                    </button>
                </div>
            )}
            
            <div className="flex gap-2 items-end">
                <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={handleImageChange}
                />
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={disabled || sending}
                    className="h-11 w-11 rounded-xl text-slate-500 hover:text-violet-600 hover:bg-violet-50 shrink-0"
                >
                    <ImagePlus className="w-5 h-5" />
                </Button>
                
                <div className="flex-1">
                    {isRecording ? (
                        <div className="flex items-center justify-between bg-red-50 text-red-600 rounded-xl px-4 py-2.5 h-full min-h-[44px] border border-red-100 animate-pulse">
                            <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-bounce"></span>
                                <span className="text-sm font-medium">Recording voice message...</span>
                            </div>
                            <span className="text-sm font-mono font-semibold">
                                00:{(recordingTime < 10 ? '0' : '') + recordingTime} / 00:{MAX_RECORDING_TIME}
                            </span>
                        </div>
                    ) : (
                        <>
                            <Textarea
                                value={text}
                                onChange={(e) => {
                                    if (e.target.value.length <= MAX_LENGTH) {
                                        setText(e.target.value);
                                        
                                        // Handle typing indicator
                                        if (onTyping) {
                                            onTyping(true);
                                            if (typingTimeoutRef.current) {
                                                clearTimeout(typingTimeoutRef.current);
                                            }
                                            typingTimeoutRef.current = setTimeout(() => {
                                                onTyping(false);
                                            }, 2000);
                                        }
                                    }
                                }}
                                onKeyDown={handleKeyDown}
                                placeholder="Type a message..."
                                className="min-h-[44px] max-h-[120px] resize-none rounded-xl border-slate-200 focus:border-violet-400 focus:ring-violet-400"
                                disabled={disabled || sending}
                                rows={1}
                            />
                            <div className="flex justify-between items-center mt-1 px-1">
                                <span className="text-[10px] text-slate-400">
                                    Press Enter to send, Shift+Enter for new line
                                </span>
                                <span
                                    className={`text-[10px] ${text.length > MAX_LENGTH * 0.9
                                        ? 'text-red-500 font-medium'
                                        : 'text-slate-400'
                                        }`}
                                >
                                    {text.length}/{MAX_LENGTH}
                                </span>
                            </div>
                        </>
                    )}
                </div>

                {isRecording ? (
                    <Button
                        onClick={stopRecording}
                        className="h-11 w-11 shrink-0 rounded-xl shadow-sm bg-red-500 hover:bg-red-600 shadow-red-200"
                    >
                        <Square className="h-5 w-5 fill-current" />
                    </Button>
                ) : text.trim() || selectedImage ? (
                    <Button
                        onClick={handleSend}
                        disabled={isDisabled}
                        size="icon"
                        className="h-11 w-11 rounded-xl bg-violet-600 hover:bg-violet-700 text-white shrink-0 shadow-lg shadow-violet-200 disabled:opacity-50 disabled:shadow-none"
                    >
                        {sending ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Send className="w-5 h-5" />
                        )}
                    </Button>
                ) : (
                    <Button
                        onClick={startRecording}
                        disabled={disabled || sending}
                        variant="ghost"
                        className="h-11 w-11 rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 shrink-0"
                    >
                        <Mic className="h-5 w-5" />
                    </Button>
                )}
            </div>
        </div>
    );
}
