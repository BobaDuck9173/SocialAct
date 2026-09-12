import React, { useState } from 'react'
import {  
  Search, 
  CheckCircle,
  XCircle,
  ChevronRight,
  Clock,
  ShieldCheck, 
  FileText, 
  Ban, 
  ArrowLeft,
  ExternalLink,
  Key,
  UserPlus,
  Image as ImageIcon,
  AlertCircle,
  Plus,
  Mail,
  CalendarDays,
  User,
  Phone,
  History, 
  Cake,
  Globe,
  BadgeCheck,
  X
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import toast from 'react-hot-toast';

const UserInfo = ({ MOCK_USERS, MOCK_NEW_USERS_WEEK, usersFilter, setUsersFilter, handleAction, setActiveTab }) => {
    let displayUsers = MOCK_USERS;
    let listTitle = "Danh sách tài khoản";
    let titleIcon = FileText;
    let titleColor = "text-gray-800";

    if (usersFilter === 'new') {
        displayUsers = MOCK_NEW_USERS_WEEK;
        listTitle = "Tài khoản mới tuần này";
        titleIcon = UserPlus;
        titleColor = "text-purple-600";
    }

    const TitleIconComponent = titleIcon;
    const [selectedUser, setSelectedUser] = useState(null);

    const [profileView, setProfileView] = useState('default');

    // State quản lý việc tạo user
    const [isCreatingUser, setIsCreatingUser] = useState(false);
    const [showCreateConfirm, setShowCreateConfirm] = useState(false);

    const handleCreateUserSubmit = (e) => {
        e.preventDefault();
        setShowCreateConfirm(true);
    }

    const confirmCreateUser = () => {
        toast.success('Tạo tài khoản thành công!');
        setShowCreateConfirm(false);
        setIsCreatingUser(false);
    }

    return (
        // <div className="card bg-white shadow-sm border border-gray-100 animate-fade-in rounded-2xl overflow-hidden">
        //     <div className="card-body p-0">
        //         <div className="p-6 border-b border-gray-100 flex justify-between items-center flex-wrap gap-2">
        //             <div className="flex flex-col gap-2">
        //                 <div className="flex items-center gap-3">
        //                     <h3 className={`font-bold text-lg ${titleColor} flex items-center gap-2`}>
        //                         <TitleIconComponent size={20} /> {listTitle}
        //                     </h3>
        //                 </div>

        //                 {/* BỘ LỌC TÀI KHOẢN (Đã bỏ Chờ KYC) */}
        //                 <div className="flex gap-2 ml-1">
        //                     <button
        //                         className={`btn btn-xs rounded-full px-3 ${usersFilter === 'all' ? 'btn-neutral' : 'btn-ghost border border-gray-200'}`}
        //                         onClick={() => setUsersFilter('all')}
        //                     >
        //                         Tất cả
        //                     </button>
        //                     <button
        //                         className={`btn btn-xs rounded-full px-3 ${usersFilter === 'new' ? 'btn-secondary text-white' : 'btn-ghost border border-gray-200'}`}
        //                         onClick={() => setUsersFilter('new')}
        //                     >
        //                         Mới
        //                     </button>
        //                 </div>
        //             </div>

        //             <div className="join bg-gray-50 p-1 rounded-lg border border-gray-200">
        //                 <input className="input input-sm join-item focus:outline-none bg-transparent border-none w-48 font-medium" placeholder="Tìm kiếm..." />
        //                 <button className="btn btn-sm btn-square btn-ghost join-item rounded-md"><Search size={16} /></button>
        //             </div>
        //         </div>
        //         <div className="overflow-x-auto">
        //             <table className="table table-auto w-full">
        //                 <thead>
        //                     <tr className="bg-gray-50/50 text-gray-600">
        //                         <th>Tài khoản</th>
        //                         {usersFilter === 'new' && <>
        //                             <th>Email</th><th>Thời gian tạo</th><th>Nguồn</th>
        //                         </>}
        //                         {usersFilter === 'all' && <>
        //                             <th>Vai trò</th><th>Trạng thái</th><th>Ngày tham gia</th>
        //                         </>}
        //                         <th>Thao tác</th>
        //                     </tr>
        //                 </thead>

        //                 <tbody>
        //                     {displayUsers.map((user) => (
        //                         <tr key={user.id}>
        //                             <td>
        //                                 <div className="flex items-center gap-3">
        //                                     {(usersFilter === 'all') && (
        //                                         <div className="avatar">
        //                                             <div className="mask mask-squircle w-10 h-10">
        //                                                 <img src={user.avatar || `https://i.pravatar.cc/150?u=${user.id}`} alt={user.name} />
        //                                             </div>
        //                                         </div>
        //                                     )}
        //                                     <div>
        //                                         <div className="font-bold text-gray-800">{user.name}</div>
        //                                         {usersFilter !== 'new' && <div className="text-sm opacity-50 font-medium">{user.email}</div>}
        //                                     </div>
        //                                 </div>
        //                             </td>

        //                             {usersFilter === 'new' && <>
        //                                 <td className="text-gray-500">{user.email}</td>
        //                                 <td>{user.joined}</td>
        //                                 <td><span className="badge badge-sm badge-outline">{user.source}</span></td>
        //                             </>}

        //                             {usersFilter === 'all' && <>
        //                                 <td className="font-medium">{user.role}</td>
        //                                 <td><StatusBadge status={user.status} /></td>
        //                                 <td className="font-medium text-gray-500">{user.joined}</td>
        //                             </>}

        //                             <td>
        //                                 {usersFilter === 'new' ? (
        //                                     <button className="btn btn-xs btn-ghost border border-gray-200">Chi tiết</button>
        //                                 ) : (
        //                                     <div className="dropdown dropdown-left dropdown-end">
        //                                         <div tabIndex={0} role="button" className="btn btn-ghost btn-square btn-sm rounded-lg"><MoreVertical size={16} /></div>
        //                                         <ul tabIndex={0} className="dropdown-content z-1 menu p-2 shadow-lg bg-white rounded-xl w-52 border border-gray-100">
        //                                             <li><a onClick={() => handleAction('Xem thông tin', user.name)} className="rounded-lg font-medium"><FileText size={14} /> Thông tin</a></li>
        //                                             <li><a onClick={() => handleAction('Kiểm tra bảo mật', user.name)} className="rounded-lg font-medium"><ShieldCheck size={14} /> Bảo mật</a></li>
        //                                             <li><a onClick={() => handleAction('Quản lý quyền hạn', user.name)} className="rounded-lg font-medium"><Key size={14} /> Quyền hạn</a></li>
        //                                             <div className="divider my-1"></div>
        //                                             <li><a onClick={() => handleAction('Khóa tài khoản', user.name)} className="text-error rounded-lg font-medium hover:bg-red-50"><Ban size={14} /> Khóa tài khoản</a></li>
        //                                         </ul>
        //                                     </div>
        //                                 )}
        //                             </td>
        //                         </tr>
        //                     ))}
        //                 </tbody>
        //             </table>
        //         </div>
        //     </div>
        // </div>
        <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
            {/* Cột Trái: Danh sách (Bỏ cột Thao tác) */}
            <div className={`transition-all duration-300 flex flex-col bg-white shadow-sm border border-gray-100 rounded-2xl overflow-hidden ${selectedUser || isCreatingUser ? 'w-full lg:w-2/3' : 'w-full'}`}>
                <div className="p-6 border-b border-gray-100 flex justify-between items-center flex-wrap gap-2">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-3">
                            <h3 className={`font-bold text-lg ${titleColor} flex items-center gap-2`}>
                                <TitleIconComponent size={20} /> {listTitle}
                            </h3>
                        </div>

                        <div className="flex gap-2 ml-1 items-center">
                            <button
                                className={`btn btn-xs rounded-full px-4 border transition-all ${usersFilter === 'all' ? 'bg-emerald-50 text-emerald-700 border-emerald-500 font-semibold' : 'bg-transparent text-gray-500 border-gray-200 hover:border-emerald-200 hover:text-emerald-600'}`}
                                onClick={() => { setUsersFilter('all'); setSelectedUser(null); setIsCreatingUser(false); }}
                            >
                                Tất cả
                            </button>
                            <button
                                className={`btn btn-xs rounded-full px-4 border transition-all ${usersFilter === 'new' ? 'bg-emerald-50 text-emerald-700 border-emerald-500 font-semibold' : 'bg-transparent text-gray-500 border-gray-200 hover:border-emerald-200 hover:text-emerald-600'}`}
                                onClick={() => { setUsersFilter('new'); setSelectedUser(null); setIsCreatingUser(false); }}
                            >
                                Mới
                            </button>
                            <button
                                className="btn btn-sm btn-primary bg-emerald-600 hover:bg-emerald-700 border-none text-white rounded-lg flex items-center gap-2 font-medium px-5 ml-2"
                                onClick={() => {
                                    setIsCreatingUser(true);
                                    setSelectedUser(null);
                                }}
                            >
                                <Plus size={16} /> <span className="hidden sm:inline">Tạo tài khoản</span>
                            </button>
                        </div>
                    </div>

                    <div className="join bg-gray-50 p-1 rounded-lg border border-gray-200">
                        <input className="input input-sm join-item focus:outline-none bg-transparent border-none w-48 font-medium" placeholder="Tìm kiếm..." />
                        <button className="btn btn-sm btn-square btn-ghost join-item rounded-md"><Search size={16} /></button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                    <table className="table table-auto w-full">
                        <thead>
                            <tr className="bg-gray-50/50 text-gray-600 sticky top-0 z-10">
                                <th>Tài khoản</th>
                                {usersFilter === 'new' && <>
                                    <th>Email</th><th>Thời gian tạo</th><th>Nguồn</th>
                                </>}
                                {usersFilter === 'all' && <>
                                    <th>Vai trò</th><th>Trạng thái</th><th>Ngày tham gia</th>
                                </>}
                            </tr>
                        </thead>

                        <tbody>
                            {displayUsers.map((user) => (
                                <tr
                                    key={user.id}
                                    onClick={() => { setSelectedUser(user); setIsCreatingUser(false); }}
                                    className={`cursor-pointer transition-colors hover:bg-emerald-50 border-b-0 ${selectedUser?.id === user.id ? 'bg-emerald-50 border-l-4 border-emerald-500' : ''}`}
                                >
                                    <td>
                                        <div className="flex items-center gap-3">
                                            {(usersFilter === 'all') && (
                                                <div className="avatar">
                                                    <div className="w-10 h-10 rounded-full overflow-hidden">
                                                        <img src={user.avatar || `https://i.pravatar.cc/150?u=${user.id}`} alt={user.name} className="object-cover w-full h-full" />
                                                    </div>
                                                </div>
                                            )}
                                            <div>
                                                <div className="font-bold text-gray-800">{user.name}</div>
                                                {usersFilter !== 'new' && <div className="text-sm opacity-50 font-medium">{user.email}</div>}
                                            </div>
                                        </div>
                                    </td>

                                    {usersFilter === 'new' && <>
                                        <td className="text-gray-500">{user.email}</td>
                                        <td>{user.joined}</td>
                                        <td><span className="badge badge-sm badge-outline">{user.source}</span></td>
                                    </>}

                                    {usersFilter === 'all' && <>
                                        <td className="font-medium">{user.role}</td>
                                        <td><StatusBadge status={user.status} /></td>
                                        <td className="font-medium text-gray-500">{user.joined}</td>
                                    </>}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Cột Phải: Chi tiết hoặc Tạo mới */}
            {(selectedUser || isCreatingUser) && (
                <div className="w-full lg:w-1/3 shrink-0 animate-fade-in-right">
                    <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl overflow-hidden h-full flex flex-col">

                        {isCreatingUser ? (
                            // FORM TẠO TÀI KHOẢN
                            <>
                                <div className="bg-linear-to-br from-emerald-50 to-white p-6 flex items-center justify-between border-b border-gray-100 relative">
                                    <h3 className="text-lg font-bold text-emerald-800 flex items-center gap-2"><UserPlus size={20} /> Tạo tài khoản mới</h3>
                                    <button
                                        onClick={() => setIsCreatingUser(false)}
                                        className="btn btn-sm btn-circle btn-ghost text-gray-400 hover:text-emerald-600"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                                <div className="p-6 flex-1 overflow-y-auto space-y-4">
                                    <div className="form-control">
                                        <label className="label"><span className="label-text font-bold text-gray-700">Họ và tên</span></label>
                                        <input type="text" placeholder="Nhập họ và tên" className="input input-bordered w-full rounded-xl focus:outline-none focus:border-emerald-500 bg-white hover:border-emerald-500" />
                                    </div>
                                    <div className="form-control">
                                        <label className="label"><span className="label-text font-bold text-gray-700">Ngày sinh</span></label>
                                        <input type="date" className="input input-bordered w-full rounded-xl focus:outline-none focus:border-emerald-500 bg-white hover:border-emerald-500" />
                                    </div>
                                    <div className="form-control">
                                        <label className="label"><span className="label-text font-bold text-gray-700">Giới tính</span></label>
                                        <select className="select select-bordered w-full rounded-xl focus:outline-none focus:border-emerald-500 bg-white outline-0 hover:border-emerald-500">
                                            <option className="hover:bg-slate-100">Nam</option>
                                            <option className="hover:bg-slate-100">Nữ</option>
                                            <option className="hover:bg-slate-100">Khác</option>
                                        </select>
                                    </div>
                                    <div className="form-control">
                                        <label className="label"><span className="label-text font-bold text-gray-700">Email</span></label>
                                        <input type="email" placeholder="example@email.com" className="input input-bordered w-full rounded-xl focus:outline-none focus:border-emerald-500 bg-white hover:border-emerald-500" />
                                    </div>
                                    <div className="form-control">
                                        <label className="label"><span className="label-text font-bold text-gray-700">Số điện thoại</span></label>
                                        <input type="tel" placeholder="09xxxxxxxx" className="input input-bordered w-full rounded-xl focus:outline-none focus:border-emerald-500 bg-white hover:border-emerald-500" />
                                    </div>
                                </div>
                                <div className="p-6 border-t border-gray-100 flex justify-end">
                                    <button
                                        onClick={handleCreateUserSubmit}
                                        className="btn btn-primary bg-emerald-600 border-none text-white rounded-xl px-8 font-bold hover:bg-emerald-700 shadow-md hover:shadow-lg transition-all"
                                    >
                                        Tạo
                                    </button>
                                </div>
                            </>
                        ) : (
                            // PROFILE CARD CHI TIẾT
                            <>
                                {/* HEADER PROFILE */}
                                <div className="bg-linear-to-br from-emerald-50 to-white p-6 flex flex-col items-center text-center border-b border-gray-100 relative">
                                    {profileView !== 'default' && (
                                        <button
                                            onClick={() => setProfileView('default')}
                                            className="btn btn-sm btn-circle btn-ghost absolute top-2 left-2 text-gray-500 hover:text-emerald-600"
                                            title="Quay lại"
                                        >
                                            <ArrowLeft size={20} />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setSelectedUser(null)}
                                        className="btn btn-sm btn-circle btn-ghost absolute top-2 right-2 text-gray-400"
                                    >
                                        <XCircle size={20} />
                                    </button>
                                    <div className="avatar mb-3">
                                        <div className="w-24 h-24 rounded-full ring ring-emerald-100 ring-offset-2 overflow-hidden">
                                            <img src={selectedUser.avatar || `https://i.pravatar.cc/150?u=${selectedUser.id}`} alt={selectedUser.name} className="object-cover w-full h-full" />
                                        </div>
                                    </div>

                                    {/* CĂN GIỮA THÔNG TIN PROFILE */}
                                    <div className="flex flex-col items-center justify-center w-full">
                                        <h3 className="text-xl font-bold text-gray-800">{selectedUser.name}</h3>
                                        <p className="text-sm text-gray-500">{selectedUser.email}</p>
                                        <div className="flex justify-center gap-2 mt-3">
                                            <span className="badge badge-outline">{selectedUser.role || 'N/A'}</span>
                                            <StatusBadge status={selectedUser.status} />
                                        </div>
                                    </div>
                                </div>

                                {/* CONTENT BODY: SWITCH BETWEEN VIEWS */}
                                <div className="p-6 flex-1 overflow-y-auto">
                                    {profileView === 'default' ? (
                                        <>
                                            <h4 className="text-sm font-bold text-gray-400 uppercase mb-4 tracking-wider">Thao tác nhanh</h4>
                                            <div className="grid grid-cols-2 gap-3">
                                                <button onClick={() => {handleAction('Xem thông tin', selectedUser.name); setProfileView('info');}} className="btn btn-outline btn-sm h-auto py-3 flex flex-col gap-1 border-gray-200 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700">
                                                    <FileText size={20} />
                                                    <span className="text-xs">Thông tin</span>
                                                </button>
                                                <button onClick={() => {handleAction('Kiểm tra bảo mật', selectedUser.name); setProfileView('security')}} className="btn btn-outline btn-sm h-auto py-3 flex flex-col gap-1 border-gray-200 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700">
                                                    <ShieldCheck size={20} />
                                                    <span className="text-xs">Bảo mật</span>
                                                </button>
                                                <button onClick={() => setActiveTab('users-security')} className="btn btn-outline btn-sm h-auto py-3 flex flex-col gap-1 border-gray-200 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-700">
                                                    <Key size={20} />
                                                    <span className="text-xs">Quyền hạn</span>
                                                </button>
                                            </div>

                                            <div className="divider my-6"></div>

                                            <div className="space-y-3">
                                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                                    <CalendarDays size={16} className="text-gray-400" />
                                                    <span>Tham gia: <span className="font-medium text-gray-800">{selectedUser.joined}</span></span>
                                                </div>
                                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                                    <User size={16} className="text-gray-400" />
                                                    <span>Nguồn: <span className="font-medium text-gray-800">{selectedUser.source || 'Direct'}</span></span>
                                                </div>
                                            </div>

                                            <div className="absolute bottom-5 right-0 mx-6">
                                                <button onClick={() => handleAction('Khóa tài khoản', selectedUser.name)} className="btn btn-error btn-outline w-full gap-2">
                                                    <Ban size={18} /> Khóa tài khoản này
                                                </button>
                                            </div>
                                        </>
                                    ) : profileView === 'info' ? (
                                        // INFO VIEW (WITH EMAIL)
                                        <div className="animate-fade-in space-y-4">
                                            <h4 className="text-sm font-bold text-gray-400 uppercase mb-4 tracking-wider">Thông tin chi tiết</h4>

                                            <div className="space-y-4">
                                                <div>
                                                    <label className="text-xs text-gray-400 font-bold uppercase">Họ và tên</label>
                                                    <div className="text-sm font-medium text-gray-800 border-b border-gray-100 pb-1">{selectedUser.name}</div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="text-xs text-gray-400 font-bold uppercase">Giới tính</label>
                                                        <div className="text-sm font-medium text-gray-800 border-b border-gray-100 pb-1 flex items-center gap-2">
                                                            <User size={14} className="text-gray-400" /> Nam
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs text-gray-400 font-bold uppercase">Ngày sinh</label>
                                                        <div className="text-sm font-medium text-gray-800 border-b border-gray-100 pb-1 flex items-center gap-2">
                                                            <Cake size={14} className="text-gray-400" /> 15/08/1990
                                                        </div>
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="text-xs text-gray-400 font-bold uppercase">Số điện thoại</label>
                                                    <div className="text-sm font-medium text-gray-800 border-b border-gray-100 pb-1 flex items-center gap-2">
                                                        <Phone size={14} className="text-gray-400" /> 0901234567
                                                    </div>
                                                </div>

                                                {/* Email added back here */}
                                                <div>
                                                    <label className="text-xs text-gray-400 font-bold uppercase">Email</label>
                                                    <div className="text-sm font-medium text-gray-800 border-b border-gray-100 pb-1 flex items-center gap-2">
                                                        <Mail size={14} className="text-gray-400" /> {selectedUser.email}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-6 pt-4 border-t border-gray-100">
                                                <button className="btn btn-ghost w-full justify-between group">
                                                    <span className="flex items-center gap-2 font-normal text-gray-600 group-hover:text-emerald-600">
                                                        <History size={18} /> Lịch sử tương tác
                                                    </span>
                                                    <ChevronRight size={16} className="text-gray-400" />
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        // SECURITY VIEW (WITH VERIFICATION STATUS INSTEAD OF EMAIL)
                                        <div className="animate-fade-in space-y-4">
                                            <h4 className="text-sm font-bold text-gray-400 uppercase mb-4 tracking-wider">Thông tin bảo mật</h4>

                                            <div className="space-y-4">
                                                {/* Verification Status */}
                                                <div
                                                    className="cursor-pointer group"
                                                    onClick={() => setActiveTab('users-kyc')}
                                                >
                                                    <label className="text-xs text-gray-400 font-bold uppercase group-hover:text-emerald-600 transition-colors">Trạng thái xác thực</label>
                                                    <div className="mt-1 flex items-center gap-2">
                                                        {selectedUser.status === 'Active' ? (
                                                            <div className="flex items-center gap-2 text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-100">
                                                                <BadgeCheck size={18} fill="currentColor" className="text-white" stroke="none" />
                                                                <span className="text-emerald-700">Đã xác thực</span>
                                                            </div>
                                                        ) : (
                                                            <div className="flex items-center gap-2 text-slate-400 font-medium bg-slate-50 px-3 py-1 rounded-lg border border-slate-200">
                                                                <AlertCircle size={18} />
                                                                <span>Chưa xác thực</span>
                                                            </div>
                                                        )}
                                                        <ExternalLink size={12} className="text-gray-300 group-hover:text-emerald-500 transition-colors ml-auto" />
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="text-xs text-gray-400 font-bold uppercase">Trạng thái 2FA</label>
                                                    <div className="mt-1">
                                                        <span className="badge badge-success gap-1 text-white"><CheckCircle size={12} /> Đã bật</span>
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="text-xs text-gray-400 font-bold uppercase">Đăng nhập lần cuối</label>
                                                    <div className="text-sm font-medium text-gray-800 border-b border-gray-100 pb-1 flex items-center gap-2">
                                                        <Clock size={14} className="text-gray-400" /> 2 giờ trước
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="text-xs text-gray-400 font-bold uppercase">Thiết bị gần nhất</label>
                                                    <div className="text-sm font-medium text-gray-800 border-b border-gray-100 pb-1 flex items-center gap-2">
                                                        <Globe size={14} className="text-gray-400" /> Chrome trên Windows 10 (IP: 192.168.1.1)
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-6">
                                                <button className="btn btn-outline btn-warning btn-sm w-full">Yêu cầu đổi mật khẩu</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Modal Confirm Create */}
            {showCreateConfirm && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 scale-100 animate-scale-in">
                        <h3 className="text-lg font-bold text-gray-800 mb-2">Xác nhận tạo tài khoản?</h3>
                        <p className="text-gray-500 text-sm mb-6">Bạn có chắc chắn muốn tạo tài khoản mới với các thông tin đã nhập?</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowCreateConfirm(false)}
                                className="btn flex-1 bg-white text-black border border-gray-200 hover:bg-black hover:text-white rounded-xl font-medium transition-colors"
                            >
                                Huỷ
                            </button>
                            <button
                                onClick={confirmCreateUser}
                                className="btn flex-1 bg-emerald-600 border-none text-white hover:bg-emerald-700 rounded-xl font-bold transition-colors"
                            >
                                Xác nhận
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    )
}

export default UserInfo
