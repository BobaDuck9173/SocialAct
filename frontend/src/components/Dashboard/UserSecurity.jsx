/* eslint-disable no-unused-vars */
import React from 'react'
import {
    AlertTriangle,
    Shield,
    Image as ImageIcon,
} from 'lucide-react';

const UserSecurity = ({ MOCK_USER_PERMISSIONS, securityFilter, setActiveTab }) => {
    let displayPermissions = MOCK_USER_PERMISSIONS;
    let secTitle = "Cấu hình quyền hạn";

    if (securityFilter === 'restricted') {
        displayPermissions = MOCK_USER_PERMISSIONS.filter(u => u.status === 'Restricted');
        secTitle = "Tài khoản bị hạn chế quyền";
    }
    return (
        <div className="card bg-white shadow-sm border border-gray-100 animate-fade-in rounded-2xl overflow-hidden h-[calc(100vh-8rem)] flex flex-col">
             <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white">
               <div className="flex items-center gap-3">
                  <h3 className="font-bold text-lg text-emerald-800 flex items-center gap-2">
                      <Shield size={20}/> Cấu hình quyền hạn
                  </h3>
               </div>
             </div>
             <div className="flex-1 bg-slate-100 flex flex-col items-center justify-center p-8">
                <AlertTriangle size={48} className="text-slate-300 mb-4" />
                <p className="text-slate-500 font-medium text-lg">Vui lòng chọn tài khoản để tiến hành cấu hình</p>
                <button 
                    onClick={() => setActiveTab('users-info')} 
                    className="btn btn-link text-emerald-600 no-underline hover:text-emerald-700 mt-2"
                >
                    Chọn tài khoản từ danh sách
                </button>
             </div>
          </div>
    )
}

export default UserSecurity
