import React, { useState, useEffect } from 'react';
import {
    Search, Clock, Image as ImageIcon,
    ClipboardCheck, UserCheck, UserX,
    CheckCircle
} from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router';

const Volunteers = ({ pendingVols, setPendingVols, org_id, CURRENT_USER }) => {
    const [toast, setToast] = useState(null);
      const navigate = useNavigate();

    const handleApproveVolunteer = async (id) => {
        try {
            const res = await axios.put('http://localhost:5001/event/volunteers/approve', { reg_id: id }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('jwt')}`
                }
            });

            if (res.status === 200) {
                setPendingVols(prev => prev.filter(v => v.reg_id !== id));
                showToast("Đã duyệt tình nguyện viên thành công!");
            }
        } catch (error) {
            console.log("Front end error: ", error);
        }
    };

    const handleRejectVolunteer = async (id) => {
        try {
            const res = await axios.put('http://localhost:5001/event/volunteers/reject', { reg_id: id }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('jwt')}`
                }
            });

            if (res.status === 200) {
                setPendingVols(prev => prev.filter(v => v.reg_id !== id));
                showToast("Đã từ chối đơn đăng ký.");
            }
        } catch (error) {
            console.log("Front end error: ", error);
        }
    };

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(null), 3000);
    };

    useEffect(() => {
        const fectchVolunteers = async () => {
            try {
                const res = await axios.get('http://localhost:5001/event/volunteers/list', {
                    params: {
                        org_id
                    },
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('jwt')}`
                    }
                });
                if (res.status === 200) {
                    console.log(res.data.volunteers_list);
                    setPendingVols(res.data.volunteers_list);
                }
            } catch (error) {
                console.log("Front end error: ", error);
            }
        }

        fectchVolunteers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [org_id]);

    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm min-h-[500px]">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <div>
                    <h3 className="font-bold text-lg text-gray-800">Duyệt đơn đăng ký</h3>
                    <p className="text-sm text-gray-500">Danh sách tình nguyện viên đang chờ xét duyệt tham gia.</p>
                </div>
                <div className="join">
                    <input className="join-item input input-sm input-bordered focus:outline-none" placeholder="Tìm theo tên..." />
                    <button className="join-item btn btn-sm bg-gray-100"><Search size={16} /></button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="table w-full">
                    <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
                        <tr>
                            <th>Ứng viên</th>
                            <th>Sự kiện đăng ký</th>
                            <th>Vai trò & Thời gian</th>
                            <th>Trạng thái</th>
                            <th className="text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pendingVols.map(vol => (
                            <tr key={vol.reg_id} className="hover:bg-gray-50">
                                <td>
                                    <div className="flex items-center gap-3">
                                        <div className="avatar">
                                            <div className="w-10 rounded-full"><img src={vol.ava_url} alt="ava" /></div>
                                        </div>
                                        <div>
                                            <div className="font-bold text-sm text-gray-800">{vol.name}</div>
                                            <div 
                                            onClick={()=>{ navigate('/profile', { state: { currentUser: CURRENT_USER, userId: vol.user_id} });
}}
                                            className="text-xs text-gray-500 cursor-pointer hover:text-emerald-600 underline">Xem hồ sơ</div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div className="font-medium text-sm text-gray-700">{vol.title}</div>
                                </td>
                                <td>
                                    <div className="text-xs text-gray-400 mt-1 flex items-center gap-1"><Clock size={10} /> {vol.createdAt}</div>
                                </td>
                                <td>
                                    <span className="text-xs font-bold text-orange-500 bg-orange-50 px-2 py-1 rounded-full border border-orange-100">Chờ duyệt</span>
                                </td>
                                <td className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <button
                                            className="btn btn-sm btn-success text-white gap-1 normal-case"
                                            onClick={() => handleApproveVolunteer(vol.reg_id)}
                                        >
                                            <UserCheck size={16} /> Duyệt
                                        </button>
                                        <button
                                            className="btn btn-sm btn-ghost text-gray-500 hover:text-red-500 gap-1 normal-case"
                                            onClick={() => handleRejectVolunteer(vol.reg_id)}
                                        >
                                            <UserX size={16} /> Từ chối
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {pendingVols.length === 0 && (
                            <tr>
                                <td colSpan={5} className="text-center py-10">
                                    <div className="flex flex-col items-center text-gray-400">
                                        <ClipboardCheck size={48} className="mb-2 opacity-50" />
                                        <p>Tuyệt vời! Bạn đã xử lý hết các đơn đăng ký.</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {toast && (
                <div className="toast toast-top toast-center z-50">
                    <div className="alert alert-success bg-emerald-600 text-white shadow-lg border-none flex items-center gap-2">
                        <CheckCircle size={20} />
                        <span>{toast}</span>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Volunteers
