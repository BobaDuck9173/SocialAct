import React, { createContext, useContext, useState } from 'react';
import { StreamChat } from 'stream-chat';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
    const [client, setClient] = useState(null);
    const [unreadCount, setUnreadCount] = useState(0);

    // Hàm này sẽ được gọi từ Home hoặc ChatPage khi đã có dữ liệu user
    const loginChat = async (userData) => {
        if (!userData?.apiKey || !userData?.chatToken) return;

        const chatClient = StreamChat.getInstance(userData.apiKey);

        // Singleton Check: Nếu đã kết nối đúng user này rồi thì không làm gì cả
        if (chatClient.userID === userData.userId) {
            setClient(chatClient); // Vẫn setClient để update state
            // Update lại số tin chưa đọc lỡ đâu có tin mới lúc F5
            const count = await chatClient.getUnreadCount();
            setUnreadCount(count.total_unread_count);
            return;
        }

        // Nếu đang kết nối user khác, ngắt trước
        if (chatClient.userID && chatClient.userID !== userData.userId) {
            await chatClient.disconnectUser();
        }

        try {
            await chatClient.connectUser(
                {
                    id: userData.userId,
                    name: userData.uname,
                    image: userData.ava_url,
                },
                userData.chatToken
            );

            setClient(chatClient);

            // Lấy số tin chưa đọc
            const count = await chatClient.getUnreadCount();
            setUnreadCount(count.total_unread_count);

            // Lắng nghe sự kiện toàn cục
            chatClient.on('notification.message_new', () => {
                setUnreadCount(prev => prev + 1);
            });
            chatClient.on('notification.mark_read', (e) => {
                if (e.total_unread_count !== undefined) setUnreadCount(e.total_unread_count);
            });

        } catch (error) {
            console.error("Lỗi kết nối Stream:", error);
        }
    };

    const logoutChat = async () => {
        if (client) {
            await client.disconnectUser();
            setClient(null);
            setUnreadCount(0);
        }
    };

    return (
        <ChatContext.Provider value={{ client, unreadCount, loginChat, logoutChat }}>
            {children}
        </ChatContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useChat = () => useContext(ChatContext);