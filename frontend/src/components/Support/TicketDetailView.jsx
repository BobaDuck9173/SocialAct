/* eslint-disable no-unused-vars */
import React, { useEffect, useState, useRef } from 'react'
import axios from 'axios';
import toast from 'react-hot-toast';
import StatusBadge from '../Support/StatusBadge';
import PriorityBadge from '../Support/PriorityBadge'
import { StreamChat } from 'stream-chat';
import {
    Send,
    ArrowLeft,
    User,
    ShieldCheck,
    AlignLeft
} from 'lucide-react';

const TicketDetailView = ({ ticket, handleBackToList, CURRENT_USER }) => {
    const [messages, setMessages] = useState([]);
    const [chatInput, setChatInput] = useState('');
    const [client, setClient] = useState(null);
    const [channel, setChannel] = useState(null);

    const messagesEndRef = useRef(null);
    const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

    // Hàm chuyển đổi format tin nhắn từ Stream sang format UI
    const mapStreamMessageToLocal = (msg) => {
        return {
            _id: msg.id,
            message_text: msg.text,
            // Nếu người gửi là mình -> 'user', ngược lại là 'admin'
            sender_type: msg.user.id === CURRENT_USER.userId ? 'user' : 'admin',
            created_at: msg.created_at
        };
    };

    useEffect(() => {
        const initChat = async () => {
            // 1. Khởi tạo Client
            const chatClient = StreamChat.getInstance(CURRENT_USER.apiKey);

            // 2. Nếu chưa có userID (chưa kết nối) thì mới connect
            if (!chatClient.userID) {
                await chatClient.connectUser(
                    {
                        id: CURRENT_USER.userId,
                        name: CURRENT_USER.uname,
                        image: 'https://getstream.io/random_png/?name=React',
                    },
                    CURRENT_USER.chatToken
                );
            }// Nếu đã có userID nhưng khác user hiện tại (trường hợp đổi acc), thì disconnect rồi connect lại
            else if (chatClient.userID !== CURRENT_USER.userId) {
                await chatClient.disconnectUser();
                await chatClient.connectUser(
                    {
                        id: CURRENT_USER.userId,
                        name: CURRENT_USER.uname,
                        image: 'https://getstream.io/random_png/?name=React',
                    },
                    CURRENT_USER.chatToken
                );
            }

            // 3. Kết nối vào đúng kênh của Ticket này
            const channelId = ticket.room;
            const newChannel = chatClient.channel('support', channelId);

            // 4. Watch kênh & Load lịch sử tin nhắn cũ
            const state = await newChannel.watch();

            // Lấy tin nhắn cũ từ Stream đổ vào State ngay lúc đầu
            const historyMessages = state.messages.map(mapStreamMessageToLocal);
            setMessages(historyMessages);
            setTimeout(scrollToBottom, 200);

            // 5. LẮNG NGHE TIN NHẮN MỚI (Real-time)
            // Lắng nghe tin mới
            const handleNewMessage = (event) => {
                const newMsg = mapStreamMessageToLocal(event.message);

                setMessages((prev) => {
                    const isExist = prev.some(m => m._id === newMsg._id);
                    if (isExist) return prev;
                    return [...prev, newMsg];
                });
                setTimeout(scrollToBottom, 100);
            };
            newChannel.on('message.new', handleNewMessage);
            setClient(chatClient);
            setChannel(newChannel);

            // Lưu reference hàm listener để tí nữa remove cho chuẩn
            newChannel._messageListener = handleNewMessage;
        };

        initChat();

        return () => {
            // ✅ CHỈ TẮT LẮNG NGHE SỰ KIỆN CỦA KÊNH NÀY
            if (channel && channel._messageListener) {
                channel.off('message.new', channel._messageListener);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [CURRENT_USER, ticket.id]);

    const handleSendChat = async (e) => {
        e.preventDefault();
        if (!chatInput.trim() || !channel) return;
        // Giữ lại nội dung để gửi, xóa input ngay cho mượt
        const msgToSend = chatInput;
        setChatInput('');

        try {
            const text = msgToSend;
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
            console.error(error);
            toast.error("Lỗi gửi tin nhắn");
            setChatInput(msgToSend); // Trả lại text nếu lỗi
        }
    };

    return (
        <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4">
            {/* Header Detail */}
            <div className="border-b border-slate-100 pb-4 mb-4">
                <div className="flex items-center gap-2 mb-4">
                    <button onClick={handleBackToList} className="btn btn-sm btn-circle btn-ghost text-slate-500 hover:bg-slate-100">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <span className="font-mono text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded">{ticket.id}</span>
                    <div className="ml-auto">
                        <StatusBadge status={ticket.status} />
                    </div>
                </div>
                <h2 className="text-xl font-bold text-slate-800 mb-2">{ticket.title}</h2>
                <div className="flex items-center gap-4 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                        <span className="font-semibold">Danh mục:</span> {ticket.category}
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="font-semibold">Độ ưu tiên:</span> <PriorityBadge level={ticket.priority} />
                    </div>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto space-y-6 pr-2 mb-4">
                <div className="flex justify-center mb-4">
                    <span className="text-xs text-slate-400 bg-slate-50 px-3 py-1 rounded-full">
                        Yêu cầu được tạo lúc {ticket.date}
                    </span>
                </div>

                {/* Description Box */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 relative">
                    <div className="absolute top-4 left-4 p-1.5 bg-white rounded-lg shadow-sm text-slate-500">
                        <AlignLeft className="w-4 h-4" />
                    </div>
                    <div className="pl-10">
                        <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Mô tả vấn đề</h4>
                        <p className="text-slate-700 text-sm whitespace-pre-line leading-relaxed">
                            {ticket.description}
                        </p>
                    </div>
                </div>

                {Array.isArray(messages) && messages.length > 0 && (
                    <div className="relative flex py-2 items-center">
                        <div className="grow border-t border-slate-100"></div>
                        <span className="shrink-0 mx-4 text-xs font-medium text-slate-300 uppercase tracking-wider">Phản hồi</span>
                        <div className="grow border-t border-slate-100"></div>
                    </div>
                )}

                {Array.isArray(messages) && messages.map((msg, idx) => {
                    const content = msg.message_text;
                    const senderType = msg.sender_type;
                    const key = msg._id || idx;
                    const time = msg.created_at ? new Date(msg.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';

                    return (
                        <div key={key} className={`flex gap-3 ${senderType === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${senderType === 'user' ? 'bg-emerald-100' : 'bg-blue-100'}`}>
                                {senderType === 'user' ? <User className="w-4 h-4 text-emerald-600" /> : <ShieldCheck className="w-4 h-4 text-blue-600" />}
                            </div>
                            <div className={`max-w-[80%] space-y-1 ${senderType === 'user' ? 'items-end flex flex-col' : ''}`}>
                                <div className={`p-3 rounded-2xl text-sm ${senderType === 'user' ? 'bg-emerald-50 text-slate-700 rounded-tr-none border border-emerald-100' : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'}`}>
                                    {content}
                                </div>
                                <span className="text-[10px] text-slate-400 px-1">{time}</span>
                            </div>
                        </div>
                    )
                })}

                {/* Thông báo cuối cùng nếu ticket đã đóng/hủy/từ chối */}
                {(ticket.status === 'cancelled' || ticket.status === 'rejected' || ticket.status === 'resolved') && (
                    <div className="flex justify-center mt-4">
                        <span className={`text-xs px-3 py-1 rounded-full font-medium ${ticket.status === 'resolved' ? 'bg-emerald-50 text-emerald-600' :
                            ticket.status === 'cancelled' ? 'bg-slate-100 text-slate-500' : 'bg-red-50 text-red-600'
                            }`}>
                            {ticket.status === 'resolved' ? 'Phiên hỗ trợ đã hoàn thành' :
                                ticket.status === 'cancelled' ? 'Bạn đã hủy yêu cầu này' : 'Yêu cầu bị từ chối do không hợp lệ'}
                        </span>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            {['open', 'processing'].includes(ticket.status) ? (
                <form onSubmit={handleSendChat} className="mt-auto pt-4 border-t border-slate-100">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Nhập phản hồi..."
                            className="input input-bordered flex-1 focus:bg-white bg-white focus:border-green-600 focus:outline-0 hover:border-green-600"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                        />
                        <button type="submit" className="btn btn-square bg-emerald-600 hover:bg-emerald-700 text-white border-none">
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </form>
            ) : (
                <div className="mt-auto pt-4 border-t border-slate-100 text-center">
                    <button disabled className="btn btn-ghost btn-sm btn-wide text-slate-400 bg-slate-50">
                        Không thể phản hồi thêm
                    </button>
                </div>
            )}
        </div>
    )
}

export default TicketDetailView
