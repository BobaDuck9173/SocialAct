import React from 'react'
import { useState, useRef } from 'react';
import {
  User,
  Settings,
  Image as ImageIcon,
  X,
  Save,
  Lock,
  BellRing,
  AlertTriangle,
  History,
  Calendar,
  MessageCircle,
  Loader2
} from 'lucide-react';

const SettingsModal = ({ isOpen, onClose, USER_PROFILE, handleUpdateProfile, handleChange, handleGenderSelect, handleDeleteAccount, showDeleteConfirm, setShowDeleteConfirm, handleAvatarChange, isUpdating}) => {
  const [tab, setTab] = useState('info');
  const fileInputRef = useRef(null);
  if (!isOpen) return null;

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // 1. Tạo URL tạm thời để xem trước ảnh ngay lập tức
      const previewUrl = URL.createObjectURL(file);

      // 2. Cập nhật state hiển thị thông qua handleChange (giả lập event)
      // Lưu ý: key phải khớp với key trong USER_PROFILE (ava_url)
      handleChange({
        target: {
          name: 'ava_url',
          value: previewUrl
        }
      });

      if (handleAvatarChange) {
        handleAvatarChange(file);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col h-[800px]">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center shrink-0">
          <h3 className="font-bold text-xl text-slate-800 flex items-center gap-2"><Settings className="w-6 h-6 text-emerald-600" /> Cài đặt tài khoản</h3>
          <button onClick={onClose} className="btn btn-sm btn-circle btn-ghost text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          <div className="w-full md:w-1/3 bg-slate-50 p-4 border-r border-slate-100 space-y-1 overflow-y-auto">
            <button onClick={() => setTab('info')} className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors flex items-center gap-3 hover:cursor-pointer ${tab === 'info' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}><User className="w-4 h-4" /> Thông tin cá nhân</button>
            <button onClick={() => setTab('account')} className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors flex items-center gap-3 ${tab === 'account' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:bg-slate-100'}`}><Lock className="w-4 h-4" /> Quyền riêng tư</button>
            <button onClick={() => setTab('notify')} className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors flex items-center gap-3 hover:cursor-pointer ${tab === 'notify' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}><BellRing className="w-4 h-4" /> Thông báo</button>
            <button onClick={() => setTab('history')} className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors flex items-center gap-3 hover:cursor-pointer ${tab === 'history' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:bg-slate-100'}`}><History className="w-4 h-4" /> Lịch sử hoạt động</button>
          </div>
          <div className="flex-1 p-6 space-y-6 h-full overflow-y-auto">
            {tab === 'info' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                <h4 className="font-bold text-slate-800 mb-2">Chỉnh sửa hồ sơ</h4>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-20 h-20 rounded-full bg-slate-100 ring-2 ring-emerald-100 overflow-hidden"><img src={USER_PROFILE.ava_url} alt="avatar" className="w-full h-full object-cover" /></div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    className="hidden"
                    accept="image/*"
                  />
                  <button
                    onClick={() => fileInputRef.current.click()}
                    className="btn btn-sm btn-outline text-sm border-slate-600 text-slate-600 hover:text-blue-400 hover:bg-gray-700 ">Đổi Avatar
                  </button>
                </div>
                <div className="form-control">
                  <label className="label text-xs font-bold text-slate-500">Họ và tên</label>
                  <input type="text" name="uName" placeholder={USER_PROFILE.uName} value={USER_PROFILE.uName} onChange={handleChange} className="input input-bordered w-full bg-white focus:border-green-600 focus:outline-0 hover:border-green-600" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-control w-full">
                    <label className="label pt-0 pb-1">
                      <span className="label text-xs font-bold text-slate-500">Giới tính</span>
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      <div
                        onClick={() => handleGenderSelect('0')}
                        className={`cursor-pointer rounded-lg border p-2 flex flex-col items-center justify-center gap-1 transition-all
                                    ${USER_PROFILE.gender === '0'
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-1 ring-emerald-500'
                            : 'border-gray-300 text-gray-500 hover:border-emerald-500'}`}
                      >
                        <span className="text-sm font-semibold">Nam</span>
                      </div>

                      <div
                        onClick={() => handleGenderSelect('1')}
                        className={`cursor-pointer rounded-lg border p-2 flex flex-col items-center justify-center gap-1 transition-all
                                    ${USER_PROFILE.gender === '1'
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-1 ring-emerald-500'
                            : 'border-gray-300 text-gray-500 hover:border-emerald-500'}`}
                      >
                        <span className="text-sm font-semibold">Nữ</span>
                      </div>

                      <div
                        onClick={() => handleGenderSelect('2')}
                        className={`cursor-pointer rounded-lg border p-2 flex flex-col items-center justify-center gap-1 transition-all
                                    ${USER_PROFILE.gender === '2'
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-1 ring-emerald-500'
                            : 'border-gray-300 text-gray-500 hover:border-emerald-500'}`}
                      >
                        <span className="text-sm font-semibold">Khác</span>
                      </div>
                    </div>
                  </div>
                  <div className="form-control">
                    <label className="label text-xs font-bold text-slate-500">Ngày sinh</label>
                    <input type="date" name="dob" value={USER_PROFILE.dob} onChange={handleChange} className="input input-bordered w-full bg-white focus:border-green-600 focus:outline-0 hover:border-green-600" />
                  </div>
                </div>

                <div className="form-control">
                  <label className="label text-xs font-bold text-slate-500">Giới thiệu (Bio)</label>
                  <textarea className="textarea textarea-bordered w-full h-24 bg-white focus:border-green-600 focus:outline-0 hover:border-green-600" defaultValue={USER_PROFILE.bio}></textarea>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="form-control">
                    <label className="label text-xs font-bold text-slate-500">Email</label>
                    <input type="email" defaultValue={USER_PROFILE.email} className="input input-bordered w-full bg-white text-gray-400" disabled />
                  </div>
                  <div className="form-control">
                    <label className="label text-xs font-bold text-slate-500">Số điện thoại</label>
                    <input type="tel" name="phone" value={USER_PROFILE.phone} onChange={handleChange} className="input input-bordered w-full bg-white focus:border-green-600 focus:outline-0 hover:border-green-600" />
                  </div>
                </div>

                {/* DANGER ZONE - NÚT XOÁ TÀI KHOẢN */}
                <div
                  onClick={() => setShowDeleteConfirm(true)}
                  className="mt-auto pt-8 flex justify-end items-end">
                  <button className="btn btn-sm btn-ghost text-red-500 hover:bg-red-50 hover:text-red-600 border border-transparent hover:border-red-200 transition-all gap-2">
                    <AlertTriangle className="w-4 h-4" />Xoá tài khoản vĩnh viễn
                  </button>
                </div>
              </div>
            )}

            {tab === 'account' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 flex flex-col h-full">

                {/* NHÓM 1: THÔNG TIN CÁ NHÂN */}
                <div>
                  <h4 className="font-bold text-slate-800 mb-3">Hiển thị thông tin cá nhân</h4>
                  <div className="space-y-3">
                    <div className="form-control">
                      <label className="label cursor-pointer w-full justify-between items-center p-3 border border-slate-100 rounded-xl hover:bg-slate-100 transition-colors">
                        <div>
                          <span className="label-text font-medium text-slate-700 block">Số điện thoại</span>
                          <span className="label-text-alt text-slate-400">Cho phép Ban tổ chức sự kiện nhìn thấy SĐT để liên hệ</span>
                        </div>
                        <input type="checkbox" className="toggle toggle-success toggle-sm border-emerald-700 text-emerald-600" defaultChecked />
                      </label>
                    </div>
                    <div className="form-control">
                      <label className="label cursor-pointer w-full justify-between items-center p-3 border border-slate-100 rounded-xl hover:bg-slate-100 transition-colors">
                        <div>
                          <span className="label-text font-medium text-slate-700 block">Địa chỉ Email</span>
                          <span className="label-text-alt text-slate-400">Cho phép mọi người liên hệ qua Email</span>
                        </div>
                        <input type="checkbox" className="toggle toggle-success toggle-sm border-emerald-700 text-emerald-600" />
                      </label>
                    </div>
                    <div className="form-control">
                      <div className="flex justify-between w-full items-center p-3 border border-slate-100 rounded-xl hover:bg-slate-100 transition-colors">
                        <div>
                          <span className="label-text font-medium text-slate-700 block">Ngày sinh</span>
                          <span className="label-text-alt text-slate-400">Ai có thể xem ngày sinh của bạn?</span>
                        </div>
                        <select className="select select-bordered select-sm text-xs bg-white outline-0 focus:border-emerald-700 hover:border-emerald-600">
                          <option className='hover:bg-slate-100'>Công khai</option>
                          <option className='hover:bg-slate-100'>Chỉ hiện ngày tháng</option>
                          <option className='hover:bg-slate-100'>Chỉ mình tôi</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="divider my-0"></div>

                {/* NHÓM 2: HOẠT ĐỘNG */}
                <div>
                  <h4 className="font-bold text-slate-800 mb-3">Hoạt động & Đóng góp</h4>
                  <div className="space-y-3">
                    <div className="form-control">
                      <label className="label cursor-pointer w-full justify-between items-center p-3 border border-slate-100 rounded-xl hover:bg-slate-100 transition-colors">
                        <div>
                          <span className="label-text font-medium text-slate-700 block">Lịch sử tham gia</span>
                          <span className="label-text-alt text-slate-400">Hiển thị các sự kiện đã tham gia trên trang cá nhân</span>
                        </div>
                        <input type="checkbox" className="toggle toggle-success toggle-sm border-emerald-700 text-emerald-600" defaultChecked />
                      </label>
                    </div>
                    <div className="form-control">
                      <label className="label cursor-pointer w-full justify-between items-center p-3 border border-slate-100 rounded-xl hover:bg-slate-100 transition-colors">
                        <div>
                          <span className="label-text font-medium text-slate-700 block">Thống kê đóng góp</span>
                          <span className="label-text-alt text-slate-400">Công khai số giờ và số tiền đã quyên góp</span>
                        </div>
                        <input type="checkbox" className="toggle toggle-success toggle-sm border-emerald-700 text-emerald-600" defaultChecked />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'notify' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                <h4 className="font-bold text-slate-800">Cài đặt thông báo</h4>
                <div className="space-y-2">{['Có hoạt động mới phù hợp', 'Nhắc nhở lịch sự kiện', 'Tin nhắn từ bạn bè', 'Bình luận bài viết'].map((item, i) => (<div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100"><span className="text-sm font-medium text-slate-700">{item}</span><input type="checkbox" className="toggle toggle-success toggle-sm text-green-600" defaultChecked /></div>))}</div>
              </div>
            )}

            {tab === 'history' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 h-full flex flex-col">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-slate-800">Nhật ký hoạt động</h4>
                  <button className="text-xs text-emerald-600 hover:underline">Xuất dữ liệu</button>
                </div>

                <div className="space-y-3 overflow-y-auto pr-2 -mr-2">
                  {[
                    { action: "Đăng nhập thiết bị mới", time: "Vừa xong", device: "Chrome (Windows)", ip: "113.161.x.x", icon: Lock },
                    { action: "Đăng ký tham gia 'Giải chạy Bước chân Xanh'", time: "2 ngày trước", device: "iPhone 13", ip: "171.244.x.x", icon: Calendar },
                    { action: "Cập nhật ảnh đại diện", time: "5 ngày trước", device: "Chrome (Windows)", ip: "113.161.x.x", icon: User },
                    { action: "Thay đổi mật khẩu", time: "1 tuần trước", device: "iPhone 13", ip: "171.244.x.x", icon: Lock },
                    { action: "Bình luận bài viết của Green Earth", time: "2 tuần trước", device: "Mobile App", ip: "14.161.x.x", icon: MessageCircle },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-200 hover:border-slate-300 hover:shadow-sm transition-all cursor-default">
                      <div className="mt-1 p-1.5 bg-white rounded-md border border-slate-100 text-slate-400">
                        <item.icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-slate-700">{item.action}</div>
                        <div className="text-xs text-slate-500 mt-0.5 flex gap-2">
                          <span>{item.time}</span>
                          <span>•</span>
                          <span>{item.device}</span>
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono bg-slate-100 px-1.5 py-0.5 rounded">{item.ip}</div>
                    </div>
                  ))}
                </div>
                <div className="text-center text-xs text-slate-400 mt-auto pt-4">
                  Chỉ hiển thị 30 ngày gần nhất.
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 shrink-0">
          <button onClick={onClose} className="btn btn-ghost text-slate-500">Hủy</button>
          <button
            onClick={handleUpdateProfile}
            disabled={isUpdating} // Vô hiệu hóa nút khi đang lưu
            className="btn bg-emerald-600 hover:bg-emerald-700 text-white border-none gap-2 disabled:bg-emerald-400 disabled:text-white"
          >
            {isUpdating ? (
              // Hiển thị khi đang loading
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> {/* animate-spin là class của Tailwind làm xoay icon */}
                Đang lưu...
              </>
            ) : (
              // Hiển thị bình thường
              <>
                <Save className="w-4 h-4" />
                Lưu thay đổi
              </>
            )}
          </button>
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-150 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95 duration-200 border border-slate-100">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">Bạn có chắc chắn?</h3>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                Hành động này <span className="font-bold text-slate-700">không thể hoàn tác</span>. Mọi dữ liệu, bài viết và lịch sử hoạt động của bạn sẽ bị xoá vĩnh viễn khỏi hệ thống.
              </p>

              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="btn flex-1 btn-outline border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                >
                  Huỷ bỏ
                </button>
                <button
                  onClick={handleDeleteAccount}
                  className="btn flex-1 bg-red-600 hover:bg-red-700 text-white border-none shadow-lg shadow-red-200"
                >
                  Xoá ngay
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SettingsModal
