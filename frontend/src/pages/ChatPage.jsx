import React, { useState, useEffect } from 'react';
import { useChat } from './ChatContext';
import ChatSidebar from '../components/Chat/ChatSidebar';
import ChatWindow from '../components/Chat/ChatWindow';
import { MessageSquareHeart } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import Navbar from '../components/Chat/Navbar.jsx';

const ChatPage = () => {
    const [activeTab, setActiveTab] = useState('chat');
    const { client, loginChat } = useChat();
    const [activeChannel, setActiveChannel] = useState(null);
    const location = useLocation();
    const CURRENT_USER = location.state?.currentUser;

    const navigate = useNavigate();

    // [QUAN TRỌNG] Logic Back-up: 
    // Nếu người dùng F5 tại trang này, CURRENT_USER từ Home chưa kịp truyền,
    // ta cần gọi lại loginChat nếu có data (Trường hợp user đi từ Home sang thì đã có client rồi)
    useEffect(() => {
        if (CURRENT_USER && !client) {
            const userDataForChat = {
                userId: String(CURRENT_USER.userId),
                uname: CURRENT_USER.uname,
                ava_url: CURRENT_USER.ava_url,
                apiKey: CURRENT_USER.apiKey, // Giả sử đã có trong CURRENT_USER
                chatToken: CURRENT_USER.chatToken
            };
            loginChat(userDataForChat);
        }
    }, [CURRENT_USER, client, loginChat]);

    if (!client) return (
        <div className="h-[calc(100vh-80px)] flex items-center justify-center bg-slate-50">
            <div className="animate-pulse flex flex-col items-center">
                <div className="w-16 h-16 bg-emerald-200 rounded-full mb-4"></div>
                <div className="h-4 w-48 bg-emerald-100 rounded"></div>
            </div>
        </div>
    );

    const handleActiveTab = (item) =>{
        setActiveTab(item.id);

        switch (item.id){
            case "home": {
                navigate('/');
                return;
            }
            case "profile": {
                navigate('/profile', { state: { currentUser: CURRENT_USER } });
                return;
            }
            case "chat" : {
                navigate('/chat', { state: { currentUser: CURRENT_USER } });
                return;
            }
        }
    }

    return (    
        <div className="bg-gray-100 min-h-screen pt-4 pb-4 px-4">
            {/* Container giới hạn chiều rộng, bo góc đẹp */}
            <div className="max-w-[1200px] mx-auto h-[85vh] bg-white rounded-2xl border border-emerald-200 overflow-hidden flex shadow-lg mt-4.5">

                {/* Cột trái: 35% */}
                <div className="w-[350px] shrink-0">
                    <ChatSidebar
                        client={client}
                        currentUser={CURRENT_USER}
                        activeChannel={activeChannel}
                        onSelectChannel={setActiveChannel}
                    />
                </div>

                <div className='max-w-px min-w-px bg-slate-200' ></div>

                {/* Cột phải: Còn lại */}
                <div className="flex-1">
                    {activeChannel ? (
                        <ChatWindow
                            channel={activeChannel}
                            currentUser={CURRENT_USER}
                        />
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-slate-100">
                            <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mb-6 shadow-sm">
                                <MessageSquareHeart className="w-12 h-12 text-emerald-400 ml-1" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-700 mb-2">Kết nối tình nguyện viên</h3>
                            <p className="text-sm max-w-xs text-center text-slate-500">
                                Chọn một cuộc trò chuyện để bắt đầu chia sẻ yêu thương và đóng góp cho cộng đồng.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <Navbar activeTab={activeTab} handleActiveTab={handleActiveTab} />
        </div>
    );
};

export default ChatPage;