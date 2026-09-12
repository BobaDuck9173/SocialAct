import React from 'react'

const StatusBadge = ({ status }) => {
    if (['Pending', 'Approved', 'Running', 'Denied', 'Cancelled', 'Completed'].includes(status)) {
        let colorClass = 'text-gray-500';
        let text = 'Chờ xử lý';
        if (status === 'Running') { colorClass = 'text-purple-700 border-purple-200'; text = 'Đang diễn ra'; };
        if (status === 'Approved') { colorClass = 'text-blue-700 border-blue-200'; text = 'Đã phê duyệt'; }
        if (status === 'Pending') { colorClass = 'text-gray-600 border-gray-200'; text = 'Đang chờ'; }
        if (status === 'Denied') { colorClass = 'text-red-700 border-red-200'; text = 'Đã từ chối'; }
        if (status === 'Cancelled') { colorClass = 'text-red-700 border-red-200'; text = 'Đã huỷ'; }
        if (status === 'Completed') { colorClass = 'text-emerald-700 border-emerald-200'; text = 'Đã hoàn thành'; }


        return <span className={`font-bold ${colorClass}`}>{text}</span>;
    }
    const styles = {
        Active: 'text-emerald-600',
        Running: 'text-emerald-600',
        Completed: 'text-emerald-600',
        Pending: 'text-amber-600',
        Banned: 'text-red-600',
        Resolved: 'text-emerald-600',
        Investigating: 'text-amber-600',
        Open: 'text-red-600',
        'In Progress': 'text-amber-600',
        'In Review': 'text-blue-600',
        Closed: 'text-slate-600',
        'High': 'text-red-600',
        'Medium': 'text-amber-600',
        'Low': 'text-blue-600',
        'Safe': 'text-emerald-600',
        'Risk': 'text-red-600',
        'Not Submitted': 'text-slate-400',
        'Rejected': 'text-red-600',
        'Restricted': 'text-amber-600'
    };
    const colorClass = styles[status] || 'text-gray-500';
    return <span className={`font-bold ${colorClass} whitespace-nowrap`}>{status}</span>;
};

export default StatusBadge;


