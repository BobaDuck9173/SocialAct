import React, { useEffect } from 'react';
import {
    Calendar, Users, CheckCircle,
    Clock, XCircle, Image as ImageIcon,
    ClipboardCheck,
} from 'lucide-react';
import axios from 'axios';

const Overview = ({ ORGANIZER_INFO, pendingVols, setActiveTab, setPendingVols, org_id }) => {
    // eslint-disable-next-line no-unused-vars
    const QuickStat = ({ label, value, icon: Icon, subtext }) => (
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-start justify-between">
            <div>
                <p className="text-gray-500 text-xs uppercase font-semibold mb-1">{label}</p>
                <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
                <p className="text-xs text-emerald-600 font-medium mt-1">{subtext}</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
                <Icon size={24} />
            </div>
        </div>
    );

    useEffect(() => {
        const fectchVolunteers = async () => {
            try {
                const res = await axios.get('http://localhost:5001/event/volunteers/list', {
                    params: {
                        org_id
                    },
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('jwt')}`
                    }
                });
                if (res.status === 200) {
                    console.log("3 random volunteers: ", res.data.volunteers_list);
                    const copyArr = [...res.data.volunteers_list];
                    const result = []
                    for (let i = 0; i < 3; i++) {
                        if (copyArr.length === 0) break; // Phòng trường hợp mảng gốc ít hơn 3 phần tử

                        // Chọn 1 index ngẫu nhiên
                        const randomIndex = Math.floor(Math.random() * copyArr.length);

                        // Đẩy phần tử đó vào kết quả
                        result.push(copyArr[randomIndex]);

                        // Xóa phần tử đó khỏi mảng tạm để không bị chọn trùng lại
                        copyArr.splice(randomIndex, 1);
                    }
                    setPendingVols(result);
                }
            } catch (error) {
                console.log("Front end error: ", error);
            }
        }

        fectchVolunteers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [org_id]);

    return (
        <div className="space-y-8">
            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <QuickStat label="Tổng sự kiện" value={ORGANIZER_INFO.stats.totalEvents} icon={Calendar} subtext="3 sự kiện đang chạy" />
                <QuickStat label="Tổng TNV" value={ORGANIZER_INFO.stats.totalVolunteers} icon={Users} subtext="+120 tháng này" />
                <QuickStat label="Giờ cống hiến" value={ORGANIZER_INFO.stats.impactHours} icon={Clock} subtext="Tương đương 233 ngày" />
            </div>

            {/* Pending Actions Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Pending Approvals */}
                <div className="lg:col-span-2 card bg-white border border-gray-200 shadow-sm rounded-xl">
                    <div className="card-header p-6 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                            <ClipboardCheck className="text-emerald-600" size={20} />
                            Đơn đăng ký cần duyệt ({pendingVols.length})
                        </h3>
                        <button
                            className="text-sm text-emerald-600 font-medium hover:underline"
                            onClick={() => setActiveTab('volunteers')}
                        >
                            Xem tất cả
                        </button>
                    </div>
                    <div className="card-body p-0">
                        {pendingVols.map((vol) => (
                            <div key={vol.reg_id} className="flex items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="avatar">
                                        <div className="w-10 rounded-full"><img src={vol.ava_url} alt={vol.name} /></div>
                                    </div>
                                    <div>
                                        <div className="font-bold text-gray-800 text-sm">{vol.name}</div>
                                        <div className="text-xs text-gray-500">{vol.createdAt}</div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => setActiveTab("volunteers")} className="btn btn-sm btn-circle btn-ghost text-emerald-600 bg-emerald-50 hover:bg-emerald-100"><CheckCircle size={18} /></button>
                                    <button onClick={() => setActiveTab("volunteers")} className="btn btn-sm btn-circle btn-ghost text-red-500 bg-red-50 hover:bg-red-100"><XCircle size={18} /></button>
                                </div>
                            </div>
                        ))}
                        {pendingVols.length === 0 && (
                            <div className="p-8 text-center text-gray-400 text-sm">Hiện không có đơn đăng ký nào cần duyệt.</div>
                        )}
                    </div>
                </div>

                {/* Right: Active Event Status */}
                <div className="card bg-linear-to-br from-emerald-600 to-teal-700 text-white shadow-lg rounded-xl">
                    <div className="card-body p-6">
                        <h3 className="font-bold text-lg mb-1">Sự kiện sắp diễn ra</h3>
                        <p className="text-emerald-100 text-sm mb-4">Chiến dịch Mùa Hè Xanh 2025</p>

                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-xs font-medium mb-1 opacity-90">
                                    <span>Tuyển tình nguyện viên</span>
                                    <span>45/150</span>
                                </div>
                                <progress className="progress progress-accent w-full bg-emerald-800" value="45" max="150"></progress>
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button className="btn btn-sm bg-white text-emerald-700 border-none hover:bg-gray-100 flex-1">Quản lý chi tiết</button>
                            <button className="btn btn-sm btn-outline text-white border-white hover:bg-white/20 hover:border-white">Check-in QR</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Overview
