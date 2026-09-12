/* eslint-disable react-hooks/rules-of-hooks */
import React, { useState, useEffect } from 'react';
import {
  Building2, LayoutDashboard, Users, LifeBuoy, CalendarHeart, Activity, ShieldAlert, Search, Bell,
  Menu, MoreVertical, CheckCircle, XCircle, Eye, LogOut, TrendingUp, DollarSign, Heart, ChevronDown, ChevronRight, MessageCircle, Clock,
  Filter, ClipboardList, Calendar, CheckSquare, BarChart3, PlayCircle, PieChart, Lock, ShieldCheck, UserCog,
  FileText, AlertTriangle, Smartphone, Ban, FileWarning, ShieldX, ScrollText, Footprints, LineChart, ArrowLeft, ExternalLink, Shield, Key, 
  List, UserPlus, Info, CheckCircle2, File, Image as ImageIcon, Download, AlertCircle, Send, AlignLeft
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import StatCard from '../components/Dashboard/StatCard.jsx';
import StatusBadge from '../components/Dashboard/StatusBadge.jsx';
import Overview from '../components/Dashboard/Overview.jsx';
import UserOverview from '../components/Dashboard/UserOverview.jsx';
import UserInfo from '../components/Dashboard/UserInfo.jsx';
import SupportOverview from '../components/Dashboard/SupportOverview.jsx'
import SupportList from '../components/Dashboard/SupportList.jsx';
import SupportActive from '../components/Dashboard/SupportActive.jsx';
import SupportDetail from '../components/Dashboard/SupportDetail.jsx';
import { useChat } from './ChatContext.jsx';
import axios from 'axios';
import { useNavigate } from 'react-router';
import UserKyc from '../components/Dashboard/UserKyc.jsx';
import UserSecurity from '../components/Dashboard/UserSecurity.jsx';
import UserOrg from '../components/Dashboard/UserOrg.jsx';
import EventList from '../components/Dashboard/EventList.jsx';

// --- MOCK DATA ---

const MOCK_STATS = [
  { title: 'Tổng người dùng', value: '12,345', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', trend: '+12%' },
  { title: 'Quỹ đã gây được', value: '4.5 Tỷ VNĐ', icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: '+8.5%' },
  { title: 'Chiến dịch Active', value: '86', icon: CalendarHeart, color: 'text-rose-600', bg: 'bg-rose-50', trend: '+3' },
  { title: 'Lượt quyên góp', value: '5,201', icon: Heart, color: 'text-purple-600', bg: 'bg-purple-50', trend: '+150' },
];

const MOCK_VIOLATION_STATS = [
  { title: 'Báo cáo mới', value: '15', icon: Bell, color: 'text-red-600', bg: 'bg-red-50', trend: '+5 hôm nay' },
  { title: 'Đã xử lý', value: '1,204', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: '98% tỷ lệ' },
  { title: 'Tài khoản Spam', value: '89', icon: Ban, color: 'text-gray-600', bg: 'bg-gray-50', trend: 'Đã khóa' },
  { title: 'Rủi ro cao', value: '3', icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-50', trend: 'Cần chú ý' },
];

const MOCK_BLACKLIST = [
  { id: 1, name: 'Lê Văn C', email: 'cle@badactor.com', reason: 'Lừa đảo tiền từ thiện', bannedAt: '2024-05-20', bannedBy: 'Admin 1' },
  { id: 2, name: 'Spam Bot 01', email: 'bot01@spam.com', reason: 'Spam link độc hại', bannedAt: '2024-05-18', bannedBy: 'System AI' },
  { id: 3, name: 'Nguyễn Thị E', email: 'nguyene@fake.org', reason: 'Giả mạo tổ chức', bannedAt: '2024-04-10', bannedBy: 'Admin 2' },
];

const MOCK_UNVERIFIED_USERS = [
  { id: 101, name: 'Phạm Văn F', email: 'fpham@new.com', joined: '2024-05-22', status: 'Pending', docType: 'CCCD' },
  { id: 102, name: 'Ngô Thị G', email: 'gngo@test.com', joined: '2024-05-21', status: 'Not Submitted', docType: '-' },
  { id: 103, name: 'Hoàng H', email: 'hhoang@demo.vn', joined: '2024-05-20', status: 'Rejected', docType: 'Passport' },
  { id: 104, name: 'Tổ chức ABC', email: 'contact@abc.org', joined: '2024-05-19', status: 'Pending', docType: 'Giấy phép ĐKKD' },
];

const MOCK_NEW_USERS_WEEK = [
  { id: 201, name: 'User Mới 1', email: 'new1@gmail.com', joined: 'Vừa xong', source: 'Google' },
  { id: 202, name: 'User Mới 2', email: 'new2@yahoo.com', joined: '1 giờ trước', source: 'Email' },
  { id: 203, name: 'User Mới 3', email: 'new3@outlook.com', joined: '3 giờ trước', source: 'Facebook' },
  { id: 204, name: 'User Mới 4', email: 'new4@gmail.com', joined: 'Hôm qua', source: 'Google' },
  { id: 205, name: 'User Mới 5', email: 'new5@gmail.com', joined: 'Hôm qua', source: 'Email' },
];

// const MOCK_RESTRICTED_WEEK = [
//   { id: 301, name: 'Spam Account X', email: 'spamx@rac.com', restrictedAt: 'Hôm nay', reason: 'Spam hàng loạt', by: 'AI System' },
//   { id: 302, name: 'Lừa Đảo Y', email: 'scamy@fake.net', restrictedAt: 'Hôm qua', reason: 'Báo cáo lừa đảo', by: 'Admin 1' },
//   { id: 303, name: 'Bot Z', email: 'botz@crawl.io', restrictedAt: '2 ngày trước', reason: 'Truy cập bất thường', by: 'System Security' },
// ];

const MOCK_EVENTS = [
  { id: 101, title: 'Mùa Hè Xanh 2024', organizer: 'Đoàn Thanh Niên', target: '500tr', current: '320tr', status: 'Running', date: '2024-06-01', category: 'Giáo dục' },
  { id: 102, title: 'Xây cầu cho em - Bản Mèo', organizer: 'Quỹ Hy Vọng', target: '1.2 Tỷ', current: '1.2 Tỷ', status: 'Completed', date: '2023-12-20', category: 'Cơ sở hạ tầng' },
  { id: 103, title: 'Cứu trợ bão lũ Miền Trung', organizer: 'Cá nhân: Trần B', target: '200tr', current: '0', status: 'Pending', date: '2024-10-15', category: 'Cứu trợ' },
  { id: 104, title: 'Bữa cơm 0 đồng', organizer: 'Nhóm Thiện Nguyện Tâm', target: 'Không giới hạn', current: '50tr/tháng', status: 'Running', date: '2024-01-01', category: 'Đời sống' },
  { id: 105, title: 'Tủ sách vùng cao', organizer: 'CLB Sách', target: '50tr', current: '0', status: 'Pending', date: '2024-11-20', category: 'Giáo dục' },
  { id: 106, title: 'Chạy bộ gây quỹ', organizer: 'Run4Life', target: '100tr', current: '80tr', status: 'Running', date: '2024-08-05', category: 'Sức khỏe' },
];

const MOCK_USER_STATS = [
  { id: 'total', title: 'Tổng tài khoản', value: '12,345', icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: '+120 hôm nay' },
  { id: 'kyc', title: 'Đã xác minh KYC', value: '8,920', icon: ShieldCheck, color: 'text-blue-600', bg: 'bg-blue-50', trend: '72% tổng số', action: 'Xử lý hồ sơ' },
  { id: 'new', title: 'Tài khoản mới', value: '450', icon: UserCog, color: 'text-purple-600', bg: 'bg-purple-50', trend: 'Tuần này', action: 'Xem danh sách' },
  { id: 'restricted', title: 'Bị hạn chế', value: '23', icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', trend: '-5 so với tuần trước', action: 'Xem chi tiết' },
];

const MOCK_EVENT_STATS = [
  { title: 'Tổng sự kiện', value: '156', icon: Calendar, color: 'text-indigo-600', bg: 'bg-indigo-50', trend: '+12 tháng này' },
  { title: 'Chờ duyệt', value: '8', icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50', trend: 'Cần xử lý ngay' },
  { title: 'Đang chạy', value: '45', icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: 'Hoạt động cao' },
  { title: 'Tỉ lệ thành công', value: '92%', icon: TrendingUp, color: 'text-teal-600', bg: 'bg-teal-50', trend: '+2%' },
];

const MOCK_USERS = [
  { id: 1, name: 'Nguyễn Văn A', email: 'vana@example.com', role: 'User', status: 'Active', joined: '2023-10-01', avatar: 'https://i.pravatar.cc/150?u=1' },
  { id: 2, name: 'Trần Thị B', email: 'btran@charity.org', role: 'Organizer', status: 'Active', joined: '2023-11-15', avatar: 'https://i.pravatar.cc/150?u=2' },
  { id: 3, name: 'Lê Văn C', email: 'cle@badactor.com', role: 'User', status: 'Banned', joined: '2024-01-20', avatar: 'https://i.pravatar.cc/150?u=3' },
  { id: 4, name: 'Quỹ Hy Vọng', email: 'contact@hyvong.org', role: 'Organization', status: 'Pending', joined: '2024-02-10', avatar: 'https://i.pravatar.cc/150?u=4' },
  { id: 5, name: 'Phạm Minh D', email: 'dpham@example.com', role: 'Volunteer', status: 'Active', joined: '2023-09-05', avatar: 'https://i.pravatar.cc/150?u=5' },
];

const MOCK_USER_PERMISSIONS = [
  { id: 1, name: 'Nguyễn Văn A', role: 'User', permissions: ['Read', 'Write'], twoFactor: true, status: 'Active' },
  { id: 2, name: 'Trần Thị B', role: 'Organizer', permissions: ['Read', 'Write', 'Create Event'], twoFactor: true, status: 'Active' },
  { id: 3, name: 'Lê Văn C', role: 'User', permissions: ['Read'], twoFactor: false, status: 'Restricted' },
  { id: 4, name: 'Admin 1', role: 'Admin', permissions: ['Full Access'], twoFactor: true, status: 'Active' },
  { id: 5, name: 'Phạm Minh D', role: 'Volunteer', permissions: ['Read', 'Comment'], twoFactor: true, status: 'Restricted' },
];

const MOCK_USER_BEHAVIOR = [
  { id: 1, name: 'Nguyễn Văn A', action: 'Quyên góp', target: 'Mùa Hè Xanh', frequency: 'Cao', trustScore: 98, note: 'Tích cực' },
  { id: 2, name: 'Trần Thị B', action: 'Tạo chiến dịch', target: 'Xây cầu', frequency: 'Trung bình', trustScore: 85, note: 'Uy tín' },
  { id: 3, name: 'Lê Văn C', action: 'Spam bình luận', target: 'Nhiều bài viết', frequency: 'Rất cao', trustScore: 12, note: 'Cảnh báo' },
];

const MOCK_REPORTS = [
  { id: 1, reporter: 'Nguyễn Văn A', accused: 'Lê Văn C', reason: 'Lừa đảo tiền quyên góp', status: 'Pending', time: '2 giờ trước' },
  { id: 2, reporter: 'Hệ thống', accused: 'Trần Thị B', reason: 'Spam bình luận', status: 'Resolved', time: '1 ngày trước' },
  { id: 3, reporter: 'Phạm Minh D', accused: 'Chiến dịch X', reason: 'Hình ảnh không đúng sự thật', status: 'Investigating', time: '30 phút trước' },
  { id: 4, reporter: 'Trần Thị B', accused: 'User 999', reason: 'Ngôn từ thù địch', status: 'Pending', time: '5 phút trước' },
];

const MOCK_LOGS = [
  { id: 1, user: 'Admin 1', action: 'Duyệt chiến dịch #103', time: '10:30 AM', type: 'Admin Action' },
  { id: 2, user: 'Hệ thống', action: 'Tự động khóa User #3 (Vi phạm nhiều lần)', time: '09:15 AM', type: 'System Auto' },
  { id: 3, user: 'System', action: 'Sao lưu cơ sở dữ liệu định kỳ', time: '03:00 AM', type: 'Maintenance' },
  { id: 4, user: 'Admin 2', action: 'Cập nhật cấu hình bộ lọc từ khóa', time: 'Yesterday', type: 'Admin Action' },
];

const MOCK_ACTIVITY_STREAM = [
  { id: 1, user: 'Nguyễn Văn A', action: 'đã quyên góp 500k', target: 'Mùa Hè Xanh', time: '2 phút trước' },
  { id: 2, user: 'Trần Thị B', action: 'đã đăng bài viết mới', target: 'Chia sẻ hành trình', time: '5 phút trước' },
  { id: 3, user: 'Phạm Minh D', action: 'đã bình luận', target: 'vào bài viết của Lê Văn C', time: '12 phút trước' },
  { id: 4, user: 'User 456', action: 'đã tạo yêu cầu hỗ trợ', target: '#Ticket 123', time: '30 phút trước' },
];

// --- CẬP NHẬT DỮ LIỆU HỖ TRỢ VỚI ID DẠNG TIC-XXXX ---
const MOCK_SUPPORT = [
  { id: 'TIC-1764874216440', realId: '1', user: 'User 123', title: 'Không thể rút tiền về tài khoản', category: 'Billing', status: 'Open', priority: 'High', date: '5/12/2025', description: 'Tôi đã thực hiện lệnh rút tiền từ ví từ thiện về tài khoản ngân hàng Vietcombank lúc 9:00 sáng nay nhưng đến giờ vẫn chưa nhận được. Hệ thống báo lỗi "Timeout" nhưng tiền trong ví đã bị trừ. Xin hãy kiểm tra giúp tôi.', lastMsg: 'Tôi đã thực hiện lệnh rút tiền...', attachments: [] },
  { id: 'TIC-1764874216441', realId: '2', user: 'Org ABC', title: 'Hỏi về thủ tục xác minh tổ chức', category: 'Account', status: 'Open', priority: 'Medium', date: '5/12/2025', description: 'Chúng tôi là tổ chức phi lợi nhuận mới thành lập. Xin hỏi cần những giấy tờ gì để được cấp tick xanh xác minh trên nền tảng?', lastMsg: 'Cảm ơn, tôi sẽ gửi hồ sơ ngay.', attachments: [] },
  { id: 'TIC-1764874216442', realId: '3', user: 'User 456', title: 'Lỗi upload ảnh', status: 'Open', priority: 'Low', date: '4/12/2025', category: 'Technical', description: 'Không up được ảnh cover.', lastMsg: 'Đã xong.', attachments: [] },
  { id: 'TIC-1764874216443', realId: '4', user: 'User 789', title: 'Báo cáo lỗi thanh toán', status: 'Open', priority: 'High', date: '5/12/2025', category: 'Billing', description: 'Lỗi cổng thanh toán MOMO.', lastMsg: 'Vui lòng kiểm tra gấp', attachments: [] },
  { id: 'TIC-1764874216444', realId: '5', user: 'Volunteer X', title: 'Đăng ký tình nguyện viên', status: 'Open', priority: 'Low', date: '5/12/2025', category: 'Event', description: 'Đăng ký tham gia sự kiện Mùa Hè Xanh.', lastMsg: 'Bạn cần thêm giấy tờ gì không?', attachments: [] },
  { id: 'TIC-1764874216445', realId: '6', user: 'User 001', title: 'Tài khoản bị khóa nhầm', status: 'Open', priority: 'High', date: '1/12/2025', category: 'Account', description: 'Tài khoản tôi không vi phạm gì cả.', lastMsg: 'Vi phạm chính sách.', attachments: [] },
  { id: 'TIC-1764874216446', realId: '7', user: 'User 002', title: 'Thay đổi email đăng nhập', status: 'Open', priority: 'Medium', date: '2/12/2025', category: 'Account', description: 'Tôi muốn đổi email.', lastMsg: 'Xong.', attachments: [] }
];

const MOCK_SUPPORT_STATS = {
  total: 156,
  resolved: 142,
  priority: {
    high: 15,
    medium: 35,
    low: 50
  }
};

// --- MOCK DATA YÊU CẦU TỔ CHỨC ---
const MOCK_ORG_REQUESTS = [
  { id: 'ORG-001', name: 'Quỹ Hy Vọng', rep: 'Nguyễn Văn A', email: 'contact@hyvong.org', date: '20/05/2024', status: 'Pending', type: 'Quỹ từ thiện' },
  { id: 'ORG-002', name: 'Nhóm Thiện Nguyện Tâm', rep: 'Trần Thị B', email: 'tam@charity.vn', date: '19/05/2024', status: 'Pending', type: 'Nhóm cộng đồng' },
  { id: 'ORG-003', name: 'Công ty TNHH ABC', rep: 'Lê Văn C', email: 'csr@abc.com', date: '18/05/2024', status: 'In Review', type: 'Doanh nghiệp (CSR)' },
  { id: 'ORG-004', name: 'Hội Chữ Thập Đỏ X', rep: 'Phạm D', email: 'redcrossx@org.vn', date: '15/05/2024', status: 'Rejected', type: 'Tổ chức phi chính phủ' },
];

// --- MAIN APP COMPONENT ---

export default function AdminDashboard() {
  //Get the token from storage
  const token = localStorage.getItem('jwt');
  //If no token found, redirect to login immediately
  if (!token) {
    toast.error("Please login!!!", { id: 'auth-error' });
    window.location.href = "/authentication";
    return;
  }

  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [sidebarMode, setSidebarMode] = useState('main');
  const [expandedMenus, setExpandedMenus] = useState([]);

  const [usersFilter, setUsersFilter] = useState('all');
  const [securityFilter, setSecurityFilter] = useState('all');

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [modalAction, setModalAction] = useState(null);

  const [userId, setUserId] = useState('');
  const [chatToken, setToken] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [uname, setName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [phone, setPhone] = useState('');
  // eslint-disable-next-line no-unused-vars
  const [ava_url, setAvatar] = useState('https://api.dicebear.com/7.x/avataaars/svg?seed=Felix');
  const [bann_url, setBanner] = useState('');
  const [email, setEmail] = useState('');

  const { loginChat } = useChat();
  const navigate = useNavigate();


  const CURRENT_USER = {
    userId,
    uname,
    dob,
    gender,
    phone,
    ava_url,
    bann_url,
    email,
    chatToken,
    apiKey
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        //Make request
        const res = await axios.get('http://localhost:5001/profile/info', {
          params: {
            idParam: -1
          },
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        //Check status code explicitly
        if (res.status === 200) {
          setUserId(res.data.userId);
          setName(res.data.uname);
          setDob(res.data.dob);
          setGender(res.data.gender);
          setPhone(res.data.phone);
          // setAvatar(res.data.avatar);
          setBanner(res.data.banner);
          setEmail(res.data.email);
          setToken(res.data.chatToken);
          setApiKey(res.data.streamApiKey);

          const userDataForChat = {
            userId: res.data.userId,
            uname: res.data.uname,
            ava_url: res.data.avatar, // hoặc banner tùy bạn
            apiKey: res.data.streamApiKey,
            chatToken: res.data.chatToken
          };

          // Gọi hàm kết nối toàn cục
          await loginChat(userDataForChat);
        } else if (res.status === 404) {
          toast.error("Please login!!!", { id: 'login-required' });
          localStorage.removeItem('jwt');
          navigate("/authentication");
        }

      } catch (error) {
        //Error handling in catch block
        console.error("Error fetching profile:", error);

        //Handle expired or invalid tokens
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
          localStorage.removeItem('jwt');
          toast.error("Invalid credential!!!\nPlease login again");
          navigate('/authentication');
        }
      }
    };

    fetchProfile();

    if (activeTab === 'support-active' && !selectedTicket) {
      const active = MOCK_SUPPORT.filter(t => t.status === 'processing' || t.status === 'open');
      if (active.length > 0) setSelectedTicket(active[0]);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleAction = (action, item) => {
    const elem = document.activeElement;
    if (elem) elem.blur();

    toast.success(`${action}: ${item} thành công!`);
  };

  const navigateToMode = (mode, defaultTab) => {
    setSidebarMode(mode);
    if (defaultTab) setActiveTab(defaultTab);
    if (mode === 'users') {
      setUsersFilter('all');
      setSecurityFilter('all');
      setExpandedMenus([]);
    } else {
      setExpandedMenus([]);
    }
  };

  const backToMain = () => {
    setSidebarMode('main');
    setActiveTab('overview');
  };

  const toggleMenu = (menuId) => {
    if (expandedMenus.includes(menuId)) {
      setExpandedMenus(expandedMenus.filter(id => id !== menuId));
    } else {
      setExpandedMenus([...expandedMenus, menuId]);
    }
  };

  const handleViewTicket = (ticket) => {
    setSelectedTicket(ticket);
    setActiveTab('support-detail');
  };

  const handleBackToList = () => {
    setSelectedTicket(null);
    setActiveTab('support-list');
  };

  const confirmModalAction = () => {
    if (modalAction === 'approve') {
      toast.success(`Đã phê duyệt yêu cầu #${selectedTicket.id}`);
    } else if (modalAction === 'reject') {
      toast.error(`Đã từ chối yêu cầu #${selectedTicket.id}`);
    }
    setModalAction(null);
    handleBackToList();
  };

  const SIDEBAR_STRUCTURE = {
    main: [
      { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard, action: () => { setActiveTab('overview'); } },
      { id: 'users', label: 'Quản lý tài khoản', icon: Users, isModeTrigger: true, targetMode: 'users', defaultTab: 'users-overview' },
      { id: 'events', label: 'Quản lý sự kiện', icon: CalendarHeart, isModeTrigger: true, targetMode: 'events', defaultTab: 'events-overview' },
      { id: 'violations', label: 'Quản lý vi phạm', icon: ShieldAlert, isModeTrigger: true, targetMode: 'violations', defaultTab: 'violations-overview' },
      { id: 'behavior', label: 'Hành vi & Log', icon: Activity, isModeTrigger: true, targetMode: 'behavior', defaultTab: 'behavior-system' },
      { id: 'support', label: 'Hỗ trợ người dùng', icon: LifeBuoy, isModeTrigger: true, targetMode: 'support', defaultTab: 'support-overview' },
    ],
    users: {
      title: 'Quản lý tài khoản',
      items: [
        { id: 'users-overview', label: 'Tổng quát', icon: BarChart3 },
        { id: 'users-info', label: 'Danh sách tài khoản', icon: FileText },
        { id: 'users-kyc', label: 'Chờ xác thực', icon: ShieldAlert },
        { id: 'users-org-requests', label: 'Tổ chức', icon: Building2 },
        { id: 'users-security', label: 'Cấu hình quyền hạn', icon: Shield }
      ]
    },
    events: {
      title: 'Quản lý sự kiện',
      items: [
        { id: 'events-overview', label: 'Tổng quát', icon: BarChart3 },
        { id: 'events-approval', label: 'Chờ phê duyệt', icon: CheckSquare },
        { id: 'events-active', label: 'Đang diễn ra', icon: PlayCircle },
        { id: 'events-new', label: 'News Model', icon: PlayCircle}
      ]
    },
    violations: {
      title: 'Quản lý vi phạm',
      items: [
        { id: 'violations-overview', label: 'Tổng quát', icon: ShieldX },
        { id: 'violations-reports', label: 'Danh sách báo cáo', icon: FileWarning },
        { id: 'violations-blacklist', label: 'Danh sách đen', icon: Ban }
      ]
    },
    behavior: {
      title: 'Hành vi & Log',
      items: [
        { id: 'behavior-system', label: 'Nhật ký hệ thống', icon: ScrollText },
        { id: 'behavior-stream', label: 'Luồng hoạt động', icon: Footprints },
        { id: 'behavior-analytics', label: 'Phân tích hành vi', icon: LineChart }
      ]
    },
    support: {
      title: 'Hỗ trợ người dùng',
      items: [
        { id: 'support-overview', label: 'Tổng quát', icon: BarChart3 },
        { id: 'support-list', label: 'Danh sách yêu cầu', icon: ClipboardList },
        { id: 'support-active', label: 'Đang hỗ trợ', icon: MessageCircle }
      ]
    }
  };

  const getPageTitle = () => {
    const mainItem = SIDEBAR_STRUCTURE.main.find(i => i.id === activeTab);
    if (mainItem) return mainItem.label;

    for (const key in SIDEBAR_STRUCTURE) {
      if (key === 'main') continue;
      const menu = SIDEBAR_STRUCTURE[key];
      if (menu.items) {
        for (const item of menu.items) {
          if (item.id === activeTab) return item.label;
          if (item.subItems) {
            const sub = item.subItems.find(s => s.id === activeTab);
            if (sub) return sub.label;
          }
        }
      }
    }
    if (activeTab === 'support-detail') return 'Chi tiết yêu cầu';
    return 'Tổng quan';
  };

  const renderSidebarContent = () => {
    const isMainMenu = sidebarMode === 'main';
    const animationClass = isMainMenu ? 'animate-slide-in-left' : 'animate-slide-in-right';

    if (isMainMenu) {
      return (
        <div className={`space-y-1 ${animationClass}`} key="main">
          {SIDEBAR_STRUCTURE.main.map((item) => (
            <button
              key={item.id}
              onClick={() => item.isModeTrigger ? navigateToMode(item.targetMode, item.defaultTab) : item.action()}
              className={`flex items-center w-full p-3.5 rounded-xl transition-all duration-300 font-medium
                ${activeTab === item.id
                  ? 'bg-emerald-800/80 text-white shadow-lg translate-x-1'
                  : 'hover:bg-emerald-800/40 text-emerald-100/70 hover:translate-x-1'
                }
              `}
            >
              <item.icon size={22} strokeWidth={1.5} />
              <span className={`ml-3 whitespace-nowrap ${!isSidebarOpen && 'hidden'}`}>
                {item.label}
              </span>
              {item.isModeTrigger && isSidebarOpen && <ChevronRight size={16} className="ml-auto opacity-50" />}
            </button>
          ))}
        </div>
      );
    }

    const currentMenu = SIDEBAR_STRUCTURE[sidebarMode];
    return (
      <div className={`space-y-1 ${animationClass}`} key={sidebarMode}>
        <div className={`mb-4 pb-2 border-b border-emerald-800/50 ${!isSidebarOpen && 'hidden'}`}>
          <button
            onClick={backToMain}
            className="btn btn-sm btn-square btn-ghost text-emerald-200 hover:text-white hover:bg-emerald-800/50 mb-2"
            title="Quay lại menu chính"
          >
            <ArrowLeft size={20} />
          </button>
          <h3 className="font-bold text-lg text-white px-1 flex items-center gap-2">
            <Users size={20} /> {currentMenu.title}
          </h3>
        </div>
        {!isSidebarOpen && (
          <button onClick={backToMain} className="btn btn-square btn-sm btn-ghost text-emerald-200 mb-2 mx-auto flex"><ArrowLeft size={18} /></button>
        )}

        {currentMenu.items.map((item) => (
          <div key={item.id}>
            {item.subItems ? (
              <div>
                <button
                  onClick={() => toggleMenu(item.id)}
                  className={`flex items-center w-full p-3.5 rounded-xl transition-all duration-300 font-medium justify-between
                    ${(activeTab === item.id || expandedMenus.includes(item.id))
                      ? 'bg-emerald-800/40 text-emerald-100'
                      : 'hover:bg-emerald-800/40 text-emerald-100/70'
                    }
                  `}
                >
                  <div className="flex items-center">
                    <item.icon size={22} strokeWidth={1.5} />
                    <span className={`ml-3 whitespace-nowrap ${!isSidebarOpen && 'hidden'}`}>
                      {item.label}
                    </span>
                  </div>
                  {isSidebarOpen && (expandedMenus.includes(item.id) ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
                </button>

                <div
                  className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${expandedMenus.includes(item.id)
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                    } ${!isSidebarOpen ? 'hidden' : ''}`}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-1 pt-1 ml-4 border-l border-emerald-800/50 pl-2">
                      {item.subItems.map((subItem) => (
                        <button
                          key={subItem.id}
                          onClick={subItem.action}
                          className={`flex items-center w-full p-2.5 rounded-lg transition-all duration-200 text-sm font-medium
                            ${activeTab === item.id
                              ? 'text-white bg-emerald-700/50 shadow-sm'
                              : 'text-emerald-200/60 hover:text-emerald-100 hover:bg-emerald-800/30'
                            }
                          `}
                        >
                          {subItem.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center w-full p-3.5 rounded-xl transition-all duration-300 font-medium
                  ${activeTab === item.id
                    ? 'bg-emerald-800/80 text-white shadow-lg translate-x-1'
                    : 'hover:bg-emerald-800/40 text-emerald-100/70 hover:translate-x-1'
                  }
                `}
              >
                <item.icon size={22} strokeWidth={1.5} />
                <span className={`ml-3 whitespace-nowrap ${!isSidebarOpen && 'hidden'}`}>
                  {item.label}
                </span>
              </button>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <Overview MOCK_STATS={MOCK_STATS} />
        );

      // --- USER MANAGEMENT TABS ---
      case 'users-overview':
        return (
          <UserOverview MOCK_USER_STATS={MOCK_USER_STATS} setSecurityFilter={setSecurityFilter} setActiveTab={setActiveTab} setUsersFilter={setUsersFilter} />
        );

      case 'users':
      case 'users-info':
        return (
          <UserInfo MOCK_USERS={MOCK_USERS} MOCK_NEW_USERS_WEEK={MOCK_NEW_USERS_WEEK} usersFilter={usersFilter} setUsersFilter={setUsersFilter} handleAction={handleAction} setActiveTab={setActiveTab} />
        );

      // --- TAB MỚI: CHỜ XÁC THỰC (KYC) ---
      case 'users-kyc':
        return (
          <UserKyc MOCK_UNVERIFIED_USERS={MOCK_UNVERIFIED_USERS} />
        );

      case 'users-org-requests':
        return (
          <UserOrg MOCK_ORG_REQUESTS={MOCK_ORG_REQUESTS} />
        );

      case 'users-security':
        return (
          <UserSecurity MOCK_USER_PERMISSIONS={MOCK_USER_PERMISSIONS} securityFilter={securityFilter} setActiveTab={setActiveTab} />
        );

      // --- EVENTS TABS ---
      case 'events-overview':
        return (
          <div className="space-y-6 animate-fade-in">
            <h3 className="font-bold text-lg text-emerald-800 flex items-center gap-2">
              <BarChart3 size={24} /> Báo cáo & Thống kê sự kiện
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {MOCK_EVENT_STATS.map((stat, index) => (
                <StatCard key={index} {...stat} />
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl">
                <div className="card-body">
                  <h4 className="card-title text-gray-700 text-base">Danh mục sự kiện</h4>
                  <div className="flex items-center justify-center py-6 relative">
                    <div className="w-32 h-32 rounded-full border-12 border-emerald-500 border-r-blue-400 border-t-orange-400 border-l-purple-400"></div>
                    <div className="absolute font-bold text-2xl text-gray-700">156</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Y tế (40%)</div>
                    <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-400"></span> Giáo dục (30%)</div>
                    <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-orange-400"></span> Cứu trợ (20%)</div>
                    <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-purple-400"></span> Khác (10%)</div>
                  </div>
                </div>
              </div>

              <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl lg:col-span-2">
                <div className="card-body">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="card-title text-gray-700 text-base">Hoạt động sự kiện gần đây</h4>
                    <button className="btn btn-xs btn-ghost">Xem tất cả</button>
                  </div>
                  <div className="space-y-4">
                    {MOCK_EVENTS.slice(0, 3).map(event => (
                      <div key={event.id} className="flex items-center gap-4 pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                        <div className={`p-2 rounded-lg ${event.status === 'Running' ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                          {event.status === 'Running' ? <PlayCircle size={20} /> : <CheckCircle size={20} />}
                        </div>
                        <div className="flex-1">
                          <h5 className="font-bold text-sm text-gray-800">{event.title}</h5>
                          <p className="text-xs text-gray-500">{event.organizer} • {event.category}</p>
                        </div>
                        <StatusBadge status={event.status} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'events-approval':
      case 'events-active':
        return (
          <EventList activeTab={activeTab} handleAction={handleAction} />
        );

      // --- VIOLATIONS TABS ---
      case 'violations':
      case 'violations-overview':
        return (
          <div className="space-y-6 animate-fade-in">
            <h3 className="font-bold text-lg text-emerald-800 flex items-center gap-2">
              <ShieldX size={24} /> Tổng quan vi phạm
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {MOCK_VIOLATION_STATS.map((stat, index) => (
                <StatCard key={index} {...stat} />
              ))}
            </div>

            <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl">
              <div className="card-body">
                <h4 className="card-title text-gray-700 text-base">Phân bổ loại vi phạm</h4>
                <div className="space-y-4 mt-2">
                  <div className="flex items-center gap-4">
                    <span className="w-32 text-sm text-gray-500">Lừa đảo</span>
                    <progress className="progress progress-error w-full h-3" value="45" max="100"></progress>
                    <span className="text-sm font-bold">45%</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="w-32 text-sm text-gray-500">Spam/QC</span>
                    <progress className="progress progress-warning w-full h-3" value="30" max="100"></progress>
                    <span className="text-sm font-bold">30%</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="w-32 text-sm text-gray-500">Ngôn từ đả kích</span>
                    <progress className="progress progress-info w-full h-3" value="15" max="100"></progress>
                    <span className="text-sm font-bold">15%</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="w-32 text-sm text-gray-500">Nội dung giả mạo</span>
                    <progress className="progress w-full h-3" value="10" max="100"></progress>
                    <span className="text-sm font-bold">10%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'violations-reports':
        return (
          <div className="card bg-white shadow-sm border border-gray-100 animate-fade-in rounded-2xl overflow-hidden">
            <div className="card-body p-0">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-lg text-red-600 flex items-center gap-2">
                  <FileWarning size={20} /> Danh sách báo cáo
                </h3>
                <div className="join bg-gray-50 p-1 rounded-lg border border-gray-200">
                  <button className="btn btn-sm btn-ghost join-item rounded-md bg-white shadow-sm text-xs">Tất cả</button>
                  <button className="btn btn-sm btn-ghost join-item rounded-md text-xs">Chưa xử lý</button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr className="bg-gray-50/50 text-gray-600">
                      <th>Người báo cáo</th>
                      <th>Đối tượng</th>
                      <th>Lý do</th>
                      <th>Thời gian</th>
                      <th>Trạng thái</th>
                      <th>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_REPORTS.map((report) => (
                      <tr key={report.id} className="hover:bg-red-50 transition-colors">
                        <td className="font-medium">{report.reporter}</td>
                        <td>{report.accused}</td>
                        <td className="max-w-xs truncate font-medium text-gray-600" title={report.reason}>{report.reason}</td>
                        <td className="text-xs text-gray-500">{report.time}</td>
                        <td><StatusBadge status={report.status} /></td>
                        <td>
                          {report.status !== 'Resolved' && (
                            <div className="join">
                              <button onClick={() => handleAction('Bỏ qua', `Báo cáo #${report.id}`)} className="btn btn-xs join-item rounded-l-lg font-medium">Bỏ qua</button>
                              <button onClick={() => handleAction('Xử lý', `Báo cáo #${report.id}`)} className="btn btn-xs btn-error join-item text-white rounded-r-lg font-medium">Xử phạt</button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'violations-blacklist':
        return (
          <div className="card bg-white shadow-sm border border-gray-100 animate-fade-in rounded-2xl overflow-hidden">
            <div className="card-body p-0">
              <div className="p-6 border-b border-gray-100">
                <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                  <Ban size={20} /> Danh sách đen (Đã chặn)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="table w-full">
                  <thead>
                    <tr className="bg-gray-50/50 text-gray-600">
                      <th>Tài khoản</th>
                      <th>Lý do chặn</th>
                      <th>Ngày chặn</th>
                      <th>Người thực hiện</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_BLACKLIST.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td>
                          <div className="flex flex-col">
                            <span className="font-bold">{user.name}</span>
                            <span className="text-xs text-gray-400">{user.email}</span>
                          </div>
                        </td>
                        <td className="text-red-500 font-medium">{user.reason}</td>
                        <td className="text-gray-500">{user.bannedAt}</td>
                        <td><span className="badge badge-ghost badge-sm">{user.bannedBy}</span></td>
                        <td>
                          <button onClick={() => handleAction('Mở khóa', user.name)} className="btn btn-xs btn-outline btn-success rounded-lg">Mở khóa</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      // --- BEHAVIOR & LOGS TABS ---
      case 'behavior':
      case 'behavior-system':
        return (
          <div className="space-y-4 animate-fade-in">
            <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl">
              <div className="card-body">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                    <ScrollText size={20} /> Nhật ký hệ thống (System Logs)
                  </h3>
                  <div className="join bg-gray-50 p-1 rounded-lg">
                    <button className="btn btn-xs btn-ghost join-item rounded-md bg-white shadow-sm">Tất cả</button>
                    <button className="btn btn-xs btn-ghost join-item rounded-md text-error">Lỗi</button>
                    <button className="btn btn-xs btn-ghost join-item rounded-md text-warning">Cảnh báo</button>
                  </div>
                </div>
                <ul className="steps steps-vertical w-full">
                  {MOCK_LOGS.map((log) => (
                    <li key={log.id} className="step step-primary w-full text-left">
                      <div className="flex justify-between w-full items-center pl-4 bg-gray-50 p-3 rounded-xl mb-2 hover:bg-emerald-50 transition-colors border border-transparent hover:border-emerald-100">
                        <div>
                          <span className="badge badge-sm badge-ghost mr-2">{log.type}</span>
                          <span className="font-bold text-sm text-gray-800">{log.user}</span>
                          <span className="mx-2 text-gray-300">•</span>
                          <span className="text-sm font-medium text-gray-600">{log.action}</span>
                        </div>
                        <span className="text-xs text-gray-400 font-medium">{log.time}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );

      case 'behavior-stream':
        return (
          <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl animate-fade-in overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                <Footprints size={20} /> Luồng hoạt động người dùng (Real-time)
              </h3>
            </div>
            <div className="p-0">
              {MOCK_ACTIVITY_STREAM.map((act) => (
                <div key={act.id} className="flex gap-4 p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <div className="flex-none">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                      <Activity size={18} />
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">
                      <span className="font-bold">{act.user}</span> {act.action} <span className="font-medium text-emerald-600">{act.target}</span>
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'behavior-analytics':
        return (
          <div className="space-y-4 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 card bg-white shadow-sm border border-gray-100 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                    <LineChart size={20} /> Phân tích hành vi & Tín nhiệm
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="table w-full">
                    <thead>
                      <tr className="bg-gray-50/50 text-gray-600">
                        <th>Người dùng</th>
                        <th>Hành động chính</th>
                        <th>Tần suất</th>
                        <th>Điểm tín nhiệm</th>
                        <th>Ghi chú</th>
                      </tr>
                    </thead>
                    <tbody>
                      {MOCK_USER_BEHAVIOR.map(beh => (
                        <tr key={beh.id} className="hover:bg-gray-50">
                          <td className="font-bold">{beh.name}</td>
                          <td>
                            <div className="flex flex-col">
                              <span className="font-medium">{beh.action}</span>
                              <span className="text-xs text-gray-400">{beh.target}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge badge-sm border-0 ${beh.frequency === 'Rất cao' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}`}>
                              {beh.frequency}
                            </span>
                          </td>
                          <td>
                            <div className="flex items-center gap-2">
                              <progress className={`progress w-16 ${beh.trustScore > 80 ? 'progress-success' : 'progress-error'}`} value={beh.trustScore} max="100"></progress>
                              <span className="text-xs font-bold">{beh.trustScore}</span>
                            </div>
                          </td>
                          <td className="text-sm text-gray-500">{beh.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl">
                <div className="card-body">
                  <h4 className="card-title text-base text-gray-700">Cảnh báo bất thường</h4>
                  <ul className="space-y-3 mt-2">
                    <li className="flex gap-3 items-start p-3 bg-red-50 rounded-xl border border-red-100">
                      <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={18} />
                      <div>
                        <p className="text-sm font-bold text-red-700">Spam bình luận</p>
                        <p className="text-xs text-red-600 mt-1">Phát hiện 3 tài khoản có hành vi spam link lạ trong 1 giờ qua.</p>
                      </div>
                    </li>
                    <li className="flex gap-3 items-start p-3 bg-orange-50 rounded-xl border border-orange-100">
                      <UserCog className="text-orange-500 shrink-0 mt-0.5" size={18} />
                      <div>
                        <p className="text-sm font-bold text-orange-700">Đăng nhập lạ</p>
                        <p className="text-xs text-orange-600 mt-1">Tài khoản Admin 2 đăng nhập từ IP nước ngoài.</p>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );

      // --- SUB-TAB: TỔNG QUÁT HỖ TRỢ NGƯỜI DÙNG (MỚI) ---
      case 'support-overview':
        return (
          <SupportOverview MOCK_SUPPORT_STATS={MOCK_SUPPORT_STATS} />
        );

      case 'support-list':
        return (
          <SupportList handleViewTicket={handleViewTicket} />
        );

      // --- SUB-TAB: Đang hỗ trợ (Giao diện Chat giả lập) ---
      case 'support-active':
        return (
          <SupportActive MOCK_SUPPORT={MOCK_SUPPORT} setSelectedTicket={setSelectedTicket} selectedTicket={selectedTicket} CURRENT_USER={CURRENT_USER} />
        );

      case 'support-detail':
        return (
          <SupportDetail handleBackToList={handleBackToList} selectedTicket={selectedTicket} setModalAction={setModalAction} modalAction={modalAction} confirmModalAction={confirmModalAction} CURRENT_USER={CURRENT_USER} />
        );

      default:
        return renderContent();
    }
  };

  return (
    <div className="flex h-screen bg-gray-50/50 text-gray-800" data-theme="emerald" style={{ fontFamily: "'Nunito', sans-serif" }}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;500;600;700&display=swap');
          @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
          @keyframes slideInLeft { from { transform: translateX(-100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
          .animate-slide-in-right { animation: slideInRight 0.3s ease-out forwards; }
          .animate-slide-in-left { animation: slideInLeft 0.3s ease-out forwards; }
          @keyframes scaleIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
          .animate-scale-in { animation: scaleIn 0.2s ease-out forwards; }
        `}
      </style>
      <Toaster/>

      {/* SIDEBAR */}
      <aside className={`bg-emerald-900 text-emerald-50 shrink-0 transition-all duration-300 fixed md:relative z-20 h-full overflow-y-auto scrollbar-hide overflow-x-hidden ${isSidebarOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full md:translate-x-0 md:w-20'}`}>
        <div className="h-20 flex items-center justify-center border-b border-emerald-800/50 sticky top-0 bg-emerald-900 z-10">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <Heart className="text-emerald-400 fill-current" />
            <span className={`${!isSidebarOpen && 'hidden'} transition-all`}>Social<span className="text-emerald-400">Admin</span></span>
          </div>
        </div>
        <nav className="p-4 space-y-2 mt-2 overflow-x-hidden">{renderSidebarContent()}</nav>
        <div className="absolute bottom-6 left-0 w-full px-4 ">
          {/* LOGOUT BUTTON REPLACES ADMIN INFO IN SIDEBAR */}
          <div className={`w-full flex justify-center ${!isSidebarOpen && 'hidden'}`}>
            <button
              onClick={() => { toast('Đăng xuất thành công!'); localStorage.clear(); navigate("/authentication"); }}
              className={'flex items-center w-full p-3.5 rounded-xl transition-all duration-300 font-medium hover:bg-emerald-800/40 text-emerald-100/70'}
            >
              <LogOut size={22} /> <span className='ml-3 whitespace-nowrap'>Đăng xuất</span>
            </button>
          </div>
          {/* Mini logout button when sidebar is collapsed */}
          <div className={`w-full flex justify-center ${isSidebarOpen && 'hidden'}`}>
            <button
              onClick={() => { toast('Đăng xuất thành công!'); localStorage.clear(); navigate("/authentication"); }}
              className="flex items-center w-full p-3.5 rounded-xl transition-all duration-300 font-medium hover:bg-emerald-800/40 text-emerald-100/70"
            >
              <LogOut size={22} />
            </button>
          </div>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-[#F8FAFC]">
        <header className="h-20 bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100 flex items-center justify-between px-8 z-10 sticky top-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="btn btn-square btn-ghost btn-sm text-gray-500 rounded-lg hover:bg-gray-100"><Menu size={22} /></button>
            <h2 className="text-xl font-bold text-gray-800 capitalize hidden sm:block tracking-tight">{getPageTitle()}</h2>
          </div>

          <div className="flex items-center gap-6">
            {/* Search & Noti pushed to left of Admin Info */}
            <div className="flex items-center gap-4">
              <div className="relative hidden md:block">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input type="text" placeholder="Tìm kiếm..." className="input input-md bg-gray-100/80 pl-10 w-64 focus:w-80 transition-all rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-100 border-transparent focus:border-emerald-200 font-medium text-sm" />
              </div>
              <button className="btn btn-ghost btn-circle btn-md relative hover:bg-gray-100">
                <Bell size={22} className="text-gray-500" />
                <span className="badge badge-xs badge-error absolute top-2 right-2 border-2 border-white">3</span>
              </button>
            </div>

            {/* Admin Info moved to Header */}
            <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold text-gray-700">Super Admin</p>
                <p className="text-xs text-emerald-600 font-medium">admin@charity.vn</p>
              </div>
              <div className="avatar online cursor-pointer">
                <div className="w-10 h-10 rounded-full ring ring-emerald-100 ring-offset-2">
                  <img src="https://i.pravatar.cc/150?u=admin" alt="Admin" />
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {renderContent()}
        </main>
      </div>

      {isSidebarOpen && <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-10 md:hidden" onClick={() => setIsSidebarOpen(false)}></div>}
    </div>
  );
}