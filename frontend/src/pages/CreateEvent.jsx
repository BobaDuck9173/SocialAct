import React, { useState, useRef, useEffect } from 'react';
import {
  Image as ImageIcon, Calendar, MapPin, Clock, List, Plus, Trash2,
  CheckCircle2, ArrowRight, ArrowLeft, UploadCloud,
  Info, Wand2, ShieldCheck, FileCheck, X, PlayCircle
} from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import axios from 'axios';
import LocationPicker from '../components/Event/LocationPicker.jsx';

const STEPS = [
  { id: 1, title: "Tổng quan", icon: Info },
  { id: 2, title: "Thời gian & Địa điểm", icon: Calendar },
  { id: 3, title: "Lịch trình (Tùy chọn)", icon: List },
  { id: 4, title: "Pháp lý & Xác thực", icon: ShieldCheck },
];

const ACTIVITY_TEMPLATES = {
  social_welfare: {
    label: "San sẻ yêu thương (Cơm 0đ, Quà tặng, Cứu trợ...)",
    schedule: [
      { time: '07:30', activity: 'Tập trung & Chuẩn bị', detail: 'Điểm danh tình nguyện viên, sắp xếp quà/suất ăn' },
      { time: '08:30', activity: 'Lên đường / Phân phát', detail: 'Trao tận tay bà con hoặc đến điểm tập kết' },
      { time: '11:00', activity: 'Thu dọn & Ra về', detail: 'Dọn dẹp vệ sinh khu vực và họp rút kinh nghiệm nhanh' }
    ],
    requirements: ['Luôn mỉm cười, thái độ tôn trọng', 'Ăn mặc lịch sự, gọn gàng', 'Nghe theo sự sắp xếp của trưởng nhóm']
  },
  volunteer: {
    label: "San sẻ yêu thương (Cơm 0đ, Quà tặng, Cứu trợ...)",
    schedule: [
      { time: '07:30', activity: 'Tập trung & Chuẩn bị', detail: 'Điểm danh tình nguyện viên, sắp xếp quà/suất ăn' },
      { time: '08:30', activity: 'Lên đường / Phân phát', detail: 'Trao tận tay bà con hoặc đến điểm tập kết' },
      { time: '11:00', activity: 'Thu dọn & Ra về', detail: 'Dọn dẹp vệ sinh khu vực và họp rút kinh nghiệm nhanh' }
    ],
    requirements: ['Luôn mỉm cười, thái độ tôn trọng', 'Ăn mặc lịch sự, gọn gàng', 'Nghe theo sự sắp xếp của trưởng nhóm']
  },
  education: {
    label: "Dạy chữ & Chữa bệnh (Lớp học, Khám thuốc, Hiến máu...)",
    schedule: [
      { time: '07:00', activity: 'Kê bàn ghế / Dụng cụ', detail: 'Chuẩn bị không gian lớp học hoặc khu vực khám' },
      { time: '08:00', activity: 'Bắt đầu làm việc', detail: 'Dạy học cho các em hoặc khám bệnh/lấy máu' },
      { time: '11:30', activity: 'Nghỉ trưa & Trò chuyện', detail: 'Ăn trưa cùng người dân/học sinh để gắn kết' }
    ],
    requirements: ['Có kiến thức chuyên môn (nếu cần)', 'Kiên nhẫn, nhẹ nhàng với các em/bệnh nhân', 'Giữ vệ sinh chung']
  },
  environment: {
    label: "Sống Xanh & Yêu động vật (Nhặt rác, Trồng cây, Cứu hộ...)",
    schedule: [
      { time: '06:30', activity: 'Nhận đồ bảo hộ', detail: 'Phát găng tay, kẹp rác, túi đựng cho mọi người' },
      { time: '07:00', activity: 'Hành động ngay', detail: 'Bắt tay vào dọn dẹp, trồng cây hoặc chăm sóc thú cưng' },
      { time: '10:00', activity: 'Gom rác / Tổng kết', detail: 'Tập kết rác đúng nơi quy định, rửa tay sạch sẽ' }
    ],
    requirements: ['Sức khỏe tốt, không ngại lấm bẩn', 'Mang giày kín ngón để an toàn', 'Yêu thiên nhiên']
  },
  culture: {
    label: "Giao lưu & Gây quỹ (Giải chạy, Xây nhà, Văn nghệ...)",
    schedule: [
      { time: '05:00', activity: 'Check-in đón khách', detail: 'Đón tiếp người tham gia, phát số báo danh/vé' },
      { time: '06:00', activity: 'Khai mạc tưng bừng', detail: 'Bắt đầu chương trình chính (chạy/biểu diễn/khởi công)' },
      { time: '09:00', activity: 'Trao giải & Cảm ơn', detail: 'Vinh danh người tham gia và công bố số tiền gây quỹ' }
    ],
    requirements: ['Tuân thủ luật chơi/quy định', 'Giữ trật tự và cổ vũ văn minh', 'Hòa đồng, nhiệt huyết']
  },
  other: {
    label: "Hoạt động khác",
    schedule: [
      { time: '08:00', activity: 'Tập trung', detail: 'Điểm danh và phổ biến nội dung công việc' },
      { time: '08:30', activity: 'Triển khai', detail: 'Thực hiện các hạng mục theo phân công' },
      { time: '11:00', activity: 'Tổng kết', detail: 'Đánh giá kết quả và dọn dẹp' }
    ],
    requirements: ['Tuân thủ quy định của BTC', 'Đúng giờ', 'Trách nhiệm']
  }
};

// Nhận props isOpen và onClose để điều khiển Modal
const CreateEventPage = ({ isOpen, onClose, CURRENT_USER }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null); // Ref để điều khiển input file ẩn
  const [mediaFiles, setMediaFiles] = useState([]); // State lưu ảnh/video
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  const [isPosting, setIsPosting] = useState(false);

  const [formData, setFormData] = useState({
    // Step 1
    title: '',
    description: '',
    category: 'social_welfare',
    coverImage: null, //bann_url
    organizerType: CURRENT_USER.role, //host_by
    organizerName: CURRENT_USER.uname, //org_id
    // Step 2
    startDate: '', //date_from
    startTime: '', //time_from
    endDate: '', //date_to
    endTime: '',  //time_to
    locationName: '', //location
    lat: '',
    lng: '',
    // Step 3
    schedule: [{ time: '', activity: '', detail: '' }],
    requirements: [''],
    // Step 4
    participantLimit: 0, //capacity
    contactName: '',
    contactPhone: '',
    transparencyLink: '',
    commitment: false,
    approveRegister: false
  });

  useEffect(() => {
    if (CURRENT_USER) {
      setFormData(prev => ({
        ...prev,
        // Cập nhật lại 2 trường này khi CURRENT_USER đã tải xong
        organizerType: CURRENT_USER.role || 2, // Gán giá trị mặc định nếu null (vd: 2 là cá nhân)
        organizerName: CURRENT_USER.uname || ''
      }));
    }
  }, [CURRENT_USER]);

  // Callback nhận dữ liệu từ LocationPicker
  const handleLocationSelect = ({ address, lat, lng }) => {
    console.log("Vị trí đã chọn:", address);
    console.log("lat: ", lat);
    console.log("lng: ", lng);
    setFormData(prev => ({
      ...prev,
      locationName: address, // Input sẽ tự động đổi text
      lat: lat,
      lng: lng
    }));
  };

  const currentTemplate = ACTIVITY_TEMPLATES[formData.category];

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleOrganizerTypeChange = (type) => {
    let newName = '';
    if (type === 'personal') newName = 'Minh Tú';
    else newName = '';
    setFormData(prev => ({ ...prev, organizerType: type, organizerName: newName }));
  };

  const applyTemplate = () => {
    if (currentTemplate) {
      setFormData(prev => ({
        ...prev,
        schedule: currentTemplate.schedule,
        requirements: currentTemplate.requirements
      }));
      toast.success(`Đã áp dụng mẫu: ${currentTemplate.label.split('(')[0]}`);
    }
  };

  const handleAddScheduleItem = () => {
    setFormData(prev => ({ ...prev, schedule: [...prev.schedule, { time: '', activity: '', detail: '' }] }));
  };
  const handleRemoveScheduleItem = (index) => {
    const newSchedule = formData.schedule.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, schedule: newSchedule }));
  };
  const handleScheduleChange = (index, field, value) => {
    const newSchedule = [...formData.schedule];
    newSchedule[index][field] = value;
    setFormData(prev => ({ ...prev, schedule: newSchedule }));
  };
  const handleAddRequirement = () => {
    setFormData(prev => ({ ...prev, requirements: [...prev.requirements, ''] }));
  };
  const handleRemoveRequirement = (index) => {
    const newReqs = formData.requirements.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, requirements: newReqs }));
  };
  const handleRequirementChange = (index, value) => {
    const newReqs = [...formData.requirements];
    newReqs[index] = value;
    setFormData(prev => ({ ...prev, requirements: newReqs }));
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!formData.title) return toast.error("Vui lòng nhập tên sự kiện");
      if (formData.organizerType !== 'personal' && !formData.organizerName) return toast.error("Vui lòng nhập tên Nhóm hoặc Tổ chức");
    }
    if (currentStep < 4) setCurrentStep(prev => prev + 1);
  };

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    if (!formData.contactName || !formData.contactPhone) return toast.error("Vui lòng nhập thông tin liên hệ.");
    // if (formData.organizerType === 'organization' && !formData.licenseFile) return toast.error("Tổ chức/Doanh nghiệp cần tải lên giấy phép.");
    if (!formData.commitment) return toast.error("Bạn cần đồng ý với cam kết minh bạch.");

    const submitData = new FormData();

    // 2. Append dữ liệu chữ (formData object)
    // Lưu ý: FormData chỉ nhận string, nên phải stringify object formData
    submitData.append('formData', JSON.stringify(formData));

    // 3. Append file (Lặp qua mảng file để append từng cái)
    if (mediaFiles && mediaFiles.length > 0) {
      mediaFiles.forEach((item) => {
        // Lưu ý: item.file phải là File object thực sự (từ input type=file)
        submitData.append('media', item.file);
      });
    }

    setIsLoading(true);
    console.log("Submitting event with data:", formData);
    await axios.post('http://localhost:5001/event/new', submitData, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('jwt')}`
      }
    }).then((res) => {
      if (res.status === 201) {
        console.log("Event created successfully:", res.data);
        toast.success("Tạo sự kiện thành công!");
        onClose();
      }
    }).catch((err) => {
      toast.error("Tạo sự kiện thất bại. Vui lòng thử lại.");
      console.log(err);
    }).finally(() => {
      setIsLoading(false);
    });
  };

  // Xử lý khi chọn file
  const handleFileSelect = (e) => {
    if (mediaFiles.length > 0) {
      removeMedia(); // Chỉ giữ lại file mới nhất
    }
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      const validFiles = [];
      // eslint-disable-next-line no-unused-vars
      let hasError = false;

      files.forEach(file => {
        // Kiểm tra kích thước file
        if (file.size > MAX_FILE_SIZE) {
          toast.error(`File "${file.name}" quá lớn! (Tối đa 10MB)`);
          hasError = true;
        } else {
          validFiles.push(file);
        }
      });

      if (validFiles.length > 0) {
        // Tạo URL preview cho file hợp lệ
        const newMedia = validFiles.map(file => ({
          file,
          url: URL.createObjectURL(file),
          type: file.type.startsWith('video/') ? 'video' : 'image'
        }));

        setMediaFiles(newMedia);
      }

      setIsPosting(true);

      // Reset input để có thể chọn lại cùng 1 file nếu muốn
      e.target.value = null;
    }
  };

  // Xử lý xóa file
  const removeMedia = () => {
    const newFiles = [];
    URL.revokeObjectURL(mediaFiles.url); // Dọn dẹp bộ nhớ
    setIsPosting(false);
    setMediaFiles(newFiles);
  };

  // Logic render điều kiện
  if (!isOpen) return null;

  return (
    // LỚP PHỦ NGOÀI (Overlay) - Làm mờ background
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        className="hidden"
        accept="image/*"
      />

      <div className="fixed inset-0 z-9999 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
        <Toaster />

        {/* CONTAINER CHÍNH CỦA MODAL */}
        <div className="bg-slate-50 w-full max-w-5xl h-[97vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col relative">

          {/* Header của Modal */}
          <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
            <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Plus className="w-6 h-6 text-emerald-600" />
              Tạo sự kiện mới
            </h1>
            <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle text-slate-500 hover:bg-slate-100">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Nội dung chính (Scrollable) */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8">

            {/* Progress Steps */}
            <div className="flex justify-between mb-8 max-w-3xl mx-auto relative">
              <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -z-10 transform -translate-y-1/2 rounded-full"></div>
              {STEPS.map((step) => {
                const isActive = step.id === currentStep;
                const isCompleted = step.id < currentStep;
                return (
                  <div key={step.id} className="flex flex-col items-center bg-slate-50 px-2">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 border-4 ${isActive ? 'bg-emerald-600 border-emerald-100 text-white shadow-lg' : isCompleted ? 'bg-emerald-100 border-white text-emerald-600' : 'bg-slate-200 border-white text-slate-400'}`}>
                      <step.icon className="w-5 h-5" />
                    </div>
                    <span className={`text-xs font-bold mt-2 ${isActive ? 'text-emerald-700' : 'text-slate-400'}`}>{step.title}</span>
                  </div>
                )
              })}
            </div>

            {/* FORM CONTENT */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">

              {/* STEP 1 */}
              {currentStep === 1 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">

                  <div className="form-control">
                    <label className="label font-bold text-slate-700">Ảnh bìa sự kiện</label>
                    <div
                      onClick={() => {
                        if (!isPosting) {
                          fileInputRef.current?.click();
                        }
                      }}
                      // Thay đổi class động dựa vào việc có file hay chưa
                      className={`
        rounded-xl transition-all cursor-pointer group
        ${mediaFiles.length > 0
                          ? 'relative w-full h-64 p-0 overflow-hidden border border-slate-200 bg-slate-100' // Style khi có ảnh (Full box)
                          : 'border-2 border-dashed border-slate-300 p-8 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 hover:border-emerald-400 hover:text-emerald-600' // Style khi chưa có ảnh
                        }
      `}
                    >
                      {/* TRƯỜNG HỢP 1: CHƯA CÓ ẢNH (Hiển thị icon upload) */}
                      {mediaFiles.length === 0 && (
                        <>
                          <UploadCloud className="w-12 h-12 mb-3" />
                          <p className="font-medium">Click để tải ảnh lên</p>
                        </>
                      )}

                      {/* TRƯỜNG HỢP 2: ĐÃ CÓ ẢNH (Hiển thị ảnh full box) */}
                      {mediaFiles.length > 0 && (
                        <>
                          {/* Hiển thị file đầu tiên làm ảnh bìa */}
                          {mediaFiles[0].type === 'image' ? (
                            <img
                              src={mediaFiles[0].url}
                              alt="preview"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-black">
                              <video src={mediaFiles[0].url} className="w-full h-full object-cover opacity-80" />
                              <PlayCircle className="w-12 h-12 text-white absolute z-10" />
                            </div>
                          )}

                          {/* Lớp phủ hover để báo hiệu có thể click thay đổi */}
                          <div
                            onClick={(e) => {
                              e.stopPropagation(); // Ngăn sự kiện click lan ra div cha (tránh mở cửa sổ upload)
                              fileInputRef.current?.click();
                            }}
                            className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                            <p className="text-white font-medium opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all">
                              Click để thay đổi
                            </p>
                          </div>

                          {/* Nút xóa ảnh */}
                          {isPosting && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation(); // Ngăn sự kiện click lan ra div cha (tránh mở cửa sổ upload)
                                removeMedia();
                              }}
                              className="absolute top-3 right-3 bg-white/80 hover:bg-red-500 hover:text-white text-slate-600 p-2 rounded-full shadow-sm transition-all z-20 cursor-pointer"
                              title="Xóa ảnh"
                            >
                              <X size={18} />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <div className="form-control ">
                    <label className="label font-bold text-slate-700 mb-2">Tên sự kiện <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      placeholder="VD: Giải chạy Mùa Hè Xanh 2024"
                      className="input input-bordered outline-0 hover:border-emerald-500 focus:border-emerald-500 w-full text-lg font-semibold bg-white"
                      name="title"
                      value={formData.title}
                      onChange={(e) => handleChange('title', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="form-control">
                      <label className="label font-bold text-slate-700 mb-2">Hình thức hoạt động</label>
                      <select
                        className="select select-bordered w-full font-medium text-slate-700 bg-white outline-0 hover:border-emerald-500"
                        value={formData.category}
                        onChange={(e) => handleChange('category', e.target.value)}>
                        <option className="hover:bg-slate-100" value="social_welfare">❤️ Từ thiện</option>
                        <option className="hover:bg-slate-100" value="volunteer">📚 Tình nguyện</option>
                        <option className="hover:bg-slate-100" value="education">🌿 Giáo dục</option>
                        <option className="hover:bg-slate-100" value="culture">🏃 Văn hoá</option>
                        <option className="hover:bg-slate-100" value="environment">🏃 Môi trường</option>
                        <option className="hover:bg-slate-100" value="other">✨ Hoạt động khác</option>
                      </select>
                    </div>
                    <div className="form-control">
                      <label className="label font-bold text-slate-700 mb-2">Đơn vị tổ chức</label>
                      <div className="flex gap-2 mb-2">
                        <select
                          className="select select-bordered flex-1 bg-white outline-0 text-black hover:border-emerald-500"
                          value={formData.organizerType}
                          onChange={(e) => {
                            const val = e.target.value;
                            handleOrganizerTypeChange(isNaN(val) ? val : Number(val));
                          }}
                          disabled={true}
                        >
                          <option className="hover:bg-slate-100" value={2}>👤 Cá nhân</option>
                          <option className="hover:bg-slate-100" value={6}>👥 Nhóm / CLB</option>
                          <option className="hover:bg-slate-100" value={5}>🏢 Tổ chức / DN</option>
                        </select>
                      </div>
                      <input type="text"
                        placeholder="Nhập tên..."
                        className={`input input-bordered w-full outline-0 text-black bg-white border-emerald-600`}
                        value={formData.organizerName}
                        onChange={(e) => {
                          handleChange('organizerName', e.target.value);
                        }}
                        disabled={true} />
                    </div>
                  </div>
                  <div className="form-control">
                    <label className="label font-bold text-slate-700 mb-2">Mô tả chi tiết</label>
                    <textarea className="textarea textarea-bordered w-full outline-0 hover:border-emerald-500 focus:border-emerald-500 bg-white" placeholder="Chia sẻ mục đích, ý nghĩa..." value={formData.description} onChange={(e) => handleChange('description', e.target.value)}></textarea>
                  </div>
                </div>
              )}

              {/* STEP 2 */}
              {currentStep === 2 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="font-bold text-emerald-700 flex items-center gap-2"><Clock className="w-4 h-4" /> Bắt đầu</h3>
                      <div className="flex gap-2">
                        <input type="date"
                          onClick={(e) => e.target.showPicker && e.target.showPicker()}
                          className="input input-bordered w-full bg-white hover:border-emerald-600 focus:border-emerald-600 outline-0 cursor-pointer  
                          [&::-webkit-calendar-picker-indicator]:cursor-pointer
                          [&::-webkit-calendar-picker-indicator]:w-4
                          [&::-webkit-calendar-picker-indicator]:h-4
                          [&::-webkit-calendar-picker-indicator]:filter-[grayscale(1)_brightness(0)]"
                          value={formData.startDate}
                          onChange={(e) => handleChange('startDate', e.target.value)} />
                        <input type="time"
                          onClick={(e) => e.target.showPicker && e.target.showPicker()}
                          className="input input-bordered w-full bg-white hover:border-emerald-600 focus:border-emerald-600 outline-0 cursor-pointer  
                          [&::-webkit-calendar-picker-indicator]:cursor-pointer
                          [&::-webkit-calendar-picker-indicator]:w-4
                          [&::-webkit-calendar-picker-indicator]:h-4
                          [&::-webkit-calendar-picker-indicator]:filter-[grayscale(1)_brightness(0)]"
                          value={formData.startTime}
                          onChange={(e) => handleChange('startTime', e.target.value)} />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h3 className="font-bold text-orange-600 flex items-center gap-2"><Clock className="w-4 h-4" /> Kết thúc</h3>
                      <div className="flex gap-2">
                        <input type="date"
                          onClick={(e) => e.target.showPicker && e.target.showPicker()}
                          className="input input-bordered w-full bg-white hover:border-emerald-600 focus:border-emerald-600 outline-0 cursor-pointer  
                          [&::-webkit-calendar-picker-indicator]:cursor-pointer
                          [&::-webkit-calendar-picker-indicator]:w-4
                          [&::-webkit-calendar-picker-indicator]:h-4
                          [&::-webkit-calendar-picker-indicator]:filter-[grayscale(1)_brightness(0)]"
                          value={formData.endDate}
                          onChange={(e) => handleChange('endDate', e.target.value)} />
                        <input type="time"
                          onClick={(e) => e.target.showPicker && e.target.showPicker()}
                          className="input input-bordered w-full bg-white hover:border-emerald-600 focus:border-emerald-600 outline-0 cursor-pointer  
                          [&::-webkit-calendar-picker-indicator]:cursor-pointer
                          [&::-webkit-calendar-picker-indicator]:w-4
                          [&::-webkit-calendar-picker-indicator]:h-4
                          [&::-webkit-calendar-picker-indicator]:filter-[grayscale(1)_brightness(0)]"
                          value={formData.endTime}
                          onChange={(e) => handleChange('endTime', e.target.value)} />
                      </div>
                    </div>
                  </div>
                  <div className="form-control">
                    <label className="label font-bold text-slate-700 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-emerald-600" /> Địa điểm tổ chức
                    </label>
                    <input
                      type="text"
                      placeholder="VD: 1xx Đường ABC, Phường XYZ, Quận 1, TP.HCM"
                      className="input input-bordered w-full my-3 bg-white hover:border-emerald-600 focus:border-emerald-600 outline-0"
                      value={formData.locationName}
                      onChange={(e) => handleChange('locationName', e.target.value)}
                    />

                    {/* LOCATION PICKER (Chỉ hiển thị map & xử lý logic toạ độ) */}
                    {/* Truyền value từ cha xuống con thông qua prop inputValue */}
                    <LocationPicker
                      inputValue={formData.locationName}
                      onLocationSelect={handleLocationSelect}
                    />
                  </div>
                </div>
              )}

              {/* STEP 3 */}
              {currentStep === 3 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="alert bg-emerald-50 border-emerald-100 flex justify-between items-center p-3">
                    <div className="flex gap-3 items-center">
                      <div className="bg-white p-2 rounded-full shadow-sm text-emerald-600"><Wand2 className="w-4 h-4" /></div>
                      <div><p className="text-xs text-emerald-600">Dữ liệu mẫu: <strong>{currentTemplate ? currentTemplate.label.split('(')[0] : '...'}</strong></p></div>
                    </div>
                    <button onClick={applyTemplate} className="btn btn-xs bg-emerald-600 border-none text-white">Áp dụng mẫu</button>
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="font-bold text-slate-700">Lịch trình</label>
                      <button onClick={handleAddScheduleItem} className="btn btn-xs btn-ghost text-emerald-600 gap-1"><Plus className="w-3 h-3" /> Thêm</button>
                    </div>
                    {formData.schedule.map((item, index) => (
                      <div key={index} className="flex gap-2 items-start mb-2">
                        <div className="pt-2 text-xs font-bold text-emerald-600 w-4">{index + 1}</div>
                        <div className="flex-1 grid grid-cols-3 gap-2">
                          <input type="time"
                            onClick={(e) => e.target.showPicker && e.target.showPicker()}
                            className="input input-sm input-bordered bg-white hover:border-emerald-600 focus:border-emerald-600 outline-0 cursor-pointer  
                            [&::-webkit-calendar-picker-indicator]:cursor-pointer
                            [&::-webkit-calendar-picker-indicator]:w-4
                            [&::-webkit-calendar-picker-indicator]:h-4
                            [&::-webkit-calendar-picker-indicator]:filter-[grayscale(1)_brightness(0)]"
                            value={item.time}
                            onChange={(e) => handleScheduleChange(index, 'time', e.target.value)} />
                          <input type="text"
                            placeholder="Hoạt động"
                            className="input input-sm input-bordered col-span-2 bg-white hover:border-emerald-600 focus:border-emerald-600 outline-0"
                            value={item.activity}
                            onChange={(e) => handleScheduleChange(index, 'activity', e.target.value)} />
                          <input type="text"
                            placeholder="Chi tiết"
                            className="input input-sm input-bordered col-span-3 bg-white hover:border-emerald-600 focus:border-emerald-600 outline-0"
                            value={item.detail}
                            onChange={(e) => handleScheduleChange(index, 'detail', e.target.value)} />
                        </div>
                        <button onClick={() => handleRemoveScheduleItem(index)} className="btn btn-ghost btn-xs text-red-400"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                  <div className="divider my-0"></div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="font-bold text-slate-700">Yêu cầu tham gia</label>
                      <button onClick={handleAddRequirement} className="btn btn-xs btn-ghost text-emerald-600 gap-1"><Plus className="w-3 h-3" /> Thêm</button>
                    </div>
                    {formData.requirements.map((req, index) => (
                      <div key={index} className="flex gap-2 items-center mb-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <input type="text"
                          className="input input-bordered input-sm w-full bg-white hover:border-emerald-600 focus:border-emerald-600 outline-0"
                          value={req}
                          onChange={(e) => handleRequirementChange(index, e.target.value)} />
                        <button onClick={() => handleRemoveRequirement(index)} className="btn btn-ghost btn-xs text-red-400"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 4 */}
              {currentStep === 4 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-3"><ShieldCheck className="w-4 h-4 text-emerald-600" /> Xác thực</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="form-control">
                        <label className="label text-xs font-bold text-slate-500">Họ tên<span className="text-red-500">*</span></label>
                        <input type="text"
                          className="input input-bordered input-sm bg-white hover:border-emerald-600 focus:border-emerald-600 outline-0"
                          value={formData.contactName}
                          onChange={(e) => handleChange('contactName', e.target.value)} />
                      </div>
                      <div className="form-control">
                        <label className="label text-xs font-bold text-slate-500">SĐT liên hệ <span className="text-red-500">*</span></label>
                        <input type="tel"
                          className="input input-bordered input-sm bg-white hover:border-emerald-600 focus:border-emerald-600 outline-0"
                          value={formData.contactPhone}
                          onChange={(e) => handleChange('contactPhone', e.target.value)} />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="form-control">
                      {/* Hàng Label + Checkbox */}
                      <div className="flex items-center gap-2 mb-1.5 h-8"> {/* h-8 để cân bằng chiều cao với label bên cạnh */}
                        <input
                          type="checkbox"
                          className="checkbox checkbox-xs checkbox-emerald rounded text-emerald-600 border-emerald-400"
                          onChange={(e) => {
                            //Nếu user check: set mặc định là 50 (hoặc số bất kỳ), bỏ check: set về 0
                            handleChange('participantLimit', e.target.checked ? 100 : 0);
                          }}
                        />
                        <label className="font-bold text-slate-700 text-sm select-none"> Giới hạn số lượng </label>
                      </div>

                      {/* Ô Input nhập số */}
                      <input
                        type="number"
                        placeholder={Number(formData.participantLimit) > 0 ? "Nhập số lượng..." : "Không giới hạn"}
                        // Disable input nếu đang không giới hạn (giá trị = 0)
                        disabled={Number(formData.participantLimit) <= 0}
                        className={`input input-bordered input-sm outline-0 transition-colors
                            ${Number(formData.participantLimit) > 0
                            ? 'bg-white hover:border-emerald-600 focus:border-emerald-600 text-slate-700'
                            : 'bg-slate-100 text-slate-600 border-slate-200 cursor-not-allowed' // Style khi disable
                          }
                        `}
                        value={Number(formData.participantLimit) > 0 ? formData.participantLimit : '0'}
                        onChange={(e) => handleChange('participantLimit', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Check box phê duyệt người tham gia */}
                  <div className="form-control">
                    <label className="label cursor-pointer justify-center gap-2 items-center ">
                      <input type="checkbox"
                        className="checkbox checkbox-secondary checkbox-xs"
                        checked={formData.approveRegister}
                        onChange={(e) => handleChange('approveRegister', e.target.checked)} />
                      <span className="label-text text-slate-600 text-xs">Phê duyệt yêu cầu tham gia (tuỳ chọn)</span>
                    </label>
                  </div>

                  <div className="form-control">
                    <label className="label cursor-pointer justify-center gap-2 items-center">
                      <input type="checkbox"
                        className="checkbox checkbox-primary checkbox-xs"
                        checked={formData.commitment}
                        onChange={(e) => handleChange('commitment', e.target.checked)} />
                      <span className="label-text text-slate-600 text-xs">Tôi cam kết mọi thông tin là chính xác và chịu trách nhiệm hoàn toàn.</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions (Sticky bottom of modal) */}
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center shrink-0">
            <button onClick={handlePrev} disabled={currentStep === 1} className="btn btn-ghost btn-sm gap-2 text-slate-500 disabled:text-slate-300 hover:text-slate-200">
              <ArrowLeft className="w-4 h-4" /> Quay lại
            </button>
            {currentStep < 4 ? (
              <button onClick={handleNext} className="btn btn-sm bg-emerald-600 hover:bg-emerald-700 text-white border-none px-6 gap-2">
                Tiếp tục <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={handleSubmit} className={`btn btn-sm bg-emerald-600 hover:bg-emerald-700 text-white border-none px-6 gap-2 ${isLoading ? 'loading' : ''}`}>
                {isLoading ? 'Đang xử lý...' : 'Gửi duyệt'}
              </button>
            )}
          </div>
        </div>
      </div>
    </>

  );
};

export default CreateEventPage;