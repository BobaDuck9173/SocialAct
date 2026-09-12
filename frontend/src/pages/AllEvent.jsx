import React, { useEffect, useState } from 'react';
import {
    Calendar, Clock, MapPin, ArrowRight, Filter, ChevronDown
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useLocation } from 'react-router';
import axios from 'axios';
import OrgRegister from '../components/Home/RegisterOrganisation';
import EventCard from '../components/Event/EventCard';

const EVENTS_MOCK = [
    {
        _id: '1',
        title: 'Chiến dịch Mùa Hè Xanh 2024',
        date: '20240715',
        time: '0730',
        banner: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        host_name: 'Đoàn Thanh Niên',
        location: 'Hà Giang'
    },
    {
        _id: '2',
        title: 'Workshop Sơ Cấp Cứu',
        date: '20240820',
        time: '1400',
        banner: 'https://images.unsplash.com/photo-1544027993-37dbfe43562a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        host_name: 'Hội Chữ Thập Đỏ',
        location: 'TP. HCM'
    },
    {
        _id: '3',
        title: 'Hiến Máu Nhân Đạo',
        date: '20240905',
        time: '0800',
        banner: 'https://images.unsplash.com/photo-1615461066841-6116e61058f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        host_name: 'Bệnh viện Huyết học',
        location: 'Hà Nội'
    },
    {
        _id: '4',
        title: 'Thu Gom Pin Cũ',
        date: '20240610',
        time: '0900',
        banner: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        host_name: 'Green Life',
        location: 'Đà Nẵng'
    },
    {
        _id: '5',
        title: 'Lớp Học Tình Thương',
        date: '20241012',
        time: '1730',
        banner: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        host_name: 'Nhóm Tình Nguyện',
        location: 'Cần Thơ'
    },
    {
        _id: '6',
        title: 'Giải Chạy Vì Cộng Đồng',
        date: '20241120',
        time: '0500',
        banner: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        host_name: 'Run For Life',
        location: 'TP. HCM'
    }
];
// --- MAIN PAGE ---
const AllEventsPage = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const location = useLocation();
    const CURRENT_USER = location.state?.currentUser;
    const isOrg = location.state?.isOrg;
    const org_id = location.state?.org_id;
    const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);
    const [EVENT_DATA, setEventData] = useState([]);

    useEffect(() => {
        let isMounted = true;
        const fetchEventPosts = async () => {
            try {
                await axios.get('http://localhost:5001/event/all/list', {
                    params: {
                        current_page: currentPage
                    },
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('jwt')}`
                    }
                }).then((res) => {
                    if (res.status === 200 && isMounted) {
                        console.log("Got event list successfully:", res.data);
                        setCurrentPage(parseInt(res.data.current_page));
                        setEventData(prev => [...prev, ...res.data.list]);
                    }
                }).catch((err) => {
                    console.log("error getting event list: ", err);
                })
            } catch (error) {
                console.log("Error getting event list: ", error);
            }
        }

        fetchEventPosts();
        return () => {
            isMounted = false; // Gạt cờ xuống
        };
    }, [currentPage]);

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
            <Navbar CURRENT_USER={CURRENT_USER} onOpenOrgRegister={() => { setIsOrgModalOpen(true) }} isOrg={isOrg} org_id={org_id}/>
            <OrgRegister isOpen={isOrgModalOpen} onClose={() => setIsOrgModalOpen(false)} />

            <main className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                        <div className="text-sm font-medium text-emerald-600 mb-1">Khám phá hoạt động</div>
                        <h1 className="text-3xl md:text-4xl font-bold text-slate-800">Tất cả sự kiện</h1>
                        <p className="text-slate-500 mt-2 max-w-2xl">
                            Tìm kiếm và tham gia các hoạt động tình nguyện, sự kiện cộng đồng ý nghĩa.
                        </p>
                    </div>

                    {/* Tools */}
                    <div className="flex items-center gap-3">
                        <button className="btn bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium shadow-sm">
                            <Filter className="w-4 h-4" />
                            Bộ lọc
                        </button>
                        <button className="btn bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium shadow-sm">
                            Mới nhất
                            <ChevronDown className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    {EVENT_DATA ? ([...EVENT_DATA].reverse().map((event) => (
                        <EventCard key={event._id} event={event} CURRENT_USER={CURRENT_USER} />))
                    ) : (EVENTS_MOCK.map((event) => (
                        <EventCard key={event._id} event={event} />))
                    )}

                </div>

                {/* Load More */}
                <div className="mt-12 text-center">
                    <button
                        onClick={() => setCurrentPage(parseInt(currentPage) + 1)}
                        className="px-6 py-3 bg-white border border-slate-200 text-slate-600 font-medium rounded-full hover:border-emerald-500 hover:text-emerald-600 transition-all shadow-sm">
                        Xem thêm sự kiện
                    </button>
                </div>
            </main>
        </div>
    );
};

export default AllEventsPage;