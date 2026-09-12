import React from 'react'
import {
    XCircle,
    Ban
} from 'lucide-react';

const StatusBadge = ({ status }) => {
    const styles = {
        open: "bg-blue-100 text-blue-700 border-blue-200",
        processing: "bg-orange-100 text-orange-700 border-orange-200",
        resolved: "bg-emerald-100 text-emerald-700 border-emerald-200",
        cancelled: "bg-slate-100 text-slate-600 border-slate-200", // Màu xám cho hủy
        rejected: "bg-red-100 text-red-700 border-red-200" // Màu đỏ cho từ chối
    };

    const labels = {
        open: "Mới tạo",
        processing: "Đang xử lý",
        resolved: "Đã giải quyết",
        cancelled: "Đã hủy",
        rejected: "Từ chối"
    };

    const icons = {
        cancelled: <XCircle className="w-3 h-3 mr-1 inline-block" />,
        rejected: <Ban className="w-3 h-3 mr-1 inline-block" />
    }

    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border flex items-center ${styles[status] || styles.cancelled}`}>
            {icons[status]} {labels[status] || "Đã đóng"}
        </span>
    );
};

export default StatusBadge
