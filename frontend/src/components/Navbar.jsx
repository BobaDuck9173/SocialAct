import React, { useState } from 'react'
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import { Heart, Search, Bell, User, LayoutDashboard, HelpCircle, LogOut, Building2, MessageCircle } from 'lucide-react';
import { useChat } from '../pages/ChatContext.jsx';
import axios from 'axios';

const Navbar = ({ CURRENT_USER, onOpenOrgRegister, isOrg = false, org_id, setOrgId, nowUser, setNowUser }) => {
  const navigate = useNavigate();
  const { unreadCount } = useChat();
  const [content, setContent] = useState('');
  console.log("is org in navbar ", isOrg);
  console.log("now user in navbar: ", nowUser);
  console.log("org id in navbar: ", org_id);

  const handleLogout = () => {
    // 3. Clear data
    localStorage.clear();

    // 4. Update UI immediately
    toast.success("Logged out successfully", { id: 'logout-success' });

    // 5. Redirect
    navigate('/authentication');
  };

  const handleSearch = () => {
    navigate('/profile', { state: { currentUser: CURRENT_USER, userId: content } });
  }

  const switchToOrg = async () => {
    if (nowUser == false) {
      try {
        const res = await axios.post("http://localhost:5001/profile/individual", { org_id }, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwt')}`
          }
        })
        if (res.status === 200) {
          localStorage.setItem('jwt', res.data.jwt);
          localStorage.setItem("nowUser", "1");
          setOrgId(0);
          setNowUser(true);
          window.location.href = '/';
        }
      } catch (error) {
        console.log("error: ", error);
        toast.error("Lỗi, không thể chuyển qua tài khoản cá nhân");
      }
    } else if (nowUser == true){
      try {
        const res = await axios.post("http://localhost:5001/profile/organization", { org_id }, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwt')}`
          }
        })
        if (res.status === 200) {
          localStorage.setItem('jwt', res.data.jwt);
          localStorage.setItem("nowUser", "0");
          setNowUser(false);
          window.location.href = '/';
        }
      } catch (error) {
        console.log("error: ", error);
        toast.error("Lỗi, không thể chuyển qua tài khoản tổ chức");
      }
    }

  }

  return (
    <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <div
          onClick={() => { navigate('/') }}
          className="flex items-center gap-2 shrink-0 cursor-pointer">
          <div className="bg-emerald-600 p-1.5 rounded-lg">
            <Heart className="w-6 h-6 text-white fill-current" />
          </div>
          <span className="text-2xl font-bold text-emerald-800 hidden md:block">Social Act</span>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-xl relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Tìm kiếm hoạt động, chiến dịch, tình nguyện viên..."
            className="input input-bordered w-full pl-10 bg-slate-100 border-none focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all rounded-full h-10"
            name="search"
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 md:gap-4 shrink-0">

          {/* NÚT ĐĂNG KÝ TỔ CHỨC MỚI */}
          {isOrg == false ? (
            <button
              onClick={onOpenOrgRegister}
              className="btn btn-ghost btn-sm hidden md:flex bg-emerald-50 text-emerald-600 hover:bg-emerald-100 normal-case border-none font-medium gap-2">
              <Building2 className="w-4 h-4" />
              Đăng ký tổ chức
            </button>
          ) : (
            <button
              onClick={() => { switchToOrg(); }}
              className="btn btn-ghost btn-sm hidden md:flex bg-emerald-50 text-emerald-600 hover:bg-emerald-100 normal-case border-none font-medium gap-2">
              <Building2 className="w-4 h-4" />
              {nowUser == false ? "Chuyển sang tài khoản cá nhân" : "Chuyển sang tư cách tổ chức"}
            </button>
          )}

          <button className="btn btn-ghost btn-circle text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 relative">
            <Bell className="w-6 h-6" />
            <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
          </button>

          <a onClick={() => { navigate('/chat', { state: { currentUser: CURRENT_USER } }) }} className="btn btn-ghost btn-circle relative active:bg-emerald-50 hover:bg-emerald-50 ">
            <MessageCircle className="w-6 h-6 text-slate-600 hover:text-emerald-600" />

            {/* Badge số đỏ */}
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </a>

          {/* AVATAR DROPDOWN */}
          <div className="dropdown dropdown-end">
            <label tabIndex={0} className="btn btn-ghost btn-circle avatar online cursor-pointer">
              <div className="w-10 rounded-full ring ring-emerald-100 ring-offset-base-100 ring-offset-2">
                <img src={CURRENT_USER.ava_url} alt="avatar" />
              </div>
            </label>
            <ul tabIndex={0} className="mt-3 z-1 p-2 shadow-lg menu menu-sm dropdown-content bg-white rounded-xl w-60 border border-slate-100">
              <li className="menu-title text-slate-400 px-4 py-2">Tài khoản</li>
              <li>
                <a onClick={() => { navigate('/profile', { state: { currentUser: CURRENT_USER, userId: CURRENT_USER.userId, isOrg, org_id } }) }} className="py-3 hover:bg-emerald-50 hover:text-emerald-700">
                  <User className="w-4 h-4" /> Trang của tôi
                </a>
              </li>
              <li>
                <a onClick={() => { navigate('/dashboard', { state: { currentUser: CURRENT_USER, userId: CURRENT_USER.userId, isOrg, org_id } }) }}
                  className="py-3 hover:bg-emerald-50 hover:text-emerald-700">
                  <LayoutDashboard className="w-4 h-4" /> Quản lý sự kiện
                </a>
              </li>
              <li className="my-1 border-t border-slate-100"></li>
              <li>
                <a onClick={() => { navigate('/support', { state: { currentUser: CURRENT_USER } }) }} className="py-3 hover:bg-slate-50">
                  <HelpCircle className="w-4 h-4" /> Hỗ trợ
                </a>
              </li>
              <li>
                <a className="py-3 text-red-500 hover:bg-red-50" onClick={() => { handleLogout(); }}>
                  <LogOut className="w-4 h-4" /> Đăng xuất
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Navbar
