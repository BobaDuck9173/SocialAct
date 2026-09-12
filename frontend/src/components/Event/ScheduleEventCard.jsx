import React from 'react'
import { useNavigate } from 'react-router';
import {
    Calendar, Clock, MapPin, ArrowRight, Filter, ChevronDown, Trash2, AlertCircle
} from 'lucide-react';

const ScheduleEventCard = ({ event, onCancel, CURRENT_USER }) => {
    const navigate = useNavigate();

    const reverseFormatDate = (dateStr) => {
        if (!dateStr || dateStr.length !== 8) return dateStr;
        const year = dateStr.substring(0, 4);
        const month = dateStr.substring(4, 6);
        const day = dateStr.substring(6, 8);
        return `${day}/${month}/${year}`;
    };

    // Helper format time từ chuỗi HHMM
    const reverseFormatTime = (timeStr) => {
        if (!timeStr || timeStr.length !== 4) return timeStr;
        const hours = timeStr.substring(0, 2);
        const minutes = timeStr.substring(2, 4);
        return `${hours}:${minutes}`;
    };

    return (
        <div className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full overflow-hidden">
            {/* Banner */}
            <div className="h-48 overflow-hidden relative">
                <img
                    src={event.img_url}
                    alt={event.title}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-700 shadow-sm flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    Sắp diễn ra
                </div>
            </div>

            {/* Content */}
            <div className="p-4 flex flex-col flex-1">
                {/* Date & Time */}
                <div className="flex items-center gap-3 text-slate-500 text-xs font-medium mb-2">
                    <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md">
                        <Calendar className="w-3.5 h-3.5" />
                        {reverseFormatDate(event.dateStart)}
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1.5 rounded-md">
                        <Clock className="w-3.5 h-3.5" />
                        {reverseFormatTime(event.timeStart)}
                    </div>
                </div>

                {/* Title */}
                <h3 className="font-bold text-slate-800 text-lg leading-snug mb-2 line-clamp-2 group-hover:text-emerald-700 transition-colors">
                    {event.title}
                </h3>

                {/* Location */}
                <div className="flex items-center gap-1.5 text-slate-500 text-sm mb-3">
                    <MapPin className="w-4 h-4 shrink-0 text-slate-400" />
                    <span className="truncate">{event.location}</span>
                </div>

                {/* Footer Info (Host) */}
                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between mb-2">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider">Tổ chức bởi</span>
                        <span className="font-semibold text-sm text-emerald-600 truncate">
                            {event.host_name}
                        </span>
                    </div>
                    <button
                        onClick={() => navigate('/event/detail', { state: { currentUser: CURRENT_USER, eventId: event.ev_id } })}
                        className="text-emerald-600 hover:bg-emerald-50 p-2 rounded-full transition-colors cursor-pointer">
                        <ArrowRight className="w-5 h-5" />
                    </button>
                </div>

                {/* ACTION BUTTON: Hủy tham gia (New Requirement) */}
                <button
                    onClick={() => onCancel(event.ev_id)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-red-500 bg-red-50 hover:bg-red-100 hover:text-red-600 border border-transparent hover:border-red-200 transition-all duration-200 active:scale-95  cursor-pointer"
                >
                    <Trash2 className="w-4 h-4" />
                    Hủy tham gia
                </button>
            </div>
        </div>
    );
}

export default ScheduleEventCard
