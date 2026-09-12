/* eslint-disable no-unused-vars */
import React, { useEffect, useState, useRef } from 'react';
import { Send, Image as ImageIcon, Smile, Phone, Video, Info, Heart } from 'lucide-react';
import { format } from 'date-fns';
import EmojiPicker from 'emoji-picker-react';
import axios from 'axios';
import { Toaster, toast } from 'react-hot-toast';

const ChatWindow = ({ channel, currentUser }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);
    // 1. Tạo một biến Ref để lưu thời gian lần gửi keystroke cuối cùng
    const lastKeystrokeAt = useRef(0);
    // 1. Thêm State lưu danh sách những người đang gõ
    const [typingUsers, setTypingUsers] = useState([]);
    // 2. Thêm state để quản lý việc hiện/ẩn bảng Emoji
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

    useEffect(() => {
        if (!channel) return;

        // Load messages initial
        setMessages(channel.state.messages);
        setTimeout(scrollToBottom, 100);
        channel.markRead();

        // Mark read
        channel.markRead();

        // Listen for new messages
        const handleMessageUpdate = (event) => {
            // channel.state.messages tự động được Stream update data mới nhất
            // ta chỉ cần set lại state để React render lại
            setMessages([...channel.state.messages]);
        };

        // 2. Hàm xử lý sự kiện Typing
        const handleTypingStart = (event) => {
            // Nếu người gõ là chính mình thì bỏ qua
            if (event.user.id === String(currentUser.userId)) return;

            setTypingUsers((prev) => {
                // Nếu user này chưa có trong list thì thêm vào
                if (!prev.find(u => u.id === event.user.id)) {
                    return [...prev, event.user];
                }
                return prev;
            });
        };

        const handleTypingStop = (event) => {
            // Xóa user khỏi list khi họ ngừng gõ
            setTypingUsers((prev) => prev.filter(u => u.id !== event.user.id));
        };

        // 3. Đăng ký lắng nghe
        channel.on('message.new', handleMessageUpdate);
        channel.on('reaction.new', handleMessageUpdate);
        channel.on('reaction.deleted', handleMessageUpdate);
        channel.on('reaction.updated', handleMessageUpdate);
        channel.on('typing.start', handleTypingStart); // Bắt đầu gõ
        channel.on('typing.stop', handleTypingStop);   // Ngừng gõ

        return () => {
            channel.off('message.new', handleMessageUpdate);
            channel.off('reaction.new', handleMessageUpdate);
            channel.off('reaction.deleted', handleMessageUpdate);
            channel.off('reaction.updated', handleMessageUpdate);
            channel.off('typing.start', handleTypingStart);
            channel.off('typing.stop', handleTypingStop);
        };
    }, [channel, currentUser.userId]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const text = input;
        setInput('');

        try {
            const type = "COMMENT";
            const moderationRes = await axios.post("http://localhost:5001/chat/content/moderation", { text, type }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('jwt')}`
                }
            })

            if (moderationRes && moderationRes.status === 200 && moderationRes.data.action != 'BLOCK') {
                if (moderationRes.data.action == 'ALLOW') {
                    await channel.sendMessage({ text });
                } else if (moderationRes.data.action == 'MASK') {
                    const msgToSend = moderationRes.data.masked;
                    await channel.sendMessage({ text: msgToSend });
                }
                console.log("Gửi tin nhắn thành công qua Stream!");
            } else {
                toast.error("TIN NHẮN VI PHẠM TIÊU CHUẨN CỘNG ĐỒNG!\nHỆ THỐNG TIẾN HÀNH GỠ TIN NHẮN CỦA BẠN!");
                console.log("nothing sent");
            }
        } catch (error) {
            console.error("Gửi lỗi", error);
            setInput(text);
        }
    };

    const getPartner = () => {
        const members = Object.values(channel.state.members);
        const partner = members.find(m => m.user.id !== String(currentUser.userId));
        return partner ? partner.user : { name: 'Chat', image: '' };
    };

    const partner = getPartner();

    // 4. Sửa hàm onChange của Input để Gửi tín hiệu
    const handleInputChange = async (e) => {
        setInput(e.target.value);

        // Gọi hàm này để báo cho Stream biết "Tôi đang gõ"
        // Stream rất thông minh, nó tự throttle (giới hạn) để không spam server
        if (channel) {
            await channel.keystroke();
        }
    };

    // 5. Hàm xử lý khi user chọn 1 emoji
    const onEmojiClick = (emojiObject) => {
        // Nối emoji vào chuỗi input hiện tại
        setInput((prevInput) => prevInput + emojiObject.emoji);
        // (Tùy chọn) Giữ bảng emoji mở hoặc tắt đi:
        // setShowEmojiPicker(false); 
    };

    const toggleReaction = async (message, reactionType) => {
        // Kiểm tra xem mình đã thả reaction này chưa
        const ownReactions = message.own_reactions || [];
        const hasReacted = ownReactions.some(r => r.type === reactionType);

        try {
            if (hasReacted) {
                // Nếu có rồi thì xóa (Toggle Off)
                await channel.deleteReaction(message.id, reactionType);
            } else {
                // Nếu chưa thì thêm (Toggle On)
                await channel.sendReaction(message.id, { type: reactionType });
            }
        } catch (err) {
            console.error("Lỗi reaction:", err);
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-100">
            <Toaster />
            {/* Header */}
            <div className="h-16 px-6 bg-white border-0 flex items-center justify-between shrink-0 shadow-sm">
                <div className="flex items-center gap-3">
                    <img
                        src={partner.image || 'https://ui-avatars.com/api/?name=' + partner.name}
                        alt=""
                        className="w-10 h-10 rounded-full object-cover border border-emerald-100"
                    />
                    <div>
                        <h3 className="font-bold text-slate-800 text-sm">{partner.name}</h3>
                        <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                            {partner.online ? '● Đang hoạt động' : 'Offline'}
                        </span>
                    </div>
                </div>
                <div className="flex gap-4 text-emerald-700/70">
                    <Phone className="w-5 h-5 cursor-pointer hover:text-emerald-600 transition-colors" />
                    <Video className="w-5 h-5 cursor-pointer hover:text-emerald-600 transition-colors" />
                    <Info className="w-5 h-5 cursor-pointer hover:text-emerald-600 transition-colors" />
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {messages.map((msg, index) => {
                    const isMyMsg = msg.user.id === String(currentUser.userId);
                    // Kiểm tra xem mình đã thả tim (love) chưa để tô màu
                    const isLovedByMe = msg.own_reactions?.some(r => r.type === 'love');
                    const loveCount = msg.reaction_counts?.love || 0;

                    return (
                        <div key={msg.id || index} className={`flex group ${isMyMsg ? 'justify-end' : 'justify-start'} mb-4`}>
                            {/* Avatar người khác */}
                            {!isMyMsg && (
                                <img src={msg.user.image} className="w-8 h-8 rounded-full mr-2 self-end mb-6" alt="" />
                            )}

                            <div className={`flex flex-col ${isMyMsg ? 'items-end' : 'items-start'} max-w-[70%]`}>

                                {/* Khối chứa Bong bóng Chat + Nút Reaction */}
                                <div className="relative flex items-center gap-2">

                                    {/* Nút thả tim (Chỉ hiện khi hover vào tin nhắn - class 'group-hover') */}
                                    {isMyMsg && (
                                        <button
                                            onClick={() => toggleReaction(msg, 'love')}
                                            className={`opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-full hover:bg-slate-200 ${isLovedByMe ? 'text-red-500' : 'text-slate-400'}`}
                                        >
                                            <Heart className={`w-4 h-4 ${isLovedByMe ? 'fill-current' : ''}`} />
                                        </button>
                                    )}

                                    {/* Bong bóng Chat */}
                                    <div className={`px-4 py-2.5 text-sm shadow-sm relative ${isMyMsg
                                        ? 'bg-emerald-600 text-white rounded-2xl rounded-tr-sm'
                                        : 'bg-white text-slate-800 border border-slate-200 rounded-2xl rounded-tl-sm'
                                        }`}>
                                        {msg.text}
                                    </div>

                                    {/* Nút thả tim cho tin nhắn người khác (bên phải) */}
                                    {!isMyMsg && (
                                        <button
                                            onClick={() => toggleReaction(msg, 'love')}
                                            className={`opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-full hover:bg-slate-100 ${isLovedByMe ? 'text-red-500' : 'text-slate-400'}`}
                                        >
                                            <Heart className={`w-4 h-4 ${isLovedByMe ? 'fill-current' : ''}`} />
                                        </button>
                                    )}
                                </div>

                                {/* Phần hiển thị Reaction đã thả (Nằm dưới bong bóng chat) */}
                                {loveCount > 0 && (
                                    <div className={`mt-1 flex items-center gap-1 bg-white border border-slate-100 px-1.5 py-0.5 rounded-full shadow-sm text-xs text-slate-500 ${isMyMsg ? 'mr-1' : 'ml-1'}`}>
                                        <Heart className="w-3 h-3 text-red-500 fill-red-500" />
                                        <span>{loveCount}</span>
                                    </div>
                                )}

                                {/* Thời gian */}
                                <span className="text-[10px] text-slate-400 mt-1 px-1 opacity-70">
                                    {format(new Date(msg.created_at), 'HH:mm')}
                                </span>
                            </div>
                        </div>
                    );
                })}

                {/* 5. HIỂN THỊ TRẠNG THÁI TYPING Ở ĐÂY */}
                {typingUsers.length > 0 && (
                    <div className="flex justify-start items-end gap-2 mb-2 ml-1">
                        {/* 1. Avatar người đang gõ (Lấy người đầu tiên trong list) */}
                        <img
                            src={typingUsers[0].image || `https://ui-avatars.com/api/?name=${typingUsers[0].name}`}
                            className="w-8 h-8 rounded-full object-cover shadow-sm border border-slate-100"
                            alt="avatar"
                        />

                        {/* 2. Bong bóng chat chứa 3 chấm */}
                        <div className="bg-slate-100 px-4 py-3 rounded-2xl rounded-tl-none border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-1 h-3">
                                {/* Chấm 1: Nhảy trước */}
                                <div
                                    className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"
                                    style={{ animationDelay: '-0.3s' }} // Trick để nó nhảy lệch nhịp
                                ></div>

                                {/* Chấm 2: Nhảy giữa */}
                                <div
                                    className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"
                                    style={{ animationDelay: '-0.15s' }}
                                ></div>

                                {/* Chấm 3: Nhảy sau cùng */}
                                <div
                                    className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"
                                ></div>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-0 relative">
                {/* Hiển thị bảng Emoji Picker */}
                {showEmojiPicker && (
                    <div className="absolute bottom-20 right-8 z-10 shadow-xl border border-slate-200 rounded-xl">
                        <EmojiPicker
                            onEmojiClick={onEmojiClick}
                            width={300}
                            height={400}
                            searchDisabled={true} // Tắt thanh tìm kiếm nếu muốn gọn
                            previewConfig={{ showPreview: false }} // Tắt phần preview to đùng bên dưới
                        />
                    </div>
                )}

                <form onSubmit={handleSend} className="flex gap-3 items-center bg-slate-100 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-emerald-500/50 focus-within:bg-white transition-all">
                    <ImageIcon className="w-5 h-5 text-slate-400 cursor-pointer hover:text-emerald-600" />
                    <input
                        type="text"
                        className="flex-1 bg-transparent border-0 outline-0 ring-0 text-sm text-slate-700 placeholder:text-slate-400"
                        placeholder="Nhập tin nhắn yêu thương..."
                        value={input}
                        onChange={handleInputChange}
                        // Khi focus vào input thì nên tắt bảng emoji đi cho đỡ vướng (tuỳ chọn)
                        onFocus={() => setShowEmojiPicker(false)}
                    />
                    {/* Nút Smile để toggle state */}
                    <button
                        type="button" // Quan trọng: type button để không kích hoạt submit form
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        className="focus:outline-none"
                    >
                        <Smile className={`w-5 h-5 cursor-pointer transition-colors mr-2 ${showEmojiPicker ? 'text-emerald-600' : 'text-slate-400 hover:text-emerald-600'}`} />
                    </button>

                    <button type="submit" className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full transition-transform active:scale-95 shadow-lg shadow-emerald-200">
                        <Send className="w-4 h-4 ml-0.5" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatWindow;