import React from 'react'

const PriorityBadge = ({ level }) => {
    const icons = {
        high: <span className="w-2 h-2 rounded-full bg-red-500 mr-1.5 animate-pulse"></span>,
        medium: <span className="w-2 h-2 rounded-full bg-yellow-500 mr-1.5"></span>,
        low: <span className="w-2 h-2 rounded-full bg-slate-400 mr-1.5"></span>
    };

    const labels = { high: "Cao", medium: "Trung bình", low: "Thấp" };

    return (
        <div className="flex items-center text-xs text-slate-600">
            {icons[level]}
            {labels[level]}
        </div>
    );
};

export default PriorityBadge
