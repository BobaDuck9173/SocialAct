import React, { useState, useEffect } from 'react'
import {
  MapPin,
  Calendar,
  CheckCircle2,
  Settings,
  Camera,
  Image as ImageIcon,
  Edit3, UserPlus, UserCheck
} from 'lucide-react';
import axios from 'axios';

const CoverHeader = ({ USER_PROFILE, setIsSettingsOpen, CURRENT_USER }) => {
  const [isFollowing, setIsFollowing] = useState(false);
  const [followId, setFollowId] = useState(null);

  useEffect(() => {
    const checkFollowed = async () => {
      await axios.get('http://localhost:5001/profile/follow', {
        params: {
          targetId: USER_PROFILE.profile_id
        },
        headers: {
          Authorization: `Bearer ${localStorage.getItem('jwt')}`
        }
      }).then((res) => {
        if (res.status === 200) {
          console.log("Follow check result", res.data.isFollowed);
          if (res.data.isFollowed == true) {
            setFollowId(res.data.follow_id);
          }
          setIsFollowing(res.data.isFollowed);
        }
      }).catch((err) => {
        console.log(err);
      });
    }

    checkFollowed();
  }, [isFollowing, USER_PROFILE.profile_id]);

  const handleFollow = async (targetId, followId) => {
    if (followId === null) {
      await axios.post('http://localhost:5001/profile/follow', { targetId }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('jwt')}`
        }
      }).then((res) => {
        if (res.status === 201) {
          console.log("Action successfully:", res.data.isFollow);
          setFollowId(res.data.follow_id);
          setIsFollowing(res.data.isFollow);
        }
      }).catch((err) => {
        console.log(err);
      });
    } else if (followId !== null) {
      await axios.delete('http://localhost:5001/profile/follow', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('jwt')}`
        },
        data: {
          followId: followId
        }
      }).then((res) => {
        if (res.status === 200) {
          console.log("Action successfully:", res.data.isFollow);
          setFollowId(null);
          setIsFollowing(res.data.isFollow);
        }
      }).catch((err) => {
        console.log(err);
      });
    }

  }

  return (
    <div className="relative mb-20 md:mb-24">
      {/* Phần Ảnh bìa - Giữ nguyên */}
      <div className="h-48 md:h-80 w-full relative overflow-hidden group">
        <img src={USER_PROFILE.bann_url} alt="Cover" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all"></div>
        <button className="absolute bottom-4 right-4 bg-black/50 hover:bg-black/70 text-white px-3 py-1.5 rounded-lg text-sm font-medium backdrop-blur-sm flex items-center gap-2 transition-all opacity-0 group-hover:opacity-100">
          <Camera className="w-4 h-4" /> Thay ảnh bìa
        </button>
      </div>

      {/* Phần thông tin profile */}
      <div className="absolute top-full left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-5xl">
        <div className="bg-white rounded-3xl shadow-lg p-6 md:p-8 flex flex-col md:flex-row items-center md:items-end gap-6 relative">

          {/* Avatar - Giữ nguyên */}
          <div className="relative">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full ring-4 ring-white shadow-lg overflow-hidden bg-slate-100">
              <img src={USER_PROFILE.ava_url} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <div className="absolute bottom-2 right-2 bg-emerald-500 text-white p-1.5 rounded-full ring-2 ring-white" title="Đã xác thực danh tính">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          {/* Thông tin Text - Giữ nguyên */}
          <div className="text-center md:text-left flex-1 pb-2">
            <h1 className="text-3xl font-bold text-slate-900 mb-1 flex items-center justify-center md:justify-start gap-2">
              {USER_PROFILE.uName}
            </h1>
            <p className="text-emerald-600 font-medium mb-2">{USER_PROFILE.role}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-x-4 gap-y-2 text-sm text-slate-500">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {USER_PROFILE.location}</span>
              <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> Tham gia: {USER_PROFILE.joinDate}</span>
            </div>
          </div>

          {/* --- KHU VỰC CÁC NÚT HÀNH ĐỘNG --- */}
          <div className="flex gap-3 mt-4 md:mt-0">

            {/* NÚT THEO DÕI MỚI */}
            {USER_PROFILE.profile_id != CURRENT_USER.userId && (
              <button
                onClick={() => { handleFollow(USER_PROFILE.profile_id, followId) }}
                className={`btn gap-2 transition-all duration-300 ${isFollowing
                  ? 'btn-outline border-emerald-600 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-700'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white border-none shadow-md hover:shadow-lg'
                  }`}
              >
                {isFollowing ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                <span>{isFollowing ? "Đang theo dõi" : "Theo dõi"}</span>
              </button>
            )}

            {/* Nút Chỉnh sửa cũ */}
            {USER_PROFILE.profile_id == CURRENT_USER.userId && (
              <>
                <button onClick={() => setIsSettingsOpen(true)} className="btn btn-outline border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600 gap-2">
                  <Edit3 className="w-4 h-4" /> <span className="hidden sm:inline">Chỉnh sửa</span>
                </button>

                <button onClick={() => setIsSettingsOpen(true)} className="btn btn-circle btn-ghost text-slate-500 hover:bg-slate-100">
                  <Settings className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}

export default CoverHeader
