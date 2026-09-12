import React from 'react'
import {
    MapPin,
    Image as ImageIcon,
    Clock
} from 'lucide-react';
import { useNavigate } from 'react-router';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

const EventCard = ({ data }) => {
    const navigate = useNavigate();
    const percentage = Math.round((data.participants / data.capacity) * 100);

    const reverseFormatTime = (time) => {
        const hours = time.substring(0, 2);
        const minutes = time.substring(2, 4);
        return `${hours}:${minutes}`;
    };

    const reverseFormatDate = (date) => {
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

    const getDay = (date) => {
        const day = date.substring(6, 8);

        return day;
    }

    const getMonth = (date) => {
        const month = date.substring(4, 6);
        return `Tháng ${month}`;
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-emerald-100 mb-6 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
            <div className="h-48 relative">
                <img src={data.banner} alt="Event cover" className="w-full h-full object-cover" />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-emerald-700 shadow-sm">
                    SỰ KIỆN CỘNG ĐỒNG
                </div>
            </div>
            <div className="p-5">
                <div className="flex items-start justify-between mb-2">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 leading-tight mb-1">{data.title}</h3>
                        <p className="text-sm text-slate-500 font-medium">Tổ chức bởi <span className="text-emerald-600">{data.host_name}</span></p>
                    </div>
                    <div className="bg-emerald-50 p-2 rounded-lg text-center min-w-[60px]">
                        <span className="block text-5xs text-emerald-600 font-bold uppercase">{getMonth(data.date)}</span>
                        <span className="block text-2xl font-bold text-emerald-700">{getDay(data.date)}</span>
                    </div>
                </div>
                <div className="flex flex-col gap-2 text-sm text-slate-600 mb-4">
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" /> {reverseFormatDate(data.date)} <span>·</span> {reverseFormatTime(data.time)}
                    </div>
                    <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-slate-400" /> {data.location}
                    </div>
                </div>
                {data.participants > 0 && (
                    <div className="mb-4">
                    <div className="flex justify-between text-sm font-semibold text-slate-500 mb-2">
                        <span>Đã tham gia: <span className="text-emerald-600">{data.participants}</span>/{data.capacity}</span>
                        <span>{percentage}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-3">
                        <div className="bg-emerald-500 h-2 rounded-full transition-all duration-500" style={{ width: `${percentage}%` }}></div>
                    </div>
                </div>
                )}
                <div className="flex gap-3">
                    <button className="btn btn-primary flex-1 bg-emerald-600 hover:bg-emerald-700 border-none text-white">Tham gia ngay</button>
                    <button
                        onClick={() => navigate('/event')}
                        className="btn btn-outline border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-600">Chi tiết</button>
                </div>
            </div>
        </div>
    );
}

export default EventCard
