import React from 'react';
import StatusBadge from './StatusBadge';
import {
    ClipboardList,
    ArrowLeft,
    CheckCircle2,
    File,
    Image as ImageIcon,
    Download,
    AlertCircle
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { StreamChat } from 'stream-chat';

const SupportDetail = ({ handleBackToList, selectedTicket, setModalAction, modalAction, CURRENT_USER }) => {
    const handleSubmit = async (ticketId) => {
        const token = localStorage.getItem('jwt');
        let stat = '';
        if (modalAction === 'approve')
            stat = "processing";
        else if (modalAction === 'reject')
            stat = "rejected";

        console.log("ticket id: ", ticketId);
        console.log("status: ", stat);
        try {
            const res = await axios.put('http://localhost:5001/support/ticket', { ticketId, stat }, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.status === 200) {
                if (res.data.stat === "accepted") {
                    toast.success(`Đã phê duyệt yêu cầu #${ticketId}`);
                    addUserToChannel();
                }
                else if (res.data.stat === "rejected")
                    toast.error(`Đã từ chối yêu cầu #${selectedTicket.id}`);
            }
        } catch (error) {
            console.error("Error found: ", error);
        }
    }

    const addUserToChannel = async () => {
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

        try {
            const res = await axios.post("http://localhost:5001/chat/channel/add-user", { channelType: 'support', channelId }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('jwt')}`
                }
            })

            if (res.status === 200) {
                toast.success("OK");
                await newChannel.sendMessage({
                    text: `${CURRENT_USER.uname} đang hỗ trợ yêu cầu của bạn`,
                    type: 'system', // Đánh dấu là tin nhắn hệ thống
                });
            } else {
                toast.error("Có lỗi xảy ra!\nKết nối trò chuyện thất bại!");
            }


        } catch (error) {
            console.error("Lỗi khi thêm thành viên:", error);
            // Lỗi thường gặp: User hiện tại không có quyền (không phải admin/owner của channel)
        }
    };

    return (
        <div className="animate-fade-in">
            <div className="mb-4">
                <button onClick={handleBackToList} className="btn btn-sm btn-circle btn-ghost text-gray-500 hover:text-emerald-600 hover:bg-emerald-50">
                    <ArrowLeft size={20} />
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Cột trái: Thông tin chính */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl">
                        <div className="card-body p-6">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-800 mb-2">{selectedTicket?.title}</h2>
                                    <div className="text-sm text-gray-500 flex flex-col gap-1">
                                        <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded w-fit text-gray-600 font-bold">ID: #{selectedTicket?.id}</span>
                                        <span className="mt-1">Yêu cầu được tạo lúc: <span className="font-medium text-gray-700">{selectedTicket?.date}</span></span>
                                    </div>
                                </div>
                                <StatusBadge status={selectedTicket?.status} />
                            </div>

                            <div className="divider my-0"></div>

                            <div className="py-6">
                                <h4 className="font-bold text-gray-800 mb-3 text-lg">Mô tả chi tiết</h4>
                                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                                    <p className="text-gray-700 leading-relaxed whitespace-pre-line text-base">{selectedTicket?.description || "Không có mô tả chi tiết."}</p>
                                </div>
                            </div>

                            {selectedTicket?.attachments && selectedTicket.attachments.length > 0 && (
                                <div className="pb-6">
                                    <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2 text-lg"><ClipboardList size={20} /> Đính kèm ({selectedTicket.attachments.length})</h4>
                                    <div className="flex flex-wrap gap-4">
                                        {selectedTicket.attachments.map((file, idx) => (
                                            <div key={idx} className="flex items-center gap-4 p-4 border border-gray-200 rounded-2xl bg-white hover:border-emerald-200 hover:shadow-md transition-all cursor-pointer group min-w-[200px]">
                                                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                                                    {file.type === 'image' ? <ImageIcon size={24} /> : <File size={24} />}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="text-sm font-bold text-gray-700 truncate max-w-[140px]">{file.name}</div>
                                                    <div className="text-xs text-gray-400 mt-1">{file.size}</div>
                                                </div>
                                                <button className="btn btn-sm btn-circle btn-ghost text-gray-400 hover:text-emerald-600"><Download size={18} /></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Cột phải: Thông tin người dùng & Hành động */}
                <div className="space-y-6">
                    <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl">
                        <div className="card-body p-6">
                            <h4 className="font-bold text-gray-800 mb-4 text-lg">Người yêu cầu</h4>
                            <div className="flex items-center gap-3 mb-6 p-3 bg-gray-50 rounded-xl border border-gray-100">
                                <div className="avatar">
                                    <div className="w-12 h-12 rounded-full ring ring-emerald-100 ring-offset-2">
                                        <img src={`https://i.pravatar.cc/150?u=${selectedTicket?.user}`} alt="avatar" />
                                    </div>
                                </div>
                                <div>
                                    <div className="font-bold text-gray-800 text-base">{selectedTicket?.user}</div>
                                    <div className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full w-fit mt-1">Thành viên tích cực</div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between text-sm py-2 border-b border-gray-50">
                                    <span className="text-gray-500">Vấn đề:</span>
                                    <span className="font-bold text-gray-700 text-right">{selectedTicket?.category || "Chung"}</span>
                                </div>
                                <div className="flex justify-between text-sm py-2 border-b border-gray-50">
                                    <span className="text-gray-500">Độ ưu tiên:</span>
                                    <span className={`font-bold ${selectedTicket?.priority === 'High' ? 'text-red-600' :
                                        selectedTicket?.priority === 'Medium' ? 'text-orange-500' : 'text-blue-500'
                                        }`}>{selectedTicket?.priority}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl">
                        <div className="card-body p-6">
                            <h4 className="font-bold text-gray-800 mb-4 text-lg">Phê duyệt yêu cầu</h4>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    // onClick={() => handleSubmit( selectedTicket.realId, 'rejected')}
                                    onClick={() => { setModalAction('reject') }}
                                    className="btn btn-outline btn-error w-full font-bold rounded-xl h-12"
                                >
                                    Từ chối
                                </button>
                                <button
                                    // onClick={() => handleSubmit( selectedTicket.realId, 'processing')}
                                    onClick={() => { setModalAction('approve') }}
                                    className="btn btn-primary bg-emerald-600 border-none text-white w-full font-bold hover:bg-emerald-700 rounded-xl h-12 shadow-md hover:shadow-lg transition-all"
                                >
                                    Hỗ trợ
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL CONFIRMATION */}
            {modalAction && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 scale-100 animate-scale-in border border-gray-100">
                        <div className="flex flex-col items-center text-center mb-8">
                            <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-sm ${modalAction === 'approve' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                                }`}>
                                {modalAction === 'approve' ? <CheckCircle2 size={40} /> : <AlertCircle size={40} />}
                            </div>
                            <h3 className="text-2xl font-bold text-gray-800 mb-2">
                                {modalAction === 'approve' ? 'Xác nhận hỗ trợ?' : 'Xác nhận từ chối?'}
                            </h3>
                            <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">
                                {modalAction === 'approve'
                                    ? 'Hành động này sẽ ghi nhận bạn đã xử lý yêu cầu và thông báo tới người dùng.'
                                    : 'Bạn có chắc chắn muốn từ chối? Người dùng sẽ nhận được thông báo về việc này.'}
                            </p>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={() => setModalAction(null)}
                                className="btn btn-ghost flex-1 text-slate-500 hover:bg-black hover:text-white transition-all font-bold rounded-xl h-12 border border-transparent hover:border-black"
                            >
                                Huỷ bỏ
                            </button>
                            <button
                                onClick={() => { handleSubmit(selectedTicket.realId) }}
                                className={`btn flex-1 border-none text-white transition-all font-bold rounded-xl h-12 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 ${modalAction === 'approve'
                                    ? 'bg-emerald-600 hover:bg-emerald-700'
                                    : 'bg-red-500 hover:bg-red-600'
                                    }`}
                            >
                                Xác nhận
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default SupportDetail
