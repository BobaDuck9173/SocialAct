/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    MessageCircle,
    Clock,
    ArrowLeft,
    Image as ImageIcon,
    Send,
    AlignLeft,
    User,
    ShieldCheck
} from 'lucide-react';
import { StreamChat } from 'stream-chat';
import toast from 'react-hot-toast';

const SupportActive = ({ setSelectedTicket, selectedTicket, CURRENT_USER }) => {
    const [activeTickets, setActiveTickets] = useState([]);
    const [messages, setMessages] = useState([]);
    const [chatInput, setChatInput] = useState('');
    const [client, setClient] = useState(null);
    const [channel, setChannel] = useState(null);


    // Hàm chuyển đổi format tin nhắn từ Stream sang format UI
    const mapStreamMessageToLocal = (msg) => {
        return {
            _id: msg.id,
            message_text: msg.text,
            // Nếu người gửi là mình -> 'admin', ngược lại là 'user'
            sender_type: msg.user.id === CURRENT_USER.userId ? 'admin' : 'user',
            created_at: msg.created_at
        };
    };

    useEffect(() => {
        const fetchTickets = async (filterType) => {
            try {
                // Gửi param filter lên server ('active' hoặc 'history')
                const res = await axios.get('http://localhost:5001/support/processing', {
                    params: { filter: filterType },
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('jwt')}` }
                });
                console.log("res: ", res.data);
                if (res.status === 200) setActiveTickets(res.data);
            } catch (error) {
                console.error("Lỗi tải danh sách:", error);
            }
        };

        fetchTickets('adActive');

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
            const channelId = selectedTicket.room;
            const newChannel = chatClient.channel('support', channelId);

            // 4. Watch kênh & Load lịch sử tin nhắn cũ
            const state = await newChannel.watch();

            // Lấy tin nhắn cũ từ Stream đổ vào State ngay lúc đầu
            const historyMessages = state.messages.map(mapStreamMessageToLocal);
            setMessages(historyMessages);

            // 5. LẮNG NGHE TIN NHẮN MỚI (Real-time)
            // Lắng nghe tin mới
            const handleNewMessage = async (event) => {
                const newMsg = mapStreamMessageToLocal(event.message);
                if (event.channel_id !== channelId) return;
                setMessages((prev) => {
                    const isExist = prev.some(m => m._id === newMsg._id);
                    if (isExist) return prev;
                    return [...prev, newMsg];
                });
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
                // Tùy chọn: Ngừng watch hẳn để tiết kiệm kết nối
                channel.stopWatching();
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [CURRENT_USER, selectedTicket?.room]);

    const handleSelectActiveTicket = (ticket) => {
        setSelectedTicket(ticket);
    }

    const handleSendChat = async (e) => {
        e.preventDefault();
        if (!chatInput.trim() || !channel) return;
        // Giữ lại nội dung để gửi, xóa input ngay cho mượt
        const msgToSend = chatInput;
        setChatInput('');

        try {
            const text = msgToSend;
            const type = "CHAT";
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
                //tự bắt được tin nhắn mình vừa gửi và update UI.
                console.log("Gửi tin nhắn thành công qua Stream!");
            } else {
                toast.error("TIN NHẮN VI PHẠM TIÊU CHUẨN CỘNG ĐỒNG!\nHỆ THỐNG TIẾN HÀNH GỠ TIN NHẮN CỦA BẠN!");
                console.log("nothing sent");
            }
        } catch (error) {
            console.error(error);
            setChatInput(msgToSend); // Trả lại text nếu lỗi
        }
    };

    const handleCloseTicket = async (ticketId, stat) => {
        const token = localStorage.getItem('jwt');

        console.log("ticket id: ", ticketId);
        console.log("status: ", stat);
        try {
            const res = await axios.put('http://localhost:5001/support/ticket', { ticketId, stat }, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.status === 200) {
                toast.success(`Đã kết thúc phiên hỗ trợ #${ticketId}`);
            }
        } catch (error) {
            console.error("Error found: ", error);
        }
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in h-[calc(100vh-8rem)]">
            {/* List Active Users */}
            <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                    <h3 className="font-bold text-gray-700 flex items-center gap-2">
                        <MessageCircle size={18} /> Đang trò chuyện ({activeTickets.length})
                    </h3>
                </div>
                {/* Load ticket list */}
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {activeTickets.map(ticket => (
                        <div
                            key={ticket.realId}
                            onClick={() => handleSelectActiveTicket(ticket)}
                            className={`p-3 rounded-xl cursor-pointer border transition-all ${selectedTicket?.realId === ticket.realId
                                ? 'bg-emerald-50 border-emerald-200 shadow-sm'
                                : 'bg-white border-transparent hover:bg-gray-50 hover:border-gray-100'
                                }`}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <span className={`font-bold text-sm ${selectedTicket?.realId === ticket.realId ? 'text-emerald-800' : 'text-gray-800'}`}>{ticket.user}</span>
                                <span className="text-xs text-gray-400">{ticket.date}</span>
                            </div>
                            <p className="text-xs font-medium text-emerald-600 mb-1 line-clamp-1">{ticket.title}</p>
                            {/* <p className="text-xs text-gray-500 truncate">{ticket.lastMsg}</p> */}
                        </div>
                    ))}
                    {activeTickets.length === 0 && (
                        <div className="text-center p-8 text-gray-400 text-sm">Chưa có phiên hỗ trợ nào đang hoạt động.</div>
                    )}
                </div>
            </div>

            {/* Chat Window */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden relative">
                {selectedTicket ? (
                    <>
                        {/* Header: Back + TicketID + Status + End Button */}
                        <div className="p-4 border-b border-gray-100 bg-white z-10 flex flex-col gap-3">
                            {/* Row 1: User Info & Actions */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <button className="btn btn-sm btn-ghost btn-circle text-gray-400 lg:hidden">
                                        <ArrowLeft size={20} />
                                    </button>
                                    <div className="flex items-center gap-3">
                                        <div className="avatar online">
                                            <div className="w-10 h-10 rounded-full">
                                                <img src={`https://i.pravatar.cc/150?u=${selectedTicket.user}`} alt="User" />
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-800">{selectedTicket.user}</h4>
                                            <span className="text-xs text-emerald-600 font-medium">Thành viên</span>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => { handleCloseTicket(selectedTicket.realId, 'closed') }}
                                    className="btn btn-sm btn-outline btn-error rounded-lg">Kết thúc hỗ trợ</button>
                            </div>

                            {/* Row 2: Meta Info */}
                            <div className="flex items-center gap-2">
                                <span className="bg-gray-100 text-gray-500 text-xs font-bold px-2 py-1 rounded">{selectedTicket.id}</span>
                                <span className="bg-blue-50 text-blue-600 text-xs font-bold px-2 py-1 rounded border border-blue-100">Mới tạo</span>
                                <span className="text-xs text-gray-400 ml-auto flex items-center gap-1"><Clock size={12} /> {selectedTicket.date}</span>
                            </div>
                        </div>

                        {/* Main Chat Area */}
                        <div className="flex-1 overflow-y-auto p-6 bg-white relative flex flex-col">

                            {/* Ticket Header Info */}
                            <div className="mb-8">
                                <h1 className="text-2xl font-bold text-gray-800 mb-2">{selectedTicket.title}</h1>
                                <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                                    <span>Danh mục: <span className="font-medium text-gray-700">{selectedTicket.category || 'Chung'}</span></span>
                                    <span className="flex items-center gap-1">Độ ưu tiên: <span className="w-2 h-2 rounded-full bg-gray-400"></span>{selectedTicket.priority}</span>
                                </div>

                                {/* Description Box */}
                                <div className="bg-[#F8FAFC] border border-gray-100 rounded-2xl p-5">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500">
                                            <AlignLeft size={16} />
                                        </div>
                                        <span className="font-bold text-gray-700 text-sm">MÔ TẢ VẤN ĐỀ</span>
                                    </div>
                                    <p className="text-gray-600 pl-11">{selectedTicket.description}</p>
                                </div>
                            </div>

                            {/* Divider */}
                            <div className="relative flex pb-4 items-center">
                                <div className="grow border-t border-slate-200"></div>
                                <span className="shrink-0 mx-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Phản hồi</span>
                                <div className="grow border-t border-slate-200"></div>
                            </div>

                            {/* Messages Area (Placeholder for history) */}
                            {Array.isArray(messages) && messages.map((msg, idx) => {
                                const content = msg.message_text;
                                const senderType = msg.sender_type;
                                const key = msg._id || idx;
                                const time = msg.created_at ? new Date(msg.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';

                                return (
                                    <div key={key} className={`flex gap-3 ${senderType === 'admin' ? 'flex-row-reverse' : ''}`}>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${senderType === 'admin' ? 'bg-blue-100' : 'bg-emerald-100'}`}>
                                            {senderType === 'admin' ? <ShieldCheck className="w-4 h-4 text-blue-600" /> : <User className="w-4 h-4 text-emerald-600" />}
                                        </div>
                                        <div className={`max-w-[80%] space-y-1 ${senderType === 'admin' ? 'items-end flex flex-col' : ''}`}>
                                            <div className={`p-3 rounded-2xl text-sm ${senderType === 'admin' ? 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm' : 'bg-emerald-50 text-slate-700 rounded-tr-none border border-emerald-100'}`}>
                                                {content}
                                            </div>
                                            <span className="text-[10px] text-slate-400 px-1">{time}</span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        {/* Footer: Input */}
                        <div className="p-4 border-t border-gray-100 bg-white">
                            <form onSubmit={handleSendChat}>
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Nhập phản hồi..."
                                        className="w-full bg-white text-gray-800 rounded-xl py-3 pl-4 pr-12 focus:outline-none border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-sm"
                                        value={chatInput}
                                        onChange={(e) => setChatInput(e.target.value)}
                                    />
                                    <button className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-emerald-500 hover:bg-emerald-600 rounded-lg flex items-center justify-center text-white transition-colors">
                                        <Send size={16} />
                                    </button>
                                </div>
                            </form>

                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-gray-50">
                        <MessageCircle size={48} className="opacity-20 mb-4" />
                        <p>Chọn một cuộc hội thoại để bắt đầu</p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default SupportActive
