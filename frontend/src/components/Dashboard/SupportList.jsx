import React, { useEffect, useState } from 'react'
import axios from 'axios';
import {
  LifeBuoy,
  Filter,
  Image as ImageIcon
} from 'lucide-react';
import StatusBadge from './StatusBadge';

const SupportList = ({ handleViewTicket }) => {

  const [MOCK_SUPPORT, setMOCK_SUPPORT] = useState([]);

  // Khi chuyển tab, gọi API tương ứng
  useEffect(() => {
    const fetchTickets = async (filterType) => {
      try {
        // Gửi param filter lên server ('active' hoặc 'history')
        const res = await axios.get('http://localhost:5001/support/pending', {
          params: { filter: filterType },
          headers: { 'Authorization': `Bearer ${localStorage.getItem('jwt')}` }
        });
        console.log("res: ", res.data);
        if (res.status === 200) setMOCK_SUPPORT(res.data);
      } catch (error) {
        console.error("Lỗi tải danh sách:", error);
      }
    };

    fetchTickets('adPending');
  }, []);

  return (
    <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl animate-fade-in overflow-hidden">
      <div className="card-body p-0">
        <div className="p-6 border-b border-gray-100 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
              <LifeBuoy size={20} className="text-emerald-600" /> Tất cả yêu cầu hỗ trợ
            </h3>
          </div>

          {/* BỘ LỌC */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
              <Filter size={14} className="text-gray-400" />
              <span className="text-xs font-medium text-gray-500">Lọc theo:</span>
            </div>

            {/* Status Filter */}
            <select defaultValue={1} className="select select-bordered select-sm rounded-lg text-xs focus:outline-none focus:border-emerald-500 bg-white">
              <option value={0}>Tất cả trạng thái</option>
              <option value={1}>Chờ xử lý</option>
              <option value={2}>Đang xử lý</option>
              <option value={3}>Đã đóng</option>
            </select>

            {/* Priority Filter */}
            <select className="select select-bordered select-sm rounded-lg text-xs focus:outline-none focus:border-emerald-500 bg-white">
              <option>Tất cả độ ưu tiên</option>
              <option>Cao</option>
              <option>Trung bình</option>
              <option>Thấp</option>
            </select>

            {/* Date Filter */}
            <input type="date" className="input input-bordered input-sm rounded-lg text-xs focus:outline-none focus:border-emerald-500 bg-white" placeholder="Chọn ngày" />
          </div>
        </div>

        <div className="overflow-x-auto pb-4 px-4">
          <table className="table table-auto w-full cursor-pointer">
            <thead className="bg-emerald-900 text-slate-100 text-lg border-b-2 ">
              <tr >
                <th className="text-center py-4 first:rounded-tl-xl">STT</th>
                <th className="text-center py-4">Người gửi</th>
                <th className="text-center py-4">Tiêu đề</th>
                <th className="text-center py-4">Ngày gửi</th>
                <th className="text-center py-4">Độ ưu tiên</th>
                <th className="text-center py-4 last:rounded-tr-xl">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_SUPPORT.map((ticket, index) => (
                <tr
                  key={ticket.realId}
                  className="hover:bg-gray-100 text-center transition-colors group"
                  onClick={() => handleViewTicket(ticket)}
                >
                  <td className="font-medium text-gray-500 text-center group-hover:text-emerald-600 transition-colors">{index + 1}</td>
                  <td className="font-bold text-gray-700 text-center">{ticket.user}</td>
                  <td className="max-w-xs truncate font-medium text-center">{ticket.title}</td>
                  <td className="text-gray-500 text-center">{ticket.date}</td>
                  <td className="text-center">
                    <span className={`font-bold ${ticket.priority === 'High' ? 'text-red-600' :
                      ticket.priority === 'Medium' ? 'text-orange-500' :
                        'text-blue-500'
                      }`}>
                      {ticket.priority}
                    </span>
                  </td>
                  <td className="text-center"><StatusBadge status={ticket.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default SupportList
