import React, { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import {
    XCircle,
    Filter,
    Calendar,
    Image as ImageIcon,
    Mail,
    Building2,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import axios from 'axios';

const UserOrg = ({ MOCK_ORG_REQUESTS }) => {
    const [selectedOrg, setSelectedOrg] = useState(null);
    const [orgList, setOrgList] = useState([MOCK_ORG_REQUESTS]);
    useEffect(() => {
        const fetchOrgKyc = async () => {
            try {
                const res = await axios.get("http://localhost:5001/authentication/kyc/org", {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('jwt')}`
                    }
                })

                if(res.status === 200){
                    setOrgList(res.data.list)
                }
            } catch (error) {
                console.log(error);
            }
        }
    }, []);
    return (
        <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
            {/* List Panel */}
            <div className={`transition-all duration-300 flex flex-col bg-white shadow-sm border border-gray-100 rounded-2xl overflow-hidden ${selectedOrg ? 'w-full lg:w-2/3' : 'w-full'}`}>
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-purple-600 flex items-center gap-2">
                        <Building2 size={20} /> Hồ sơ tổ chức chờ duyệt
                    </h3>
                    <div className="flex gap-2">
                        <button className="btn btn-sm btn-ghost rounded-lg"><Filter size={16} /> Lọc</button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                    <table className="table table-auto w-full">
                        <thead>
                            <tr className="bg-gray-50/50 text-gray-600 sticky top-0 z-10">
                                <th>STT</th>
                                <th>Tên tổ chức</th>
                                <th>Người đại diện</th>
                                <th>Email liên hệ</th>
                                <th>Ngày gửi</th>
                                <th>Trạng thái</th>
                            </tr>
                        </thead>
                        <tbody>
                            {MOCK_ORG_REQUESTS.map((org, index) => (
                                <tr
                                    key={org.id}
                                    onClick={() => setSelectedOrg(org)}
                                    className={`cursor-pointer transition-colors border-b-0 hover:bg-purple-50 ${selectedOrg?.id === org.id ? 'bg-purple-50 border-l-4 border-purple-500' : ''}`}
                                >
                                    <td className="font-medium text-gray-500 text-center">{index + 1}</td>
                                    <td className="font-bold text-gray-700">{org.name}</td>
                                    <td className="text-gray-600">{org.rep}</td>
                                    <td className="text-gray-500">{org.email}</td>
                                    <td>{org.date}</td>
                                    <td><StatusBadge status={org.status} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Detail Panel */}
            {selectedOrg && (
                <div className="w-full lg:w-1/3 shrink-0 animate-fade-in-right">
                    <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl overflow-hidden h-full flex flex-col">
                        <div className="bg-linear-to-br from-purple-50 to-white p-6 flex flex-col items-center text-center border-b border-gray-100 relative">
                            <button
                                onClick={() => setSelectedOrg(null)}
                                className="btn btn-sm btn-circle btn-ghost absolute top-2 right-2 text-gray-400"
                            >
                                <XCircle size={20} />
                            </button>
                            <div className="w-20 h-20 rounded-xl bg-white border border-gray-100 flex items-center justify-center shadow-sm mb-3">
                                <Building2 size={32} className="text-purple-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800">{selectedOrg.name}</h3>
                            <p className="font-mono text-xs text-gray-400 mt-1">{selectedOrg.id}</p>
                            <div className="mt-2">
                                <StatusBadge status={selectedOrg.status} />
                            </div>
                        </div>

                        <div className="p-6 flex-1 overflow-y-auto">
                            <h4 className="text-sm font-bold text-gray-400 uppercase mb-4 tracking-wider">Thông tin hồ sơ</h4>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs text-gray-400 font-bold uppercase">Người đại diện</label>
                                    <div className="text-sm font-medium text-gray-800 border-b border-gray-100 pb-1">{selectedOrg.rep}</div>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400 font-bold uppercase">Email liên hệ</label>
                                    <div className="text-sm font-medium text-gray-800 border-b border-gray-100 pb-1 flex items-center gap-2">
                                        <Mail size={14} className="text-gray-400" /> {selectedOrg.email}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400 font-bold uppercase">Loại hình tổ chức</label>
                                    <div className="text-sm font-medium text-gray-800 border-b border-gray-100 pb-1">{selectedOrg.type}</div>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400 font-bold uppercase">Ngày nộp hồ sơ</label>
                                    <div className="text-sm font-medium text-gray-800 border-b border-gray-100 pb-1 flex items-center gap-2">
                                        <Calendar size={14} className="text-gray-400" /> {selectedOrg.date}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 absolute bottom-5 right-0 mx-6">
                                <button className="btn btn-outline btn-error" onClick={() => toast.error(`Đã từ chối hồ sơ ${selectedOrg.id}`)}>Từ chối</button>
                                <button className="btn btn-primary bg-purple-500 border-none hover:bg-purple-600 rounded-xl" onClick={() => toast.success(`Đã duyệt hồ sơ ${selectedOrg.id}`)}>Duyệt ngay</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default UserOrg
