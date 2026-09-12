import React, { useState } from 'react';
import { useEffect } from 'react';
import * as XLSX from 'xlsx';
import axios from 'axios';
// Dữ liệu mẫu (Giả lập dữ liệu lấy từ API)
const MOCK_DATA = [
  { id: 1, fullName: 'Nguyễn Văn A', email: 'vana@example.com', phone: '0901234567', event: 'Chiến dịch Mùa Hè Xanh', status: 'approved', registeredAt: '2023-10-15' },
  { id: 2, fullName: 'Trần Thị B', email: 'tranb@example.com', phone: '0912345678', event: 'Dọn rác bãi biển', status: 'pending', registeredAt: '2023-10-16' },
  { id: 3, fullName: 'Lê Văn C', email: 'levanc@example.com', phone: '0987654321', event: 'Chiến dịch Mùa Hè Xanh', status: 'approved', registeredAt: '2023-10-18' },
  { id: 4, fullName: 'Phạm Thị D', email: 'phamd@example.com', phone: '0933445566', event: 'Hiến máu nhân đạo', status: 'rejected', registeredAt: '2023-10-19' },
  { id: 5, fullName: 'Hoàng Văn E', email: 'hoange@example.com', phone: '0977889900', event: 'Dọn rác bãi biển', status: 'approved', registeredAt: '2023-10-20' },
];

const VolunteerManager = ({ eventData }) => {
  // Lọc lấy danh sách đã duyệt (approved)
  const approvedVolunteers = MOCK_DATA.filter(v => v.status === 'approved');
  const [volunterList, setVolunteerList] = useState([]);

  useEffect(() => {
    const fetchVolunteer = async () => {
      try {
        const res = await axios.post("http://localhost:5001/event/detail/volunteer/manage", { eventId: eventData.ev_id }, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwt')}`
          }
        })
        if (res.status === 200) {
          setVolunteerList(res.data.list);
        }
      } catch (error) {
        console.log("error: ", error);
      }
    }
    fetchVolunteer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Hàm xử lý xuất file Excel
  const handleExportExcel = () => {
    // 1. Chuẩn bị dữ liệu để xuất (có thể format lại tiêu đề cột cho đẹp)
    const dataToExport = approvedVolunteers.map((item, index) => ({
      STT: index + 1,
      'Họ và tên': item.fullName,
      'Email': item.email,
      'Số điện thoại': item.phone,
      'Sự kiện': item.event,
      'Ngày đăng ký': item.registeredAt,
    }));

    // 2. Tạo worksheet từ dữ liệu JSON
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);

    // 3. Tùy chỉnh độ rộng cột (Optional)
    const wscols = [
      { wch: 5 },  // STT
      { wch: 20 }, // Họ tên
      { wch: 25 }, // Email
      { wch: 15 }, // SĐT
      { wch: 25 }, // Sự kiện
      { wch: 15 }, // Ngày đăng ký
    ];
    worksheet['!cols'] = wscols;

    // 4. Tạo workbook và thêm worksheet vào
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'DS_Tinh_Nguyen_Vien');

    // 5. Xuất file
    XLSX.writeFile(workbook, 'Danh_Sach_TNV_Da_Duyet.xlsx');
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);

    // Lấy ngày, tháng, năm
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Tháng trong JS bắt đầu từ 0
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  };

  const handleRemoveVolunteer = async (regId, volunteerId) => {
    if (!window.confirm("Bạn có chắc chắn muốn huỷ đăng ký của tình nguyện viên này?")) return;

    try {
      // Thay đổi URL API dưới đây cho đúng với backend của bạn
      const res = await axios.post("http://localhost:5001/event/volunteer/remove",
        {
          reg_id: regId,
          eventId: eventData.ev_id
        },
        {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('jwt')}` }
        }
      );

      if (res.status === 200) {
        // Cập nhật lại state để giao diện tự mất dòng vừa xoá mà không cần F5
        setVolunteerList(prev => prev.filter(v => v.id !== volunteerId));
        alert("Đã huỷ đăng ký thành công!");
      }
    } catch (error) {
      console.error("Lỗi khi xoá:", error);
      alert("Có lỗi xảy ra, vui lòng thử lại.");
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto bg-white shadow-lg rounded-lg overflow-hidden">

        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-blue-600">
          <h1 className="text-xl font-bold text-white">
            Quản Lý Tình Nguyện Viên (Đã Duyệt)
          </h1>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md font-medium transition-colors shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Xuất Excel
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-600 uppercase text-sm leading-normal">
                <th className="py-3 px-6 text-center font-bold">STT</th>
                <th className="py-3 px-6 font-bold">Họ và Tên</th>
                <th className="py-3 px-6 font-bold">Thông tin liên hệ</th>
                <th className="py-3 px-6 font-bold">Sự kiện tham gia</th>
                <th className="py-3 px-6 text-center font-bold">Ngày đăng ký</th>
                <th className="py-3 px-6 text-center font-bold">Trạng thái</th>
                <th className="py-3 px-6 text-center font-bold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="text-gray-700 text-sm font-light">
              {volunterList.length > 0 ? (
                volunterList.map((volunteer, index) => (
                  <tr key={volunteer.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="py-3 px-6 text-center whitespace-nowrap font-medium">
                      {index + 1}
                    </td>
                    <td className="py-3 px-6">
                      <div className="flex items-center">
                        <span className="font-medium">{volunteer.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-6">
                      <div className="flex flex-col">
                        <span>{volunteer.email}</span>
                        <span className="text-gray-500 text-xs">{volunteer.phone}</span>
                      </div>
                    </td>
                    <td className="py-3 px-6">
                      <span className="bg-blue-100 text-blue-800 py-1 px-3 rounded-full text-xs">
                        {volunteer.title}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-center">
                      {formatDate(volunteer.createdAt)}
                    </td>
                    <td className="py-3 px-6 text-center">
                      <span className="bg-green-200 text-green-700 py-1 px-3 rounded-full text-xs font-bold">
                        Đã duyệt
                      </span>
                    </td>
                    <td className="py-3 px-6 text-center">
                      <button
                        onClick={() => handleRemoveVolunteer(volunteer.reg_id, volunteer.id)}
                        className="transform hover:text-red-500 hover:scale-110 transition-transform duration-300 text-gray-500 cursor-pointer"
                        title="Huỷ đăng ký"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="py-6 text-center text-gray-500">
                    Chưa có tình nguyện viên nào được duyệt.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer / Pagination (Placeholder) */}
        <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 text-right text-xs text-gray-500">
          Tổng số: {approvedVolunteers.length} tình nguyện viên
        </div>
      </div>
    </div>
  );
};

export default VolunteerManager;