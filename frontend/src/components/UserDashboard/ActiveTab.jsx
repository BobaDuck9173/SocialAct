/* eslint-disable no-unused-vars */
import React, { useState, useMemo } from 'react';
import {
    Calendar, Users, Image as ImageIcon,
    LayoutGrid, BarChart2, MessageSquare, LogOut, Settings,
    Heart,
} from 'lucide-react';

const ActiveTab = ({ activeTab, setActiveTab, pendingVols }) => {
    const SidebarItem = ({ icon: Icon, label, active, onClick, badge }) => (
        <button
            onClick={onClick}
            className={`w-full flex items-center justify-between p-3 rounded-lg mb-1 transition-colors ${active ? 'bg-emerald-600 text-white shadow-md' : 'text-emerald-100 hover:bg-emerald-800'}`}
        >
            <div className="flex items-center gap-3">
                <Icon size={20} />
                <span className="font-medium text-sm">{label}</span>
            </div>
            {badge > 0 && (
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${active ? 'bg-white text-emerald-600' : 'bg-emerald-600 text-white'}`}>
                    {badge}
                </span>
            )}
        </button>
    );

    return (
        <aside className="w-64 bg-emerald-900 text-white flex flex-col shadow-2xl z-20">
            <div
                onClick={() => { window.location.href = "/" }}
                className="p-6 flex items-center gap-3 border-b border-emerald-800 cursor-pointer">
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-white font-bold">
                    <Heart size={24} fill="white" />
                </div>
                <div>
                    <h1 className="font-bold text-lg leading-none">Social Act</h1>
                    <span className="text-xs text-emerald-400 font-medium">Organizer Portal</span>
                </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto">
                <div className="text-xs font-bold text-emerald-400 uppercase mb-4 px-2">Quản lý chung</div>
                <SidebarItem icon={LayoutGrid} label="Tổng quan" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
                <SidebarItem icon={Calendar} label="Sự kiện của tôi" active={activeTab === 'events' || activeTab === 'event_manager'} onClick={() => setActiveTab('events')} />
                <SidebarItem icon={Users} label="Duyệt thành viên" badge={pendingVols.length} active={activeTab === 'volunteers'} onClick={() => setActiveTab('volunteers')} />
                <SidebarItem icon={BarChart2} label="Báo cáo thống kê" active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} />

                <div className="mt-8 text-xs font-bold text-emerald-400 uppercase mb-4 px-2">Hệ thống</div>
                <SidebarItem icon={MessageSquare} label="Tin nhắn" badge={3} active={activeTab === 'messages'} onClick={() => setActiveTab('messages')} />
                <SidebarItem icon={Settings} label="Cài đặt tổ chức" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
            </div>

            <div className="p-4 border-t border-emerald-800">
                <button className="flex items-center gap-3 w-full p-2 hover:bg-emerald-800 rounded-lg transition-colors text-emerald-200">
                    <LogOut size={20} />
                    <span className="text-sm font-medium">Đăng xuất</span>
                </button>
            </div>
        </aside>
    )
}

export default ActiveTab
