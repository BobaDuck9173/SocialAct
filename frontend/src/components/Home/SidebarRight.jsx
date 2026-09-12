import React from 'react'
import { Calendar, Clock, MapPin, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useNavigate } from 'react-router';

const SidebarRight = ({events, CURRENT_USER, isOrg, org_id}) => {
  const navigate = useNavigate();
  const handleViewAll = () => {
    // Xử lý chuyển trang ở đây (Requirement 2)
    
  };

  const reverseFormatDate = (date) => {
    const year = date.substring(0, 4);
    const month = date.substring(4, 6);
    const day = date.substring(6, 8);

    //Năm - tháng - ngày
    const formattedDate = `${year}-${month}-${day}`;

    // Thứ, ngày/tháng/năm
    const formatDaysInWeek = format(new Date(formattedDate), "EEEE, dd/MM/yyyy", {
      locale: vi
    });

    //Viết hoa chữ cái đầu (thứ -> Thứ)
    const result = formatDaysInWeek.charAt(0).toUpperCase() + formatDaysInWeek.slice(1);

    return result;
  };

  const reverseFormatTime = (time) => {
    const hours = time.substring(0, 2);
    const minutes = time.substring(2, 4);
    return `${hours}:${minutes}`;
  };

  return (
    <div className="hidden lg:block col-span-1 space-y-6 ">
      <div className='sticky top-24'>
        {/* Container chính của Widget Sự kiện */}
        {/* Tiêu đề Widget */}
        <div className="relative z-10 mb-4 flex justify-between items-end shrink-0">
          <div>
            <h3 className="font-bold text-slate-700 text-3xl">Sự kiện nổi bật</h3>
            <p className="text-slate-700 text-2xs mt-1">Các hoạt động sắp diễn ra</p>
          </div>
        </div>

        {/* Danh sách 3 sự kiện */}
        <div className="space-y-3 relative z-10 overflow-y-auto pr-1">
          {events.map((event) => (
            <div
              onClick={() => navigate('/event/detail', { state: { currentUser: CURRENT_USER, eventId:  event.eventId} })}
              key={event._id}
              className="group cursor-pointer rounded-2xl">
              {/* 1. Banner (Scale nhỏ xuống - chiều cao cố định) */}
              <div className="h-32 overflow-hidden relative rounded-3xl">
                <img
                  src={event.banner}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
                {/* Lớp phủ nhẹ để tách biệt hình và nền text bên dưới nếu cần */}
              </div>

              {/* Nội dung bên dưới banner */}
              <div className="p-3">
                {/* 2. Thời gian */}
                <div className="flex items-center text-slate-500 text-xs font-black mb-0.5">
                  {reverseFormatDate(event.date)} <pre> </pre> {reverseFormatTime(event.time)}
                </div>

                {/* 3. Title */}
                <h4 className="font-bold text-slate-700 text-xl leading-tight mb-1" title={event.title}>
                  {event.title}
                </h4>

                {/* 4. Tổ chức bởi */}
                <p className="text-slate-500 text-xs">
                  Tổ chức bởi: <span className="font-semibold text-emerald-600">{event.host_name}</span>
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Nút xem thêm */}
        <div className="mt-1 flex justify-end z-10 shrink-0 right-0">
          <button
            onClick={handleViewAll}
            className="w-half text-indigo-600 font-semibold py-2.5 px-4 rounded-xl cursor-pointer active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 group"
          >
            <span
              onClick={() => {navigate('/events', { state: { currentUser: CURRENT_USER, isOrg, org_id} })}}
            >Xem tất cả sự kiện</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </div>

    </div>
  )
}

export default SidebarRight
