/* eslint-disable no-unused-vars */
import React, { useState, useMemo } from 'react';
import {
    Calendar, MapPin, Users, Search, Plus, Filter,
    MoreVertical, Edit3, Trash2, Eye, CheckCircle,
    Clock, XCircle, ChevronLeft, ChevronRight,
    MoreHorizontal, Download, UploadCloud, Image as ImageIcon,
    LayoutGrid, List, ClipboardCheck, BarChart2,
    MessageSquare, Bell, LogOut, Settings, UserCheck, UserX,
    Heart, TrendingUp, Leaf, FileText, ChevronDown,
    AlertTriangle, ThumbsDown
} from 'lucide-react';
import { useLocation } from 'react-router';
import Overview from '../components/UserDashboard/Overview';
import TopHeader from '../components/UserDashboard/TopHeader';
import ActiveTab from '../components/UserDashboard/ActiveTab';
import Events from '../components/UserDashboard/Events';
import Volunteers from '../components/UserDashboard/Volunteers';
import Reports from '../components/UserDashboard/Reports';
import VolunteerManager from '../components/UserDashboard/VolunteerManager';

/**
 * MOCK DATA: Dữ liệu dành cho Nhà Tổ Chức (Organizer)
 */


const PENDING_VOLUNTEERS = [
    { id: 1, name: "Nguyễn Thùy Chi", event: "Chiến dịch Mùa Hè Xanh 2025", role: "Hậu cần", appliedAt: "2 giờ trước", avatar: "https://i.pravatar.cc/150?u=1" },
    { id: 2, name: "Trần Minh Đức", event: "Chiến dịch Mùa Hè Xanh 2025", role: "Truyền thông", appliedAt: "5 giờ trước", avatar: "https://i.pravatar.cc/150?u=2" },
    { id: 3, name: "Lê Văn An", event: "Phát suất ăn đêm", role: "Vận chuyển", appliedAt: "1 ngày trước", avatar: "https://i.pravatar.cc/150?u=3" },
];

// --- MAIN LAYOUT ---

export default function UserDashboard() {
    const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, events, volunteers, reports
    const [pendingVols, setPendingVols] = useState(PENDING_VOLUNTEERS);
    const location = useLocation();

    const [selectedEventForManager, setSelectedEventForManager] = useState(null);

    const CURRENT_USER = location.state?.currentUser;
    const isOrg = location.state?.isOrg;
    const org_id = location.state?.org_id;

    const ORGANIZER_INFO = {
        id: CURRENT_USER.userId,
        name: CURRENT_USER.uname,
        role: "Đối tác chính thức",
        avatar: CURRENT_USER.ava_url,
        stats: {
            totalEvents: 24,
            totalVolunteers: 1560,
            impactHours: 5600
        }
    };

    const handleOpenEventManager = (eventData) => {
        setSelectedEventForManager(eventData);
        setActiveTab('event_manager'); // Chuyển tab sang chế độ quản lý
    };

    // HÀM MỚI: Quay lại danh sách sự kiện
    const handleBackToEvents = () => {
        setSelectedEventForManager(null);
        setActiveTab('events');
    };

    return (
        <div className="flex h-screen bg-gray-50 font-sans" data-theme="emerald">

            {/* SIDEBAR */}
            <ActiveTab activeTab={activeTab} setActiveTab={setActiveTab} pendingVols={pendingVols} />

            {/* MAIN CONTENT */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden">

                {/* Top Header */}
                <TopHeader activeTab={activeTab} ORGANIZER_INFO={ORGANIZER_INFO} />

                {/* Dynamic Content Area */}
                <div className="flex-1 overflow-y-auto p-8">

                    {/* DASHBOARD VIEW */}
                    {activeTab === 'dashboard' && (
                        <Overview ORGANIZER_INFO={ORGANIZER_INFO} setActiveTab={setActiveTab} pendingVols={pendingVols} setPendingVols={setPendingVols} org_id={ORGANIZER_INFO.id} />
                    )}

                    {/* EVENTS MANAGEMENT VIEW */}
                    {activeTab === 'events' && (
                        <Events CURRENT_USER={CURRENT_USER} orgId={ORGANIZER_INFO.id} onManageEvent={handleOpenEventManager} />
                    )}

                    {activeTab === 'event_manager' && selectedEventForManager && (
                        <VolunteerManager
                            eventData={selectedEventForManager}
                            onBack={handleBackToEvents}
                        />
                    )}

                    {/* VOLUNTEER APPROVAL VIEW */}
                    {activeTab === 'volunteers' && (
                        <Volunteers pendingVols={pendingVols} setPendingVols={setPendingVols} org_id={ORGANIZER_INFO.id} CURRENT_USER={CURRENT_USER} />
                    )}

                    {/* REPORTS VIEW (NEW) */}
                    {activeTab === 'reports' && (
                        <Reports />
                    )}

                </div>

            </main>

        </div>
    );
}