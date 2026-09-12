import React, { useState, useEffect } from 'react';
import {
    Calendar, MapPin, Users, Plus,
    MoreVertical, Image as ImageIcon,
    ClipboardCheck
} from 'lucide-react';
import CreateEventPage from '../../pages/CreateEvent';
import axios from 'axios';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

const MY_EVENTS = [
    {
        ev_id: 99999,
        title: "Chiến dịch Mùa Hè Xanh 2025",
        dateStart: "20250615",
        location: "Huyện Củ Chi, TP.HCM",
        status: "Pending",
        participants: 45,
        capacity: 150,
        pending_approvals: 12,
        img_url: "https://images.unsplash.com/photo-1593113598332-cd288d649433?w=150&h=100&fit=crop"
    },
    {
        ev_id: 99998,
        title: "Phát suất ăn đêm cho người vô gia cư",
        dateStart: "20241220",
        location: "Quận 1, TP.HCM",
        status: "Pending",
        participants: 28,
        capacity: 30,
        pending_approvals: 5,
        img_url: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=150&h=100&fit=crop"
    },
    {
        ev_id: 99991,
        title: "Trồng cây gây rừng Cần Giờ",
        dateStart: "20241110",
        location: "Rừng Sác, Cần Giờ",
        status: "Completed",
        participants: 100,
        capacity: 100,
        pending_approvals: 0,
        img_url: "https://images.unsplash.com/photo-1542601906990-b4d3fb7d5fa5?w=150&h=100&fit=crop"
    }
];

const Events = ({ CURRENT_USER, orgId, onManageEvent }) => {
    const [events, setEvents] = useState([]);
    const [eventCount, setEventCount] = useState([]);
    const [isCreateEventOpen, setCreateEventOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);

    const EventStatusBadge = ({ status }) => {
        const config = {
            Pending: { label: "Đang chờ duyệt", color: "bg-gray-100 text-gray-600 border-gray-200" },
            Approved: { label: "Đang mở đăng ký", color: "bg-blue-50 text-blue-700 border-blue-200" },
            Denied: { label: "Bị từ chối", color: "bg-red-50 text-red-700 border-red-200" },
            Completed: { label: "Đã kết thúc", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
            Running: { label: "Đang diễn ra", color: "bg-purple-50 text-purple-700 border-purple-200" },
            Cancelled: { label: "Đã huỷ", color: "bg-red-50 text-red-700 border-red-200" }

        };
        const cfg = config[status] || config.Pending;
        return (
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${cfg.color}`}>
                {cfg.label}
            </span>
        );
    };

    useEffect(() => {
        let isMounted = true;
        const fetchEvents = async () => {
            try {
                const res = await axios.get('http://localhost:5001/event/events/list', {
                    params: {
                        org_id: orgId,
                        currentPage
                    },
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('jwt')}`
                    }
                });
                if (res.status === 200 && isMounted) {
                    const result = res.data.events_list;
                    console.log("result list: ", result);

                    const total_length = events.length + result.length;
                    const pages = total_length / 10;
                    setCurrentPage(pages);

                    setEvents(prev => [...prev, ...result]);
                    console.log("events: ", events);
                    setEventCount(res.data.events_count);
                }
            } catch (error) {
                console.log("Front end error: ", error);
            }
        }

        fetchEvents();
        return () => {
            isMounted = false; // Gạt cờ xuống
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentPage]);

    const reverseFormatDate = (date) => {
        if (!date) return;
        const year = date.substring(0, 4);
        const month = date.substring(4, 6);
        const day = date.substring(6, 8);

        //Năm - tháng - ngày
        const formattedDate = `${year}-${month}-${day}`;

        // Thứ, ngày/tháng/năm
        const formatDaysInWeek = format(new Date(formattedDate), "EEEE, dd/MM/yyyy", {
            locale: vi
        });

        //Viết hoa chữ cái đầu (thứ -> Thứ)
        const result = formatDaysInWeek.charAt(0).toUpperCase() + formatDaysInWeek.slice(1);

        return result;
    };

    return (
        <div>
            <CreateEventPage isOpen={isCreateEventOpen} onClose={() => { setCreateEventOpen(false) }} CURRENT_USER={CURRENT_USER} />
            <div className="flex justify-between items-center mb-6">
                <div className="join shadow-sm">
                    <button className="join-item btn btn-sm text-slate-700 bg-white border-gray-200">Tất cả</button>
                    <button className="join-item btn btn-sm text-slate-700 bg-gray-50 border-gray-200 font-normal">Đang mở</button>
                    <button className="join-item btn btn-sm text-slate-700 bg-gray-50 border-gray-200 font-normal">Đã đóng</button>
                </div>
                <button
                    onClick={() => { setCreateEventOpen(true) }}
                    className="btn bg-emerald-600 hover:bg-emerald-700 text-white btn-sm gap-2 border-none">
                    <Plus size={18} /> Tạo sự kiện mới
                </button>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {events.map(evt => (
                    <div key={evt.ev_id} className="card bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden hover:shadow-md transition-all">
                        <div className="flex flex-col md:flex-row">
                            <div className="w-full md:w-64 h-48 md:h-auto relative">
                                <img src={evt.img_url} className="w-full h-full object-cover" alt="Event cover" />
                                <div className="absolute top-3 left-3">
                                    <EventStatusBadge status={evt.status} />
                                </div>
                            </div>
                            <div className="flex-1 p-6 flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-lg text-gray-800 mb-1">{evt.title}</h3>
                                            <div className="text-sm text-gray-500 flex gap-4">
                                                <span className="flex items-center gap-1"><Calendar size={14} /> {reverseFormatDate(evt.dateStart)}</span>
                                                <span className="flex items-center gap-1"><MapPin size={14} /> {evt.location}</span>
                                            </div>
                                        </div>
                                        <div className="dropdown dropdown-end">
                                            <label tabIndex={0} className="btn btn-ghost btn-sm btn-circle"><MoreVertical size={18} /></label>
                                            <ul tabIndex={0} className="dropdown-content z-1 menu p-2 shadow bg-base-100 rounded-box w-52">
                                                <li><a>Chỉnh sửa thông tin</a></li>
                                                <li><a>Gửi thông báo (Email/App)</a></li>
                                                <li><a>Xuất danh sách TNV</a></li>
                                                <li className="text-red-600"><a>Hủy sự kiện</a></li>
                                            </ul>
                                        </div>
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-4">
                                        <div className="bg-gray-50 p-3 rounded-lg">
                                            <div className="text-xs text-gray-500">Đã đăng ký</div>
                                            <div className="font-bold text-emerald-600">{evt.participants}
                                                {evt.capacity > 0 && (
                                                    <span className="text-gray-400 font-normal">/ {evt.capacity}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="bg-gray-50 p-3 rounded-lg">
                                            <div className="text-xs text-gray-500">Cần duyệt</div>
                                            <div className="font-bold text-orange-500">{eventCount.find(item => item.ev_id == evt.ev_id)?.count || 0} đơn</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 flex gap-3 pt-4 border-t border-gray-100">
                                    <button 
                                    onClick={() => onManageEvent(evt)}
                                    className="btn btn-sm bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 w-1/2">
                                        <ClipboardCheck size={16} /> Quản lý thông tin
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Events
