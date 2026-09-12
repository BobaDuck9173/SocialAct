import React, { useState, useEffect, memo, useRef } from 'react'
import {
    Heart,
    Share2,
    MessageCircle,
    MoreHorizontal,
    Image as ImageIcon,
    Globe,
    Lock,
    Users,
    Settings,
    PlayCircle,
    Send,
    Loader2
} from 'lucide-react';
import { useChat } from '../../pages/ChatContext.jsx';
import axios from 'axios';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';

const PostCard = memo(({ data, user }) => {
    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [likes, setLikes] = useState(data.likes || []);

    const [channel, setChannel] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loadingComments, setLoadingComments] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const [lastSentMessageId, setLastSentMessageId] = useState(null);

    const { client, loginChat } = useChat();
    const observerTarget = useRef(null);

    const isLiked = likes.some(like => like.userId === user?.userId);

    const navigate = useNavigate();

    const PAGE_SIZE = 30;
    //Lấy chatClient
    useEffect(() => {
        if (user && !client) {
            const userDataForChat = {
                userId: String(user.userId),
                uname: user.uname,
                ava_url: user.ava_url,
                apiKey: user.apiKey,
                chatToken: user.chatToken
            };
            loginChat(userDataForChat);
            console.log("userDataForChat:", userDataForChat);
        }
    }, [user, client, loginChat]);

    //Kết nối tới room posts_comments_<ID_BÀI_VIẾT>
    useEffect(() => {
        let mounted = true;

        if (showComments && client && data._id) {
            const initChannel = async () => {
                setLoadingComments(true);
                try {
                    // Quy ước ID kênh: post_comment_<ID_BÀI_VIẾT>
                    // Lưu ý: Logic tạo kênh này phải khớp với logic lúc bạn TẠO POST
                    const channelId = `post_comment_${data._id}`;
                    console.log("Kết nối kênh comment:", channelId);
                    console.log("số comment: ", data.comments);

                    // LẤY CHANNEL (Không truyền tham số options tạo mới)
                    const newChannel = client.channel('posts', channelId);

                    // Watch: Lấy lịch sử tin nhắn
                    await newChannel.watch({
                        state: true,
                        messages: { limit: PAGE_SIZE }
                    });

                    if (mounted) {
                        setChannel(newChannel);
                        setMessages(newChannel.state.messages);

                        if (newChannel.state.messages.length < PAGE_SIZE) {
                            setHasMore(false);
                        }
                    }

                    // Lắng nghe tin nhắn mới realtime
                    // eslint-disable-next-line no-unused-vars
                    newChannel.on('message.new', (event) => {
                        if (mounted) {
                            setMessages(newChannel.state.messages);
                        }
                    });

                } catch (error) {
                    console.error(`Không thể kết nối đến kênh chat của bài viết ${data._id}:`, error);
                } finally {
                    if (mounted) setLoadingComments(false);
                }
            };

            initChannel();
        }

        // Cleanup khi đóng comment hoặc unmount component
        return () => {
            mounted = false;
            if (channel) {
                channel.stopWatching();
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showComments, data._id]);

    // --- LOGIC INFINITE SCROLL (MỚI) ---
    useEffect(() => {
        // Nếu đang không mở comment hoặc đang load hoặc đã hết tin -> không làm gì
        if (!showComments || loadingMore || !hasMore) return;

        const observer = new IntersectionObserver(
            (entries) => {
                // entries[0] là thẻ div observerTarget
                if (entries[0].isIntersecting) {
                    loadMoreComments();
                }
            },
            { threshold: 1.0 } // Kích hoạt khi nhìn thấy 100% thẻ div
        );

        if (observerTarget.current) {
            observer.observe(observerTarget.current);
        }

        return () => {
            if (observerTarget.current) {
                // eslint-disable-next-line react-hooks/exhaustive-deps
                observer.unobserve(observerTarget.current);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showComments, loadingMore, hasMore, messages]);

    const loadMoreComments = async () => {
        if (loadingMore || !hasMore || !channel) return;

        setLoadingMore(true);
        try {
            const oldestMessageId = messages[0]?.id;
            if (!oldestMessageId) {
                setLoadingMore(false);
                return;
            }

            const result = await channel.query({
                messages: {
                    limit: PAGE_SIZE,
                    id_lt: oldestMessageId
                }
            });

            const olderMessages = result.messages;
            if (olderMessages.length < PAGE_SIZE) {
                setHasMore(false);
            }

            // Giả lập độ trễ nhỏ để user thấy spinner (trải nghiệm mượt hơn)
            setTimeout(() => {
                setMessages(prev => [...olderMessages, ...prev]);
                setLoadingMore(false);
            }, 1300);

        } catch (error) {
            console.error("Lỗi tải thêm:", error);
            setLoadingMore(false);
        }
    };

    // --- GỬI TIN NHẮN ---
    const handleSendComment = async (postId) => {
        if (!commentText.trim() || !channel) return;
        try {
            const text = commentText;
            const type = "COMMENT";
            setCommentText('');

            const tempId = `temp-${Date.now()}`;
            const tempMessage = {
                id: tempId,
                text: text,
                user: {
                    id: String(user.userId),
                    name: user.uname, // Hoặc user.uname tùy field của bạn
                    image: user.ava_url
                },
                created_at: new Date().toISOString(),
                status: 'sending', // Cờ đánh dấu đang gửi
                type: 'regular'
            };
            // 3. Cập nhật UI ngay lập tức (Thêm vào cuối danh sách)v
            setLastSentMessageId(tempId);
            setMessages(prev => [...prev, tempMessage]);
            console.log("messages: ", messages);

            const moderationRes = await axios.post("http://localhost:5001/chat/content/moderation", { text, type }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('jwt')}`
                }
            })
            console.log("moderation result: ", moderationRes);
            if (moderationRes && moderationRes.status === 200 && moderationRes.data.action != 'BLOCK') {
                // Gửi tin nhắn
                if (moderationRes.data.action == 'ALLOW') {
                    const response = await channel.sendMessage({ text: commentText });
                    setLastSentMessageId(response.message.id);
                } else if (moderationRes.data.action == 'MASK'){
                    const msgToSend = moderationRes.data.masked;
                    const response = await channel.sendMessage({ text: msgToSend });
                    setLastSentMessageId(response.message.id);
                }
                console.log("Gửi comment:", commentText);

                // Cập nhật số comment mới vào mongoDB
                const token = localStorage.getItem('jwt');
                const res = await axios.put('http://localhost:5001/profile/posts', { postId }, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                data.comments = res.data.count;
            }else {
                toast.error("COMMENT VI PHẠM TIÊU CHUẨN CỘNG ĐỒNG!\nHỆ THỐNG TIẾN HÀNH GỠ COMMENT CỦA BẠN!");
                console.log("nothing sent");

            }

        } catch (error) {
            console.error("Lỗi gửi comment:", error);
        }
    };

    if (!client) return (
        <div className="h-[calc(100vh-80px)] flex items-center justify-center bg-slate-50">
            <div className="animate-pulse flex flex-col items-center">
                <div className="w-16 h-16 bg-emerald-200 rounded-full mb-4"></div>
                <div className="h-4 w-48 bg-emerald-100 rounded"></div>
            </div>
        </div>
    );

    const addUserToChannel = async () => {
        const channelId = `post_comment_${data._id}`;

        try {
            const res = await axios.post("http://localhost:5001/chat/channel/add-user", { channelType: 'posts', channelId }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('jwt')}`
                }
            })

            if (res.status === 200) {
                toast.success("OK");
            }

        } catch (error) {
            console.error("Lỗi khi thêm thành viên:", error);
            // Lỗi thường gặp: User hiện tại không có quyền (không phải admin/owner của channel)
        }
    };

    // --- 1. HÀM FORMAT THỜI GIAN (Time Ago) ---
    const getTimeAgo = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now - date) / 1000);

        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + " năm trước";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + " tháng trước";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + " ngày trước";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + " giờ trước";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + " phút trước";
        return "Vừa xong";
    };

    // --- 2. HÀM LẤY ICON QUYỀN RIÊNG TƯ ---
    const getPrivacyIcon = (privacy) => {
        // Mặc định là 'public' nếu không có dữ liệu
        const type = privacy || 'public';

        switch (type) {
            case 'public':
                return (
                    <div className='tooltip tooltip-right' data-tip="Công khai">
                        <Globe className="w-4 h-4 text-slate-400" />
                    </div>);
            case 'me': // Phòng trường hợp lưu là 'me'
                return (
                    <div className='tooltip tooltip-right' data-tip="Chỉ mình tôi">
                        <Lock className="w-4 h-4 text-slate-400" />
                    </div>);
            case 'followers':
                return (
                    <div className='tooltip tooltip-right' data-tip="Người theo dõi">
                        <Users className="w-4 h-4 text-slate-400" />
                    </div>);
            case 'defined':
                return (
                    <div className='tooltip tooltip-right' data-tip="Tuỳ chỉnh">
                        <Settings className="w-4 h-4 text-slate-400" />
                    </div>);

            default:
                <div className='tooltip tooltip-right' data-tip="Công khai">
                    <Globe className="w-4 h-4 text-slate-400" />
                </div>;
        }
    };

    // --- 3. LOGIC HIỂN THỊ MEDIA (GRID ẢNH/VIDEO) ---
    const renderMediaGrid = (mediaItems) => {
        if (!mediaItems || mediaItems.length === 0) return null;

        const count = mediaItems.length;

        // CSS Grid class dựa trên số lượng ảnh
        let gridClass = "grid-cols-1";
        if (count === 2) gridClass = "grid-cols-2";
        if (count >= 3) gridClass = "grid-cols-2"; // 3+ ảnh cũng chia đôi, ảnh 3 sẽ xử lý riêng

        return (
            <div className={`grid ${gridClass} gap-1 mt-2 overflow-hidden bg-slate-100`}>
                {mediaItems.slice(0, 4).map((item, index) => {
                    // Logic hiển thị đặc biệt cho ảnh thứ 3 nếu tổng > 4 (ví dụ: +3 ảnh)
                    const isLastItem = index === 3 && count > 4;
                    const isFullSpan = count === 3 && index === 0; // Nếu có 3 ảnh, ảnh đầu full width

                    return (
                        <div
                            key={index}
                            className={`relative aspect-square cursor-pointer bg-slate-200 group ${isFullSpan ? 'col-span-2 aspect-3/1' : ''}`}
                        >
                            {item.type === 'video' ? (
                                <div className="w-full h-full flex items-center justify-center bg-black">
                                    <video src={item.url} className="w-full h-full object-cover opacity-80" />
                                    <PlayCircle className="absolute w-12 h-12 text-white opacity-90" />
                                </div>
                            ) : (
                                isLastItem ? (
                                    <img src={item.url} alt="post media" className="w-full h-full object-cover opacity-75 " />
                                ) : (
                                    <img src={item.url} alt="post media" className="w-full h-full object-cover" />
                                ))}

                            {/* Lớp phủ nếu còn nhiều ảnh hơn */}
                            {isLastItem && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white font-bold text-xl">
                                    +{count - 3}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        );
    };

    const handleToggleLikes = async (id, uname, ava_url) => {
        try {
            const token = localStorage.getItem('jwt');
            const postId = id;
            const res = await axios.put('http://localhost:5001/profile/posts/like', { postId, uname, ava_url }, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.status === 200) {
                // Cập nhật lại danh sách likes trong data
                setLikes(res.data.likes);

            }
        } catch (error) {
            console.error("Lỗi khi like/unlike bài viết:", error);
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault(); // Chặn duplicate event
            handleSendComment(data._id);
        }
    };
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-6 overflow-hidden">
            {/* --- HEADER --- */}
            <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div
                        onClick={() => { navigate('/profile', { state: { currentUser: user, userId: data.user.userId } }) }}
                        className="avatar">
                        <div className="w-10 h-10 rounded-full ring-1 ring-slate-100 overflow-hidden">
                            <img
                                src={data?.user.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Fallback"}
                                alt="author"
                                className="object-cover w-full h-full"
                            />
                        </div>
                    </div>
                    <div>
                        <h4
                            onClick={() => { navigate('/profile', { state: { currentUser: user, userId: data.user.userId } }) }}
                            className="font-bold text-slate-800 text-sm hover:underline cursor-pointer">
                            {data?.user.userName || "Người dùng ẩn danh"}
                        </h4>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                            <span>{getTimeAgo(data.createdAt)}</span>
                            <span>·</span>
                            <span>{getPrivacyIcon(data.privacy)}</span>

                        </div>
                    </div>
                </div>
                <button className="btn btn-ghost btn-sm btn-circle text-slate-400 hover:bg-white">
                    <MoreHorizontal className="w-5 h-5" />
                </button>
            </div>

            {/* --- CONTENT TEXT --- */}
            <div className="px-4 pb-3">
                <p className="text-slate-700 whitespace-pre-line text-sm md:text-base">
                    {data.content}
                </p>
            </div>

            {/* --- MEDIA CONTENT (CẬP NHẬT MỚI) --- */}
            {data.media && data.media.length > 0 && renderMediaGrid(data.media)}

            {/* --- FOOTER STATS & ACTIONS --- */}
            <div className="p-3">
                <div className="flex items-center justify-between text-slate-500 text-sm mb-3 px-1">
                    <span className="hover:underline cursor-pointer flex items-center gap-1">
                        <Heart className="w-3 h-3 text-rose-500 fill-rose-500" /> {likes?.length || 0} yêu thích
                    </span>
                    <span className="hover:underline cursor-pointer" onClick={() => setShowComments(!showComments)}>
                        {/* Nếu đã kết nối chat thì hiển thị số tin nhắn thực tế, nếu chưa thì hiển thị số cũ */}
                        {channel ? messages.length : data.comments} bình luận
                    </span>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                    <button
                        className={`btn btn-dash btn-sm flex-1 font-normal transition-transform duration-150 active:scale-90 hover:bg-slate-100 border-0 shadow-none
                        ${isLiked ? 'text-rose-600 bg-rose-50' : 'text-slate-500 hover:text-rose-500'}`}
                        onClick={() => handleToggleLikes(data._id, user.uName, user.ava_url)}
                    >
                        <Heart className={`w-5 h-5 mr-1 transition-transform
                        ${isLiked ? 'text-rose-400 fill-rose-400' : 'text-slate-500 fill-transparent'}`} /> {isLiked ? "Đã thích" : "Thích"}
                    </button>
                    <button
                        className={`btn btn-dash btn-sm flex-1 font-normal transition-transform duration-150 active:scale-90 hover:bg-slate-100 border-0 shadow-none
                            ${showComments ? 'text-blue-600 bg-blue-50' : 'text-slate-500 hover:text-blue-600'}`}
                        onClick={() => { setShowComments(!showComments); addUserToChannel(); }}
                    >
                        <MessageCircle className="w-5 h-5 mr-1" /> Bình luận
                    </button>
                    <button className="btn btn-dash btn-sm flex-1 text-slate-500 font-normal hover:bg-slate-100 hover:text-purple-600 border-0 shadow-none">
                        <Share2 className="w-5 h-5 mr-1" /> Chia sẻ
                    </button>
                </div>
            </div>

            {/* CHAT ROOM INTERFACE */}
            {showComments && (
                <div className="bg-slate-50/50 border-t border-slate-100 p-4 animate-in slide-in-from-top-2 duration-200">
                    {/* Input */}
                    <div className="flex gap-3 mb-5">
                        <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 ring-1 ring-slate-200">
                            <img src={user?.ava_url || "https://api.dicebear.com/7.x/avataaars/svg?seed=Me"} alt="me" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder="Viết bình luận..."
                                className="w-full bg-slate-100 border-none rounded-2xl py-2 pl-4 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 transition-all"
                                value={commentText}
                                onChange={(e) => setCommentText(e.target.value)}
                                onKeyDown={handleKeyDown}
                            />
                            <button onClick={() => { handleSendComment(data._id) }} className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full ${commentText.trim() ? 'text-blue-600' : 'text-slate-400'}`}>
                                <Send className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Messages List */}
                    <div className="space-y-4 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
                        {loadingComments && <div className="text-center text-xs text-slate-400">Đang tải bình luận...</div>}

                        {!loadingComments && messages.length === 0 && (
                            <div className="text-center text-slate-400 text-xs py-2">Chưa có bình luận nào.</div>
                        )}

                        {!loadingComments && [...messages].reverse().map((msg) => {
                            // 1. Tính thời gian
                            const timeString = getTimeAgo(msg.created_at);

                            // 2. Kiểm tra điều kiện highlight: 
                            // Đúng ID vừa gửi VÀ thời gian là "Vừa xong" <--- NEW LOGIC
                            const isHighlight = msg.id === lastSentMessageId && timeString === "Vừa xong";

                            // 3. Chọn class CSS động dựa trên điều kiện highlight <--- NEW CSS
                            const bubbleClass = isHighlight
                                ? "bg-emerald-50 border-2 border-emerald-400 shadow-sm transition-all duration-300" // Style highlight xanh
                                : "bg-slate-100 border-2 border-transparent"; // Style mặc định

                            return (
                                <div key={msg.id} className="flex gap-3 group animate-in slide-in-from-bottom-2 duration-200">
                                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 ring-1 ring-slate-100 mt-1 cursor-pointer">
                                        <img src={msg.user?.image || "https://api.dicebear.com/7.x/avataaars/svg?seed=" + msg.user?.id} alt="u" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1">
                                        {/* Áp dụng bubbleClass động vào thẻ div chứa nội dung */}
                                        <div className={`${bubbleClass} rounded-2xl px-3 py-2 inline-block max-w-full`}>
                                            <h5 className="font-bold text-xs text-slate-800 mb-0.5 hover:underline cursor-pointer">{msg.user?.name}</h5>
                                            <p className="text-sm text-slate-700 wrap-break-word">{msg.text}</p>
                                        </div>
                                        <div className="flex items-center gap-3 mt-1 ml-2 text-[11px] text-slate-500">
                                            {/* Hiển thị thời gian đã tính toán */}
                                            <span className={isHighlight ? "text-emerald-600 font-medium" : ""}>{timeString}</span>
                                            <span className="font-semibold cursor-pointer hover:text-slate-800">Thích</span>
                                            <span className="font-semibold cursor-pointer hover:text-slate-800">Phản hồi</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {/* --- KHU VỰC TỰ ĐỘNG TẢI THÊM --- */}
                        {/* Chỉ render phần này nếu không phải đang tải lần đầu */}
                        {!loadingComments && (
                            <div ref={observerTarget} className="py-2 w-full flex justify-center h-4">
                                {/* Nếu đang tải thêm thì hiện Spinner, nếu không thì div rỗng để trigger observer */}
                                {loadingMore && (
                                    <div className="flex items-center gap-2 text-xs text-slate-600 animate-pulse">
                                        <Loader2 className="w-4 h-4 animate-spin" /> Đang tải thêm...
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}, (prev, next) => prev.data._id === next.data._id && prev.user === next.user);

export default PostCard;
