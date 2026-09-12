import React from 'react';
import {
    Image as ImageIcon,
    Bell,
} from 'lucide-react';

const TopHeader = ({activeTab, ORGANIZER_INFO}) => {
    return (
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm">
            <h2 className="text-xl font-bold text-gray-800">
                {activeTab === 'dashboard' && 'Bảng điều khiển'}
                {activeTab === 'events' && 'Quản lý Sự kiện'}
                {activeTab === 'volunteers' && 'Duyệt đơn đăng ký'}
                {activeTab === 'reports' && 'Báo cáo thống kê'}
            </h2>

            <div className="flex items-center gap-6">
                <button className="btn btn-ghost btn-circle btn-sm text-gray-500">
                    <div className="indicator">
                        <Bell size={20} />
                        <span className="badge badge-xs badge-error indicator-item"></span>
                    </div>
                </button>
                <div 
                className="flex items-center gap-3 pl-6 border-l border-gray-200">
                    <div className="text-right hidden md:block">
                        <div className="font-bold text-sm text-gray-800">{ORGANIZER_INFO.name}</div>
                        <div className="text-xs text-emerald-600 font-medium">{ORGANIZER_INFO.role}</div>
                    </div>
                    <div className="avatar">
                        <div className="w-10 rounded-full ring ring-emerald-500 ring-offset-base-100 ring-offset-2">
                            <img src={ORGANIZER_INFO.avatar} alt="Avatar" />
                        </div>
                    </div>
                </div>
            </div>
        </header>
    )
}

export default TopHeader
