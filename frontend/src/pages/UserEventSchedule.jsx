import React, { useEffect, useState } from 'react';
import {
    Calendar, Clock, MapPin, ArrowRight, Filter, ChevronDown, Trash2, AlertCircle
} from 'lucide-react';
import ScheduleEventCard from '../components/Event/ScheduleEventCard';
import Navbar from '../components/Navbar';
import OrgRegister from '../components/Home/RegisterOrganisation';
import { useLocation, useNavigate } from 'react-router';
import axios from 'axios';
import toast from 'react-hot-toast';
import ConfirmRemoveRegister from '../components/Event/ConfirmRemoveRegister.jsx';

// --- MOCK DATA: Giả lập các sự kiện User đã đăng ký và sắp diễn ra ---
const REGISTERED_EVENTS_MOCK = [
    {
        _id: '101',
        title: 'Chiến dịch Mùa Hè Xanh 2024',
        date: '20240715',
        time: '0730',
        banner: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        host_name: 'Đoàn Thanh Niên',
        location: 'Hà Giang, Việt Nam'
    },
    {
        _id: '102',
        title: 'Workshop Sơ Cấp Cứu Cơ Bản',
        date: '20240820',
        time: '1400',
        banner: 'https://images.unsplash.com/photo-1544027993-37dbfe43562a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        host_name: 'Hội Chữ Thập Đỏ',
        location: 'Q.1, TP. Hồ Chí Minh'
    },
    {
        _id: '103',
        title: 'Tech Summit: AI & Future',
        date: '20240915',
        time: '0830',
        banner: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        host_name: 'Vietnam Tech Network',
        location: 'Trung tâm Hội nghị Quốc gia'
    },
    {
        _id: '104',
        title: 'Giải Chạy Vì Môi Trường GreenRun',
        date: '20241005',
        time: '0500',
        banner: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        host_name: 'Green Life Organization',
        location: 'Công viên Thống Nhất'
    }
];

// --- MAIN PAGE COMPONENT: User Schedule ---
const UserEventSchedule = () => {
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [myEvents, setMyEvents] = useState([]);
    const location = useLocation();
    const navigate = useNavigate();
    const CURRENT_USER = location.state?.currentUser;
    const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
    const [event_id_to_cancel, setEventIdToCancel] = useState(null);
    const isOrg = location.state?.isOrg;
    const org_id = location.state?.org_id;

    // Xử lý hủy tham gia
    const handleCancelParticipation = (eventId) => {
        // Trong thực tế, chỗ này sẽ gọi API DELETE/PUT
        setShowConfirmModal(true);
        setEventIdToCancel(eventId)
    };

    useEffect(() => {
        const fetchUserEvent = async () => {
            try {
                const res = await axios.get("http://localhost:5001/event/user/upcoming", {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('jwt')}`
                    }
                })
                if (res.status === 200) {
                    console.log(res.data.list);
                    setMyEvents(res.data.list);
                }
            } catch (error) {
                console.log("Error: ", error);
            }
        }
        fetchUserEvent();
    }, [])

    const handleCancelRegisterEvent = async (eventId) => {
        await axios.delete('http://localhost:5001/event/detail/participant/remove', {
            headers: {
                Authorization: `Bearer ${localStorage.getItem('jwt')}`
            },
            data: {
                ev_id: eventId
            }
        }).then((res) => {
            if (res.status === 200) {
                console.log("Successfully canceled registration", res.data);
                setMyEvents(prev => prev.filter(e => e.ev_id !== eventId));
                toast.success("Huỷ đăng ký tham gia thành công");
            }
        }).catch((err) => {
            console.log(err);
            toast.error("Có lỗi xảy ra!Không thể huỷ");
        });
    }

    const onConfirmCancel = () => {
        handleCancelRegisterEvent(event_id_to_cancel); // Gọi hàm huỷ của bạn
        setShowConfirmModal(false); // Đóng modal
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
            <Navbar CURRENT_USER={CURRENT_USER} onOpenOrgRegister={() => { setIsOrgModalOpen(true) }} isOrg={isOrg} org_id={org_id}/>
            <OrgRegister isOpen={isOrgModalOpen} onClose={() => setIsOrgModalOpen(false)} />

            <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
                {/* Header Section (Theo mẫu AllEvent.jsx) */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <div>
                        <div className="flex items-center gap-2 text-sm font-bold text-emerald-600 mb-2 uppercase tracking-wide">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            Lịch trình cá nhân
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
                            Sự kiện sắp diễn ra
                        </h1>
                        <p className="text-slate-500 mt-3 max-w-2xl text-lg">
                            Danh sách các sự kiện bạn đã đăng ký tham gia. Đừng quên kiểm tra thời gian và địa điểm nhé!
                        </p>
                    </div>

                    {/* Tools / Filters */}
                    <div className="flex items-center gap-3">
                        <button className="btn bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-emerald-600 hover:border-emerald-200 px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-sm transition-all">
                            <Filter className="w-4 h-4" />
                            Lọc sự kiện
                        </button>
                        <button className="btn bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-emerald-600 hover:border-emerald-200 px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-sm transition-all">
                            Sắp xếp: Gần nhất
                            <ChevronDown className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Grid Layout (Theo mẫu AllEvent.jsx) */}
                {myEvents.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                        {myEvents.map((event) => (
                            <ScheduleEventCard
                                key={event._id}
                                event={event}
                                onCancel={handleCancelParticipation}
                                CURRENT_USER={CURRENT_USER}
                            />
                        ))}
                    </div>
                ) : (
                    // Empty State
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
                        <div className="bg-emerald-50 p-6 rounded-full mb-6">
                            <AlertCircle className="w-12 h-12 text-emerald-500" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Chưa có sự kiện nào</h3>
                        <p className="text-slate-500 text-center max-w-md mb-6">
                            Bạn chưa đăng ký tham gia sự kiện nào sắp tới. Hãy khám phá thêm các hoạt động mới nhé!
                        </p>
                        <button
                            onClick={() => { navigate('/events', { state: { currentUser: CURRENT_USER } }) }}
                            className="px-6 py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200">
                            Khám phá sự kiện
                        </button>
                    </div>
                )}

                {showConfirmModal && (
                    <ConfirmRemoveRegister onConfirmCancel={onConfirmCancel} setShowConfirmModal={setShowConfirmModal} />
                )}

            </main>
        </div>
    );
};

export default UserEventSchedule;