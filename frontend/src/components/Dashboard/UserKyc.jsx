import React from 'react'
import StatusBadge from './StatusBadge'
import { 
  ShieldAlert, 
  Filter,
  Image as ImageIcon,
} from 'lucide-react';

const UserKyc = ({MOCK_UNVERIFIED_USERS}) => {
    return (
        <div className="card bg-white shadow-sm border border-gray-100 animate-fade-in rounded-2xl overflow-hidden">
            <div className="card-body p-0">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-blue-600 flex items-center gap-2">
                        <ShieldAlert size={20} /> Danh sách chờ xác thực (Cá nhân)
                    </h3>
                    <div className="flex gap-2">
                        <button className="btn btn-sm btn-ghost rounded-lg"><Filter size={16} /> Lọc</button>
                    </div>
                </div>
                <div className="overflow-x-auto p-4"> {/* Added p-4 */}
                    <table className="table w-full">
                        <thead>
                            <tr className="bg-gray-50/50 text-gray-600">
                                <th>Tài khoản</th>
                                <th>Email</th>
                                <th>Ngày đăng ký</th>
                                <th>Loại giấy tờ</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {MOCK_UNVERIFIED_USERS.map((user) => (
                                <tr key={user.id}>
                                    <td className="font-bold text-gray-700">{user.name}</td>
                                    <td className="text-gray-500">{user.email}</td>
                                    <td>{user.joined}</td>
                                    <td>{user.docType}</td>
                                    <td><StatusBadge status={user.status} /></td>
                                    <td>
                                        <div className="flex gap-2">
                                            <button className="btn btn-xs btn-primary bg-blue-600 border-none">Duyệt</button>
                                            <button className="btn btn-xs btn-outline btn-error">Từ chối</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default UserKyc
