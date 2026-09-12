import React from 'react'
import {
  Mail,
  Phone,
  Clock,
  Heart,
  Download,
  Image as ImageIcon,
  LayoutDashboard,
  ChevronRight,
} from 'lucide-react';
import { useNavigate } from 'react-router';

const SidebarLeft = ({USER_PROFILE, CURRENT_USER}) => {
  const navigate = useNavigate();
  return (
    <div className="space-y-6">

            {/*Thêm nút Quản lý sự kiện */}
            <button 
            onClick={() => { navigate('/dashboard', { state: { currentUser: CURRENT_USER } }) }}
            className="btn bg-white text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 border-slate-200 w-full shadow-sm gap-3 h-15 justify-start px-4 text-lg font-bold transition-all ">
              <div className="bg-emerald-100 p-2 rounded-lg"><LayoutDashboard className="w-5 h-5 text-emerald-600" /></div>
              Quản lý sự kiện
              <ChevronRight className="w-5 h-5 ml-auto text-slate-400" />
            </button>

            {/* Impact Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 text-center"><div className="text-emerald-600 mb-1 flex justify-center"><Clock className="w-6 h-6" /></div><div className="text-2xl font-bold text-slate-800">{USER_PROFILE.stats.hours}</div><div className="text-xs text-slate-500 uppercase">Giờ hoạt động</div></div>
              <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 text-center"><div className="text-blue-600 mb-1 flex justify-center"><Heart className="w-6 h-6" /></div><div className="text-2xl font-bold text-slate-800">{USER_PROFILE.stats.events}</div><div className="text-xs text-slate-500 uppercase">Chiến dịch</div></div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-800 mb-3">Giới thiệu</h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-4">{USER_PROFILE.bio}</p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-3 text-slate-600"><Mail className="w-4 h-4 text-slate-400" /> {USER_PROFILE.email}</div>
                <div className="flex items-center gap-3 text-slate-600"><Phone className="w-4 h-4 text-slate-400" /> {USER_PROFILE.phone}</div>
              </div>
            </div>
          </div>
  )
}

export default SidebarLeft
