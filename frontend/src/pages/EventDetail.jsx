import React, { useEffect, useState } from 'react';
import {
  Heart,
  MapPin,
  Calendar,
  Clock,
  Share2,
  Flag,
  CheckCircle2,
  ArrowLeft,
  Search,
  Bell,
  Send,
  User,
  LayoutDashboard,
  HelpCircle,
  LogOut,
  BadgeCheck
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';
import { useLocation } from 'react-router';
import RegistrationModal from '../components/Event/RegistrationModal';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import SocialMap from '../components/Maps.jsx';
import Navbar from '../components/Navbar.jsx';
import OrgRegister from '../components/Home/RegisterOrganisation.jsx';
import Loading from '../pages/Loading.jsx';
import ConfirmRemoveRegister from '../components/Event/ConfirmRemoveRegister.jsx';
import LocationPicker from '../components/Event/LocationPicker.jsx';

// --- MOCK DATA ---

const EVENT_DATA = {
  title: "Giải chạy: Bước chân Xanh 2024",
  coverImage: "https://images.unsplash.com/photo-1552674605-469523170d9e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
  organizer: {
    name: "Green Earth Vietnam",
    avatar: "https://api.dicebear.com/7.x/identicon/svg?seed=GreenEarth",
    followers: "12.5k"
  },
  date: "Chủ nhật, 01/12/2024",
  time: "05:30 AM - 11:00 AM",
  location: "Công viên Thống Nhất, Hà Nội",
  mapImage: "https://images.unsplash.com/photo-1524661135-423995f22d0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80", // Placeholder map
  description: `Tham gia giải chạy "Bước chân Xanh" để gây quỹ trồng 1.000 cây xanh cho rừng ngập mặn Cần Giờ. Đây là cơ hội tuyệt vời để rèn luyện sức khỏe, kết nối cộng đồng và đóng góp thực tế cho môi trường. 
  
  Toàn bộ số tiền quyên góp và vé tham gia sẽ được công khai minh bạch và chuyển trực tiếp vào quỹ trồng rừng.`,
  schedule: [
    { time: "05:00", activity: "Tập trung & Khởi động", detail: "Nhận BIB và gửi đồ tại quầy BTC." },
    { time: "05:30", activity: "Xuất phát cự ly 10km", detail: "Lộ trình vòng quanh hồ Bảy Mẫu." },
    { time: "06:00", activity: "Xuất phát cự ly 5km", detail: "Dành cho gia đình và trẻ em." },
    { time: "08:30", activity: "Trao giải & Tổng kết", detail: "Vinh danh các VĐV và công bố số tiền gây quỹ." },
    { time: "09:00", activity: "Hoạt động trồng cây", detail: "Tượng trưng tại vườn ươm công viên." }
  ],
  requirements: [
    "Mang theo bình nước cá nhân (BTC không phát chai nhựa).",
    "Giày chạy bộ phù hợp.",
    "Trang phục thoải mái, thấm hút mồ hôi."
  ],
  participants: {
    current: 85,
    target: 100,
    friends: [
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Bob"
    ]
  },
  comments: [
    { id: 1, user: "Minh Tú", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix", content: "Cho mình hỏi trẻ em 10 tuổi có tham gia được cự ly 5km không ạ?", time: "2 giờ trước", reply: 2 },
    { id: 2, user: "Green Earth Vietnam", avatar: "https://api.dicebear.com/7.x/identicon/svg?seed=GreenEarth", content: "Chào bạn, trẻ em trên 8 tuổi có thể tham gia dưới sự giám sát của phụ huynh nhé!", time: "1 giờ trước", isOrganizer: true },
  ]
};

// --- COMPONENTS ---
const EventDetailPage = () => {
  const [activeTab, setActiveTab] = useState('about');
  const [isRegistered, setIsRegistered] = useState(false);
  const [followers, setFollowers] = useState(0);
  // const [showModal, setShowModal] = useState(false);
  const location = useLocation();
  const CURRENT_USER = location.state?.currentUser;
  const event_id = location.state?.eventId;
  // const eventLocation = [10.795312129720898, 106.72212818296818];
  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [EVENT_INFO, setEventInfo] = useState(null); // Khởi tạo là null để dễ check loading

  useEffect(() => {
    const countFollowers = async () => {
      await axios.get('http://localhost:5001/profile/followers', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('jwt')}`
        }
      }).then((res) => {
        if (res.status === 200) {
          console.log("Followers count result", res.data.count);
          setFollowers(res.data.count);
        }
      }).catch((err) => {
        console.log(err);
      });
    }

    countFollowers();
  }, [followers]);

  const handleRegisterEvent = async (eventId) => {
    await axios.post('http://localhost:5001/event/detail/participant/new', { eventId }, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('jwt')}`
      }
    }).then((res) => {
      if (res.status === 200) {
        console.log("Event Registration successfully:", res.data);
        if (res.data.auto == true) {
          toast.success("Đăng ký tham gia thành công!");
          EVENT_INFO.participants = res.data.new_total;
        }
        else {
          toast.success("Yêu cầu tham gia thành công!");
        }
        setIsRegistered(true);
      }
    }).catch((err) => {
      toast.error("Yêu cầu tham gia thất bại. Vui lòng thử lại.");
      console.log(err);
    });
  };

  const handleCancelRegisterEvent = async (eventId) => {
    await axios.delete('http://localhost:5001/event/detail/participant/remove', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('jwt')}`
      },
      data: {
        ev_id: eventId
      }
    }).then((res) => {
      if (res.status === 200) {
        console.log("Successfully canceled registration", res.data);
        EVENT_INFO.participants = res.data.new_total;
        setIsRegistered(false);
        toast.success("Registration canceled success");
      }
    }).catch((err) => {
      console.log(err);
      toast.error("Registration canceled failed");
    });
  }

  useEffect(() => {
    const getEventInformation = async (eventId) => {
      try {
        await axios.get('http://localhost:5001/event/post/info', {
          params: {
            ev_id: eventId
          },
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwt')}`
          }
        }).then((res) => {
          if (res.status === 200) {
            console.log("Got event info successfully:", res.data.event_info);
            let rawData = res.data.event_info;
            // console.log("schedule length: ", rawData.schedule.length);
            // console.log("requirements length: ", rawData.requirements.length);
            let parsedRequirements = [];
            if (rawData.requirements.length > 0) {
              parsedRequirements = rawData.requirements.split('@#@#@');
            }
            console.log("requiresment ", parsedRequirements)
            rawData.requirements = parsedRequirements;
            setEventInfo(rawData);
            console.log("Event info after assign:", EVENT_INFO);
          }
        }).catch((err) => {
          console.log("error getting event info: ", err);
        })
      } catch (error) {
        console.log("Error getting event info: ", error);
      }
    }

    getEventInformation(event_id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event_id]);

  useEffect(() => {
    const check_event_already_registered = async (eventId) => {
      try {
        await axios.get('http://localhost:5001/event/detail/participant/check', {
          params: {
            ev_id: eventId
          },
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwt')}`
          }
        }).then((res) => {
          if (res.status === 200) {
            console.log("Got participant info successfully:", res.data.participant_info);
            if (res.data.participant_info == true) {
              setIsRegistered(true);
            }
          }
        }).catch((err) => {
          console.log("error getting participant info: ", err);
        })
      } catch (error) {
        console.log("Error getting participant info: ", error);
      }
    }
    check_event_already_registered(event_id);
  }, [event_id]);

  const reverseFormatDate = (date) => {
    if (!date) return;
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

  // eslint-disable-next-line no-unused-vars
  const reverseFormatTime = (time) => {
    const hours = time.substring(0, 2);
    const minutes = time.substring(2, 4);
    return `${hours}:${minutes}`;
  };

  const timeLeft = () => {
    //Get start date
    const event_start_date = EVENT_INFO.dateStart;
    const year = parseInt(event_start_date.slice(0, 4));      // 2026
    const month = parseInt(event_start_date.slice(4, 6)) - 1; // 01 -> 0 (Lưu ý: Tháng trong JS chạy từ 0-11)
    const day = parseInt(event_start_date.slice(6, 8));       // 20

    //Get start time
    const event_start_time = EVENT_INFO.timeStart;
    const hour = parseInt(event_start_time.slice(0, 2));      // 14
    const minute = parseInt(event_start_time.slice(2, 4));

    const event_day = new Date(year, month, day, hour, minute).getTime();

    //Get date and time now
    const today = Date.now();

    const time_left = event_day - today;

    // Hằng số quy đổi
    const ONE_SEC = 1000;
    const ONE_MIN = ONE_SEC * 60;
    const ONE_HOUR = ONE_MIN * 60;
    const ONE_DAY = ONE_HOUR * 24;

    // Tính toán (dùng Math.floor để làm tròn xuống)
    const days = Math.floor(time_left / ONE_DAY);
    const hours = Math.floor((time_left % ONE_DAY) / ONE_HOUR);
    const minutes = Math.floor((time_left % ONE_HOUR) / ONE_MIN);

    console.log(`Còn ${days} ngày, ${hours} giờ, ${minutes} phút`);

    return `${days} ngày : ${hours} giờ`;
  }

  const onConfirmCancel = () => {
    handleCancelRegisterEvent(event_id); // Gọi hàm huỷ của bạn
    setShowConfirmModal(false); // Đóng modal
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-10">
      <Toaster />
      <Navbar CURRENT_USER={CURRENT_USER} onOpenOrgRegister={() => { setIsOrgModalOpen(true) }} />
      <OrgRegister isOpen={isOrgModalOpen} onClose={() => setIsOrgModalOpen(false)} />
      {/* <RegistrationModal isOpen={showModal} onClose={() => setShowModal(false)} setIsRegistered={setIsRegistered} eventId={eventId}/> */}

      {!EVENT_INFO ? (
        <>
          <Loading />
        </>
      ) : (
        <>
          <div className="relative h-[300px] lg:h-[400px] bg-slate-900 group">
            <img src={EVENT_INFO.img_url} alt="Cover" className="w-full h-full object-cover opacity-60 group-hover:opacity-50 transition-opacity" />
            <div className="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>

            <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-4 pb-8 text-white">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-3 max-w-3xl">
                  <span className="inline-block px-3 py-1 bg-emerald-500 text-white text-xs font-bold rounded-full uppercase tracking-wide">
                    {EVENT_INFO.category}
                  </span>
                  <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">{EVENT_INFO.title}</h1>
                  <div className="flex flex-wrap items-center gap-4 text-slate-300 text-sm md:text-base">
                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-emerald-400" /> {reverseFormatDate(EVENT_INFO.dateStart)}</span>
                    <span className="hidden md:inline">•</span>
                    <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-emerald-400" /> Viet Nam</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button className="btn btn-circle btn-ghost bg-white/10 hover:bg-white/20 text-white border-none">
                    <Share2 className="w-5 h-5" />
                  </button>
                  <button className="btn btn-circle btn-ghost bg-white/10 hover:bg-white/20 text-white border-none">
                    <Heart className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* --- MAIN CONTENT --- */}
          <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* LEFT COLUMN: DETAILS */}
            <div className="lg:col-span-2 space-y-8">

              {/* Organizer Info */}
              <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="avatar">
                    <div className="w-12 h-12 rounded-full ring-2 ring-emerald-50">
                      <img src={EVENT_INFO.ava_url ? EVENT_INFO.ava_url : "https://api.dicebear.com/7.x/identicon/svg?seed=GreenEarth"} alt="org" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <h3 className="font-bold text-slate-800">
                        {EVENT_INFO.host_name}
                      </h3>
                      <div className="tooltip tooltip-right tooltip-primary" data-tip="Đối tác tin cậy">
                        <BadgeCheck className="w-5 h-6 text-blue-500 fill-blue-50 mt-0.5" />
                      </div>
                    </div>

                    <p className="text-xs text-slate-500">{followers} người theo dõi</p>
                  </div>
                </div>
              </div>

              {/* Tabs Navigation */}
              <div className="border-b border-slate-200">
                <div className="flex gap-6 overflow-x-auto">
                  <button
                    onClick={() => setActiveTab('about')}
                    className={`pb-3 text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${activeTab === 'about' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-emerald-600'}`}
                  >
                    Giới thiệu chung
                  </button>
                  {/* <button
                      onClick={() => setActiveTab('discussion')}
                      className={`pb-3 text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${activeTab === 'discussion' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-emerald-600'}`}
                    >
                      Thảo luận (12)
                    </button> */}
                </div>
              </div>

              {/* Tab Content */}
              {activeTab === 'about' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
                  {/* Description */}
                  <div className="prose prose-emerald max-w-none text-slate-600">
                    <p className="whitespace-pre-line leading-relaxed">{EVENT_INFO.description}</p>
                  </div>

                  {/* Schedule Timeline */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <Clock className="w-5 h-5 text-emerald-600" /> Lịch trình sự kiện
                    </h3>
                    {EVENT_INFO.schedule && EVENT_INFO.schedule.length > 1 ? (
                      <ol className="relative border-l border-emerald-100 ml-2 space-y-6">
                        {EVENT_INFO.schedule.map((item, idx) => (
                          <li key={idx} className="ml-6">
                            <span className="absolute flex items-center justify-center w-4 h-4 bg-emerald-500 rounded-full -left-2 ring-4 ring-white"></span>
                            <time className="block mb-1 text-sm font-normal leading-none text-emerald-600 font-mono">{item.time}</time>
                            <h3 className="text-base font-semibold text-slate-900">{item.activity}</h3>
                            <p className="text-sm font-normal text-slate-500">{item.detail}</p>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <>
                        <ol className="relative border-l border-emerald-100 ml-2 space-y-6">
                          <p className="w-full mb-2 ml-5">Ban tổ chức chưa cập nhập lịch trình hoạt động</p>
                          <p className="w-full ml-5">Ban tổ chức sẽ thông báo sau</p>
                        </ol>
                      </>
                    )}
                  </div>

                  {/* Requirements */}
                  <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                    <h3 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5" /> Yêu cầu tham gia
                    </h3>
                    {EVENT_INFO.requirements && EVENT_INFO.requirements.length > 0 ? (
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {EVENT_INFO.requirements.map((req, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-emerald-800 text-sm">
                            <div className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></div>
                            {req}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <>
                        <ol className="relative border-l border-emerald-100 ml-2 space-y-6">
                          <p className="w-full mb-2 ml-5">Ban tổ chức chưa cập nhập yêu cầu tham gia</p>
                          <p className="w-full ml-5">Ban tổ chức sẽ thông báo sau</p>
                        </ol>
                      </>
                    )}
                  </div>

                  {/* Map Placeholder */}
                  <div>
                    <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-emerald-600" /> Địa điểm
                    </h3>
                    <p className='mb-3 ml-7'>{EVENT_INFO.location}</p>
                    <div className="mt-4">
                      {/* <SocialMap position={eventLocation} popupText="Meeting Point: The Red Bridge" /> */}
                      <LocationPicker
                        inputValue={[EVENT_INFO.lat, EVENT_INFO.lng]}
                        onLocationSelect={() => { }}
                        isReadOnly={true} />
                    </div>
                    <div className='text-sm text-slate-400 w-full h-full flex justify-end'>
                      <span>*Gợi ý: cho phép truy cập vị trí để xem chỉ đường chính xác hơn</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'discussion' && (
                <div className="animate-in fade-in slide-in-from-bottom-2">
                  {/* Input */}
                  <div className="flex gap-4 mb-8">
                    <div className="avatar">
                      <div className="w-10 rounded-full">
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="me" />
                      </div>
                    </div>
                    <div className="flex-1 relative">
                      <input type="text" placeholder="Đặt câu hỏi cho BTC..." className="input input-bordered w-full pr-12 bg-slate-50 focus:bg-white" />
                      <button className="absolute right-2 top-2 btn btn-ghost btn-sm btn-circle text-emerald-600">
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* List */}
                  <div className="space-y-6">
                    {EVENT_DATA.comments.map(comment => (
                      <div key={comment.id} className={`flex gap-3 ${comment.reply ? 'pl-12 border-l-2 border-slate-100' : ''}`}>
                        <div className="avatar">
                          <div className="w-10 rounded-full">
                            <img src={comment.avatar} alt="user" />
                          </div>
                        </div>
                        <div className="flex-1 bg-slate-50 p-3 rounded-2xl rounded-tl-none">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-sm text-slate-800">{comment.user}</span>
                            {comment.isOrganizer && <span className="badge badge-success badge-xs text-white">BTC</span>}
                            <span className="text-xs text-slate-400">• {comment.time}</span>
                          </div>
                          <p className="text-sm text-slate-600">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: STICKY SIDEBAR */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-5">

                {/* ACTION CARD */}
                <div className="bg-white rounded-2xl p-6 shadow-xl border border-emerald-100 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-100 rounded-full blur-3xl -mr-10 -mt-10"></div>

                  <div className="mb-5">
                    <div className="text-sm text-slate-500 mb-3">Thời gian còn lại</div>
                    <div className="text-3xl font-bold text-emerald-600 font-mono">{timeLeft()}</div>
                  </div>

                  {/* Progress */}
                  {EVENT_INFO.capacity && parseInt(EVENT_INFO.capacity) > 0 && (
                    <div className="mb-6">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-600">Đã đăng ký</span>
                        <span className="font-bold text-slate-800">{EVENT_INFO.participants}/{EVENT_INFO.capacity}</span>
                      </div>
                      <progress className="progress progress-success w-full h-2"
                        value={EVENT_INFO.capacity > 0 ? Math.round((parseFloat(EVENT_INFO.participants) / parseFloat(EVENT_INFO.capacity)) * 100) : 0}
                        max="100"></progress>
                      <p className="text-xs text-slate-400 mt-2 text-center">{EVENT_INFO.capacity - EVENT_INFO.participants} suất đăng ký còn lại!</p>
                    </div>
                  )}

                  {isRegistered ? (
                    <>
                      <button
                        onClick={() => setShowConfirmModal(true)}
                        className="btn w-full bg-slate-100 text-slate-500 border-none cursor-default no-animation">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-2" /> Đã đăng ký
                      </button>

                      {showConfirmModal && (
                        <ConfirmRemoveRegister onConfirmCancel={onConfirmCancel} setShowConfirmModal={setShowConfirmModal} />
                      )}
                    </>
                  ) : (
                    <button
                      onClick={() => handleRegisterEvent(event_id)}
                      className="btn w-full bg-emerald-600 hover:bg-emerald-700 text-white border-none shadow-lg shadow-emerald-200 hover:shadow-emerald-300 transition-all text-lg h-12"
                    >
                      Đăng ký ngay
                    </button>
                  )}
                </div>

                {/* FRIENDS LIST */}
                {/* <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  <h3 className="font-bold text-sm text-slate-800 mb-4 flex items-center justify-between">
                    Bạn bè tham gia
                    <span className="badge badge-ghost text-xs">3 người</span>
                  </h3>
                  <div className="flex items-center -space-x-2 overflow-hidden mb-3">
                    {EVENT_DATA.participants.friends.map((img, i) => (
                      <div key={i} className="inline-block h-10 w-10 rounded-full ring-2 ring-white">
                        <img src={img} alt="friend" className="h-full w-full rounded-full object-cover" />
                      </div>
                    ))}
                    <div className="flex h-10 w-10 items-center justify-center rounded-full ring-2 ring-white bg-slate-100 text-xs font-bold text-slate-500">
                      +82
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">
                    <span className="font-bold text-slate-700">Tuấn Anh</span> và 2 người bạn khác cũng sẽ tham gia sự kiện này.
                  </p>
                </div> */}

                {/* REPORT BUTTON */}
                <div className="text-center">
                  <button className="text-xs text-slate-400 hover:text-red-500 flex items-center justify-center gap-1 mx-auto transition-colors">
                    <Flag className="w-3 h-3" /> Báo cáo sự kiện xấu
                  </button>
                </div>

              </div>
            </div>

          </div>
        </>
      )}
      {/* --- HERO SECTION --- */}

    </div>
  );
};

export default EventDetailPage;