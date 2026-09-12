import React, { useState, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import CreateTicket from '../components/Support/CreateTicket';
import TicketDetailView from '../components/Support/TicketDetailView';
import SidebarLeft from '../components/Support/SidebarLeft';
import Navbar from '../components/Support/Navbar';
import TicketList from '../components/Support/TicketList';
import Banner from '../components/Support/Banner';
import axios from 'axios';
import { useLocation } from 'react-router';


// --- CONSTANTS ---
const MAX_DESC_LENGTH = 3000;

const SupportPage = () => {
    const [activeTab, setActiveTab] = useState('create');
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [isScrolled, setIsScrolled] = useState(false);

    const [tickets, setTickets] = useState([]);
    const [isLoadingList, setIsLoadingList] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        category: 'tech',
        priority: 'medium',
        desc: ''
    });
    const location = useLocation();
    const CURRENT_USER = location?.state.currentUser;

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Khi chuyển tab, gọi API tương ứng
    useEffect(() => {
        if (activeTab === 'active') {
            fetchTickets('uActive');
        } else if (activeTab === 'history') {
            fetchTickets('uHistory');
        }
    }, [activeTab]);

    const fetchTickets = async (filterType) => {
        setIsLoadingList(true);
        setTickets([]); // Clear danh sách cũ để tránh hiện nhầm khi đang load
        try {
            // Gửi param filter lên server ('active' hoặc 'history')
            const res = await axios.get('http://localhost:5001/support/processing', {
                params: { filter: filterType },
                headers: { 'Authorization': `Bearer ${localStorage.getItem('jwt')}` }
            });
            setTickets(res.data);
        } catch (error) {
            console.error("Lỗi tải danh sách:", error);
        } finally {
            setIsLoadingList(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Validate
        if (!formData.title || !formData.desc) {
            toast.error("Vui lòng điền tiêu đề và mô tả chi tiết");
            return;
        }

        const loadId = toast.loading("Đang gửi yêu cầu lên hệ thống...");

        try {
            // 2. Gọi API xuống Backend
            const payload = {
                title: formData.title,
                category: formData.category,
                priority: formData.priority,
                description: formData.desc,
                attachments: [] // Nâng cấp sau với upload file
            };

            const token = localStorage.getItem('jwt');
            const response = await axios.post('http://localhost:5001/support/ticket', payload, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            // 3. Xử lý thành công
            if (response.status === 201) {
                toast.dismiss(loadId);
                toast.success(`Tạo ticket #${response.data.ticket.code} thành công!`);

                // Reset form
                setFormData({ title: '', category: 'tech', priority: 'medium', desc: '' });

                // Chuyển sang tab danh sách (Active) để xem kết quả
                setActiveTab('active');
            }

        } catch (error) {
            // 4. Xử lý lỗi
            toast.dismiss(loadId);
            console.error("Lỗi tạo ticket:", error);
            toast.error("Có lỗi xảy ra. Vui lòng thử lại sau.");
        }
    };

    const handleBackToList = () => {
        setSelectedTicket(null);
        // Refresh lại danh sách hiện tại (để cập nhật tin nhắn mới hoặc trạng thái)
        if (activeTab === 'active') fetchTickets('uActive');
        if (activeTab === 'history') fetchTickets('uHistory');
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-20">
            <Toaster />

            {/*Navbar*/}
            <Navbar isScrolled={isScrolled} />

            {/* HEADER BANNER */}
            <Banner />

            {/* MAIN CONTAINER */}
            <div className="max-w-5xl mx-auto px-4 -mt-16 relative z-20">
                <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden min-h-[700px] flex flex-col md:flex-row">

                    {/* SIDEBAR NAVIGATION */}
                    <SidebarLeft setActiveTab={setActiveTab} setSelectedTicket={setSelectedTicket} activeTab={activeTab} selectedTicket={selectedTicket} />

                    {/* CONTENT AREA */}
                    <div className="flex-1 p-6 md:p-10 h-[800px] flex flex-col">

                        {selectedTicket ? (
                            <TicketDetailView ticket={selectedTicket} handleBackToList={handleBackToList} CURRENT_USER={CURRENT_USER} />
                        ) : (
                            <div className="h-full overflow-y-auto pr-2">
                                {/* TAB 1: CREATE FORM (Giữ nguyên) */}
                                {activeTab === 'create' && (
                                    <CreateTicket handleSubmit={handleSubmit} formData={formData} setFormData={setFormData} MAX_DESC_LENGTH={MAX_DESC_LENGTH} />
                                )}

                                {(activeTab === 'active' || activeTab === 'history') && (
                                    <TicketList isLoadingList={isLoadingList} activeTab={activeTab} tickets={tickets} setSelectedTicket={setSelectedTicket} />
                                )}
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default SupportPage;