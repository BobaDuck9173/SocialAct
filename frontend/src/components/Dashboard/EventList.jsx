import React, { useState, useEffect } from 'react';
import {
    Activity,
    CheckCircle,
    Calendar,
    CheckSquare,
    PlayCircle,
    Image as ImageIcon,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import axios from 'axios';
import toast from 'react-hot-toast';
// import HostName from './HostName.jsx';

const HostName = ({ id }) => {
    const [name, setName] = useState("Đang tải...");

    useEffect(() => {
        const fetchName = async () => {
            if (!id) {
                setName("Ẩn danh");
                return;
            }

            const token = localStorage.getItem('jwt');
            try {
                const res = await axios.get('http://localhost:5001/profile/info', {
                    params: { idParam: id },
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (res.status === 200) {
                    setName(res.data.uname);
                }
            } catch (error) {
                console.log("Error get host name: ", error);
                setName("Ẩn danh");
            }
        };

        fetchName();
    }, [id]); // Chỉ chạy lại khi ID thay đổi

    return <span className="text-emerald-600">{name}</span>;
};

const EventList = ({ activeTab }) => {
    const pageTitle = activeTab === 'events-approval' ? 'Sự kiện chờ phê duyệt' : 'Sự kiện đang diễn ra';
    const pageIcon = activeTab === 'events-approval' ? <CheckSquare size={20} /> : <PlayCircle size={20} />;
    const [eventList, setEventList] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem('jwt');
        let isMounted = true;
        setEventList([]);
        const fetchEvent = async () => {
            const stat = activeTab === 'events-approval' ? 'Pending' : 'Running';
            try {
                await axios.get('http://localhost:5001/event/list', {
                    params: {
                        id: -1,
                        stat
                    },
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }).then((res) => {
                    if (isMounted && res.status === 200) {
                        console.log("Got event list for:", stat, res.data);
                        setEventList(res.data.list || []); // Fallback về mảng rỗng nếu list null
                    }
                }).catch((err) => {
                    if (isMounted) {
                        console.log("Error getting event list: ", err);
                    }
                })
            } catch (error) {
                console.log("Error getting event list: ", error);
            }
        }
        fetchEvent();
        return () => {
            isMounted = false;
        };
    }, [activeTab]);

    const formatDisplayDate = (date) => {
        const year = date.substring(0, 4);
        const month = date.substring(4, 6);
        const day = date.substring(6, 8);

        return `${day}/${month}/${year}`;
    }

    const handleUpdateTicketStatus = async (ev_id, stat) => {
        try {
            const res = await axios.put("http://localhost:5001/event/status", { ev_id, stat }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('jwt')}`
                }
            })
            if (res.status === 200) {
                toast.success("Cập nhập ticket thành công");
            }

        } catch (error) {
            console.log("Frontend error: ", error);
        }
    }

    return (
        <div className="space-y-4 animate-fade-in">
            <div className="flex justify-between items-center px-2">
                <h3 className="font-bold text-lg text-emerald-800 flex items-center gap-2">
                    {pageIcon}
                    {pageTitle} <span className="text-sm font-normal text-gray-500">({eventList.length})</span>
                </h3>
                <button className="btn btn-sm btn-primary bg-emerald-600 hover:bg-emerald-700 border-none text-white rounded-lg px-6 font-medium">+ Tạo chiến dịch mẫu</button>
            </div>
            {eventList.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 bg-white rounded-2xl border border-dashed border-gray-300">
                    <div className="p-4 bg-gray-50 rounded-full mb-3">
                        {activeTab === 'events-approval' ? <CheckCircle size={32} className="text-gray-400" /> : <Activity size={32} className="text-gray-400" />}
                    </div>
                    <p className="text-gray-500 font-medium">Không có sự kiện nào trong danh sách này.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {Array.isArray(eventList) && eventList.map((event) => (

                        <div key={event.ev_id} className="card bg-white shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 rounded-2xl hover:-translate-y-1">
                            <div className="card-body p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="flex items-center mb-1">
                                            <span className="badge badge-xs badge-ghost text-xs uppercase font-bold tracking-wider py-3 px-2">{event.category}</span>
                                        </div>
                                        <h4 className="card-title font-bold text-gray-800 text-xl">{event.title}</h4>
                                        <p className="text-xs text-gray-500 mt-1 font-medium">
                                            Bởi: {event.host_name}
                                        </p>
                                    </div>
                                    <StatusBadge status={event.status} />
                                </div>
                                <div className="flex items-center gap-2 text-xs text-gray-400 mt-3">
                                    <Calendar size={14} /> <span>{formatDisplayDate(event.dateStart)}</span>
                                </div>
                                <div className="card-actions justify-end mt-4 pt-4 border-t border-gray-50">
                                    {event.status === 'Pending' && activeTab === 'events-approval' ? (
                                        <>
                                            <button
                                                onClick={() => handleUpdateTicketStatus(event.ev_id, 'Denied')}
                                                className="btn btn-sm btn-outline btn-error rounded-lg px-4 font-medium">Từ chối</button>
                                            <button
                                                onClick={() => handleUpdateTicketStatus(event.ev_id, 'Approved')}
                                                className="btn btn-sm btn-primary bg-emerald-600 border-none rounded-lg px-4 font-medium">Duyệt ngay</button>
                                        </>
                                    ) : (
                                        <div className="flex">
                                            <button className="btn btn-sm btn-outline rounded-lg font-medium px-5">Quản lý</button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default EventList
