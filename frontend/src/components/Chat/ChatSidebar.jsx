/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

const ChatSidebar = ({ client, currentUser, activeChannel, onSelectChannel }) => {
    const [channels, setChannels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hasMore, setHasMore] = useState(true); // Cờ kiểm tra còn dữ liệu không
    const [offset, setOffset] = useState(0);

    // Lọc các kênh của user hiện tại
    const filters = {
        type: 'messaging',
        members: { $in: [String(currentUser.userId)] },
    };

    const sort = { last_message_at: -1 };

    const loadChannels = async (currentOffset) => {
        const options = {
            watch: true,
            state: true,
            limit: 20, // Mỗi lần tải 20 cái
            offset: currentOffset,
        };

        const newChannels = await client.queryChannels(filters, sort, options);

        if (newChannels.length < 20) {
            setHasMore(false); // Nếu trả về ít hơn 20 nghĩa là hết rồi
        }

        return newChannels;
    };

    useEffect(() => {
        const fetchChannels = async () => {
            if (!client || !currentUser) return;
            const initialChannels = await loadChannels(0);
            setChannels(initialChannels);
            setOffset(20); // Tăng offset lên cho lần sau
            setLoading(false);
        };

        fetchChannels();
    }, [client, currentUser]);

    const handleScroll = async (e) => {
        const { scrollTop, clientHeight, scrollHeight } = e.target;
        // Nếu cuộn gần tới đáy và còn dữ liệu
        if (scrollHeight - scrollTop <= clientHeight + 50 && hasMore && !loading) {
            setLoading(true); // (Có thể tạo loading riêng cho pagination để ko che màn hình)

            const moreChannels = await loadChannels(offset);
            setChannels(prev => [...prev, ...moreChannels]); // Nối vào danh sách cũ
            setOffset(prev => prev + 20);

            setLoading(false);
        }
    };

    const getPartner = (channel) => {
        const members = Object.values(channel.state.members);
        const partner = members.find(m => m.user.id !== String(currentUser.userId));
        return partner ? partner.user : { name: 'Người dùng', image: '' };
    };

    if (loading && channels.length === 0) return <div className="p-4 text-emerald-600 text-sm">Đang tải danh sách...</div>;

    return (
        <div className="flex flex-col h-full bg-white border-r border-emerald-100/50">
            {/* Header Sidebar */}
            <div className="p-5">
                <h2 className="text-xl font-bold text-slate-800 mb-4">Tin nhắn</h2>
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Tìm kiếm tình nguyện viên..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-black"
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                </div>
            </div>

            {/* List */}
            <div
                className="flex-1 overflow-y-auto space-y-1 p-2 custom-scrollbar"
                onScroll={handleScroll}
            >
                {channels.length === 0 ? (
                    <div className="text-center text-slate-400 text-sm mt-10">Chưa có cuộc trò chuyện nào</div>
                ) : (
                    channels.map((channel) => {
                        const partner = getPartner(channel);
                        const lastMsg = channel.state.messages[channel.state.messages.length - 1];
                        const isActive = activeChannel?.id === channel.id;
                        const unread = channel.countUnread();

                        return (
                            <div
                                key={channel.id}
                                onClick={() => onSelectChannel(channel)}
                                className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${isActive
                                    ? 'bg-emerald-50 shadow-sm border border-emerald-100'
                                    : 'hover:bg-slate-50 border border-transparent'
                                    }`}
                            >
                                <div className="relative">
                                    <img
                                        src={partner.image || 'https://ui-avatars.com/api/?name=' + partner.name}
                                        alt="ava"
                                        className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                                    />
                                    {partner.online && (
                                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h4 className={`text-sm truncate ${unread > 0 ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'}`}>
                                            {partner.name}
                                        </h4>
                                        {lastMsg && (
                                            <span className="text-[10px] text-slate-400 shrink-0">
                                                {format(new Date(lastMsg.created_at), 'HH:mm')}
                                            </span>
                                        )}
                                    </div>
                                    <p className={`text-xs truncate ${unread > 0 ? 'text-slate-900 font-bold' : 'text-slate-500'}`}>
                                        {lastMsg?.user?.id === String(currentUser.userId) && 'Bạn: '}
                                        {lastMsg?.text || 'Bắt đầu trò chuyện'}
                                    </p>
                                </div>
                                {unread > 0 && (
                                    <div className="w-5 h-5 bg-emerald-600 rounded-full flex items-center justify-center text-[10px] text-white font-bold shadow-md shadow-emerald-200">
                                        {unread}
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}

                {loading && channels.length > 0 && (
                    <div className="text-center text-xs text-slate-400 py-2">Đang tải thêm...</div>
                )}
            </div>
        </div>
    );
};

export default ChatSidebar;