import React from 'react'
import {
    Calendar, Clock, MapPin, ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router';

const EventCard = ({ event, CURRENT_USER }) => {
    const navigate = useNavigate();
    
    const reverseFormatDate = (dateStr) => {
        if (!dateStr || dateStr.length !== 8) return dateStr;
        const year = dateStr.substring(0, 4);
        const month = dateStr.substring(4, 6);
        const day = dateStr.substring(6, 8);
        return `${day}/${month}/${year}`;
    };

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
                    src={event.banner}
                    alt={event.title}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold text-emerald-700 shadow-sm">
                    Sắp diễn ra
                </div>
            </div>

            {/* Content */}
            <div className="p-4 flex flex-col flex-1">
                {/* Date & Time */}
                <div className="flex items-center gap-3 text-slate-500 text-xs font-medium mb-2">
                    <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md">
                        <Calendar className="w-3.5 h-3.5" />
                        {reverseFormatDate(event.date)}
                    </div>
                    <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-md">
                        <Clock className="w-3.5 h-3.5" />
                        {reverseFormatTime(event.time)}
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

                {/* Footer */}
                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider">Tổ chức bởi</span>
                        <span className="font-semibold text-sm text-emerald-600 truncate">
                            {event.host_name}
                        </span>
                    </div>
                    <button 
                    onClick={() => navigate('/event/detail', { state: { currentUser: CURRENT_USER, eventId:  event.eventId} })}
                    className="text-emerald-600 hover:bg-emerald-50 p-2 rounded-full transition-colors cursor-pointer">
                        <ArrowRight className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EventCard
