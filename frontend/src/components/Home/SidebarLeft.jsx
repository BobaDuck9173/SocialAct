import React, { useEffect, useState } from 'react'
import {
  Heart,
  Users,
  Image as ImageIcon,
  Filter,
  Calendar,
  Clock
} from 'lucide-react';
import { useNavigate } from 'react-router';
import axios from 'axios';

const SidebarLeft = ({ CURRENT_USER, isOrg, org_id }) => {
  const [UPCOMING_EVENTS, setUPCOMING_EVENTS] = useState([]);

  const navigate = useNavigate();
  useEffect(() => {
    const earliestUpcoming = async () => {
      try {
        const res = await axios.get("http://localhost:5001/event/user/earliest-upcoming", {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwt')}`
          }
        })
        if (res.status === 200) {
          console.log(res.data.list);
          setUPCOMING_EVENTS(res.data.list);
        }
      } catch (error) {
        console.log("Error: ", error);
      }
    }
    earliestUpcoming();
  }, []);
  // Helper format time từ chuỗi HHMM
  const reverseFormatTime = (timeStr) => {
    if (!timeStr || timeStr.length !== 4) return timeStr;
    const hours = timeStr.substring(0, 2);
    const minutes = timeStr.substring(2, 4);
    return `${hours}:${minutes}`;
  };

  const formatMonth = (dayStr) => {
    let month = dayStr.substring(4, 6);
    if (month.length < 2){
      month = 0 + month;
    }
    return month;
  }

  const formatDay = (dayStr) => {
    let day = dayStr.substring(6, 8);
    if (day.length < 2){
      day = 0 + day;
    }
    return day;
  }

  return (
    <div className="hidden lg:block col-span-1 space-y-6">
      <div className='sticky top-24'>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center relative">
          <div className="avatar mb-4">
            <div className="w-24 rounded-full ring-4 ring-emerald-50 mx-auto">
              <img src={CURRENT_USER.ava_url} alt="profile" />
            </div>
          </div>
          <h2 className="text-xl font-bold text-slate-800">{CURRENT_USER.uname}</h2>

          <div className="divider my-2"></div>

          <ul className="menu bg-white w-full p-0 gap-1 text-slate-700 font-medium">
            <li><a className="active bg-emerald-100 text-emerald-600 hover:bg-emerald-50"><Filter className="w-4 h-4" /> Bảng tin chung</a></li>
            <li><a className="active:bg-emerald-50 active:text-emerald-600 hover:bg-emerald-50 hover:text-emerald-600"><Users className="w-4 h-4" /> Bảng tin hoạt động</a></li>
            <li><a className="active:bg-emerald-50 active:text-emerald-600 hover:bg-emerald-50 hover:text-emerald-600"><Heart className="w-4 h-4" /> Hoạt động đã lưu</a></li>
          </ul>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mt-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-600" />
              Lịch sắp tới
            </h3>
            <span
              onClick={() => navigate('/event/schedule', { state: { currentUser: CURRENT_USER, isOrg, org_id } })}
              className="text-xs text-emerald-600 hover:underline cursor-pointer">Xem tất cả</span>
          </div>
          <div className="space-y-4">
            {UPCOMING_EVENTS.map(event => (
              <div 
              onClick={() => navigate('/event/detail', { state: { currentUser: CURRENT_USER, eventId: event.ev_id } })}
              key={event.ev_id} className="flex gap-3 items-start group cursor-pointer">
                <div className="shrink-0 w-12 h-12 bg-emerald-50 rounded-lg flex flex-col items-center justify-center text-emerald-700 border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <span className="text-xs font-bold uppercase">T{formatMonth(event.dateStart)}</span>
                  <span className="text-lg font-bold">{formatDay(event.dateStart)}</span>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm group-hover:text-emerald-700 leading-tight mb-1">{event.title}</h4>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="w-3 h-3" /> {reverseFormatTime(event.timeStart)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SidebarLeft
