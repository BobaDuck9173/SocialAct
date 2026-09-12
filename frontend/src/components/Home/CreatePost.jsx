import React, { useState, useRef, useEffect } from 'react'
import {
  Calendar,
  Image as ImageIcon,
  Smile,
  Globe,
  Users,
  Lock,
  UserCheck,
  Send,
  ChevronDown,
  X,
  PlayCircle,
  Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import EmojiPicker from 'emoji-picker-react';

const CreatePost = ({ CURRENT_USER, setCreateEventOpen }) => {
  const [isFocused, setIsFocused] = useState(false);
  const [content, setContent] = useState('');
  const [privacy, setPrivacy] = useState('public'); // public, followers, defined, only_me
  const [mediaFiles, setMediaFiles] = useState([]); // State lưu ảnh/video
  const [isPosting, setIsPosting] = useState(false);
  const fileInputRef = useRef(null); // Ref để điều khiển input file ẩn
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojiRef = useRef(null);

  // GIỚI HẠN KÍCH THƯỚC FILE (10MB)
  const MAX_FILE_SIZE = 10 * 1024 * 1024;
  const API_URL = 'http://localhost:5001/posts';

  const privacyOptions = {
    public: { label: 'Công khai', icon: Globe, color: 'text-blue-500' },
    followers: { label: 'Người theo dõi', icon: Users, color: 'text-purple-500' },
    defined: { label: 'Bạn bè cụ thể', icon: UserCheck, color: 'text-green-500' },
    me: { label: 'Chỉ mình tôi', icon: Lock, color: 'text-slate-500' }
  };

  const CurrentPrivacyIcon = privacyOptions[privacy].icon;

  // Xử lý khi chọn file
  const handleFileSelect = (e) => {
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

        setMediaFiles(prev => [...prev, ...newMedia]);
        setIsFocused(true); // Đảm bảo mở rộng form khi có ảnh
      }

      // Reset input để có thể chọn lại cùng 1 file nếu muốn
      e.target.value = null;
    }
  };

  // Xử lý xóa file
  const removeMedia = (index) => {
    setMediaFiles(prev => {
      const newFiles = [...prev];
      URL.revokeObjectURL(newFiles[index].url); // Dọn dẹp bộ nhớ
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      // Nếu picker đang mở VÀ click không nằm trong vùng emojiRef
      if (showEmojiPicker && emojiRef.current && !emojiRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };

    // Lắng nghe sự kiện click trên toàn trang
    document.addEventListener("mousedown", handleClickOutside);

    // Dọn dẹp sự kiện khi component unmount
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showEmojiPicker]);

  // Cleanup URL khi component unmount
  useEffect(() => {
    return () => {
      mediaFiles.forEach(media => URL.revokeObjectURL(media.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePost = async () => {
    // 1. Validate cơ bản
    if (!content.trim() && mediaFiles.length === 0) {
      toast.error("Vui lòng nhập nội dung hoặc chọn ảnh/video!");
      return;
    }

    try {
      setIsPosting(true);
      const token = localStorage.getItem('jwt'); // Lấy token

      // 2. Khởi tạo FormData
      const formData = new FormData();

      const userInfo = { userName: CURRENT_USER.uname, avatar: CURRENT_USER.ava_url };

      // 3. Append dữ liệu văn bản
      formData.append('content', content);
      formData.append('privacy', privacy);
      formData.append('userInfo', JSON.stringify(userInfo));

      // 4. Append danh sách File (Quan trọng)
      // Backend sẽ nhận được một mảng file tại key 'media' (hoặc 'files')
      mediaFiles.forEach((item) => {
        formData.append('media', item.file);
      });

      // 5. Gọi API
      const response = await axios.post(API_URL, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          // Lưu ý: Khi dùng FormData, Axios/Browser tự động set Content-Type là multipart/form-data kèm boundary
          // Không cần set thủ công 'Content-Type': 'multipart/form-data'
        }
      });

      // 6. Xử lý thành công
      if (response.status === 200 || response.status === 201) {
        toast.success("Tạo bài viết thành công!\nHệ thống đang tiến hành kiểm tra nội dung");
        // Reset form
        setContent('');
        setMediaFiles([]);
        setIsFocused(false);
        setPrivacy('public');
      }
      console.log("res data post: ", response.data);
      const post_id = response.data.data.newId;
      console.log("post_id is: ", post_id);
      const moderationRes = await axios.post("http://localhost:5001/chat/content/moderation", { text: content, type: 'POST', post_id }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('jwt')}`
        }
      })
      if (moderationRes && moderationRes.status === 200 && moderationRes.data.action == 'BLOCK') {
        toast.error("BÀI VIẾT VI PHẠM TIÊU CHUẨN CỘNG ĐỒNG!\nHỆ THỐNG TIẾN HÀNH GỠ BÀI VIẾT CỦA BẠN!");
        console.log("post id: ", post_id, " deleted");
      }else{
        toast.success("BÀI VIẾT CỦA BẠN ĐÃ ĐƯỢC DUYỆT");
      }

    } catch (error) {
      console.error("Lỗi đăng bài:", error);
      toast.error(error.response?.data?.message || "Có lỗi xảy ra, vui lòng thử lại!");
    } finally {
      setIsPosting(false);
    }
  };

  const onEmojiClick = (emojiObject) => {
    // Nối emoji vào chuỗi input hiện tại
    setContent((prevInput) => prevInput + emojiObject.emoji);
    // (Tùy chọn) Giữ bảng emoji mở hoặc tắt đi:
    // setShowEmojiPicker(false); 
  };

  return (
    <>
      {/* Input File Ẩn */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        className="hidden"
        multiple
        accept="image/*,video/*"
      />

      {/* LỚP PHỦ (OVERLAY):
        - Chỉ hiện khi isFocused = true
        - fixed inset-0: Phủ kín toàn bộ màn hình
        - z-998: Nằm trên tất cả các thành phần khác của trang Home (Navbar, Sidebar...)
        - backdrop-blur-sm: Làm mờ nội dung phía sau
      */}
      {/* OVERLAY */}
      <div
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-998 transition-opacity duration-300 
          ${isFocused ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        onClick={() => !isPosting && setIsFocused(false)}
      />

      {/* COMPONENT CHÍNH:
        - Thêm logic class: Nếu isFocused thì thêm relative, z-[999] (cao hơn overlay) 
        - Thêm scale-[1.02] để tạo cảm giác "nổi lên"
      */}
      <div
        className={`bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-6 mt-2 transition-all duration-300 ease-in-out
          ${isFocused ? 'relative z-999 shadow-2xl scale-[1.02] border-emerald-100'
            : 'p-4'
          }`}
      >
        {/* HEADER: Chỉ hiện khi expanded để chọn quyền riêng tư */}
        <div
          className={`flex items-center justify-between transition-all duration-300 
              ${isFocused ? 'max-h-12 mb-3 opacity-100 overflow-visible' :
              'max-h-0 mb-0 opacity-0 overflow-hidden'
            }`}
        >
          <span className="font-semibold text-slate-700">Tạo bài viết</span>

          {/* Privacy Dropdown (Sử dụng DaisyUI dropdown hoặc custom select đơn giản) */}
          <div className="dropdown dropdown-end">
            <label tabIndex={0} className={`btn btn-xs btn-ghost gap-2 normal-case font-normal text-slate-600 bg-slate-100 hover:bg-slate-200 border-none ${isPosting ? 'btn-disabled' : ''}`}>
              <CurrentPrivacyIcon size={14} className={privacyOptions[privacy].color} />
              {privacyOptions[privacy].label}
              <ChevronDown size={14} />
            </label>
            {!isPosting && (
              <ul tabIndex={0} className="dropdown-content z-50 menu p-2 shadow bg-white rounded-box w-52 mt-1 border border-slate-100">
                {Object.entries(privacyOptions).map(([key, option]) => (
                  <li key={key} className='hover:bg-slate-100 rounded-lg'>
                    <a onClick={() => {
                      setPrivacy(key);
                      if (document.activeElement instanceof HTMLElement) {
                        document.activeElement.blur();
                      }
                    }} className={privacy === key ? 'active text-slate-600 bg-slate-100' : 'text-slate-600'}>
                      <option.icon size={16} className={privacy === key ? 'text-slate-600' : option.color} />
                      {option.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex">
          <div
            onClick={() => setIsFocused(true)}
            className={`flex-1 bg-slate-50 rounded-2xl px-4 py-3 cursor-text transition-all duration-300 
              ${isFocused ?
                'bg-white ring-2 ring-emerald-500/20'
                : 'hover:bg-slate-100 rounded-2xl min-h-[46px] flex items-center hover:ring-2 hover:ring-emerald-500/20'
              }`}
          >
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isPosting}
              placeholder={`${CURRENT_USER.uname} ơi, hôm nay bạn có hoạt động gì không?`}
              className={`bg-transparent w-full border-none outline-0 focus:ring-0 text-slate-600 placeholder:text-slate-400 resize-none overflow-hidden 
                ${isFocused ? 'h-20' : 'h-6 py-0'
                }`}
              onFocus={() => { setIsFocused(true); setShowEmojiPicker(false) }}
              rows={isFocused ? 3 : 1}
            />

            {/* PREVIEW MEDIA AREA */}
            {mediaFiles.length > 0 && isFocused && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2 animate-fade-in">
                {mediaFiles.map((media, index) => (
                  <div key={index} className="relative group aspect-square rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                    {media.type === 'image' ? (
                      <img src={media.url} alt="preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-black/5">
                        <video src={media.url} className="w-full h-full object-cover absolute inset-0" />
                        <PlayCircle className="w-8 h-8 text-white/80 relative z-10" />
                      </div>
                    )}

                    {/* Remove Button */}
                    {!isPosting && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeMedia(index);
                        }}
                        className="absolute top-1 right-1 bg-black/50 hover:bg-red-500 text-white p-1 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Divider chỉ hiện khi expanded để phân cách rõ ràng hơn */}
        <div className={`divider my-2 transition-opacity duration-200 ${isFocused ? 'opacity-100' : 'opacity-0 h-0 my-0'}`}></div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center px-1">
          {/* Left Tools */}
          <div className="flex gap-1 items-center">
            <div className="tooltip" data-tip="Ảnh/Video">
              <button
                onClick={() => {
                  if (!isPosting) {
                    fileInputRef.current?.click();
                    setIsFocused(true); // <--- Tự động Focus khi bấm
                  }
                }}
                disabled={isPosting} // Kích hoạt input file
                className={`btn btn-ghost btn-sm text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 transition-all duration-500 px-3 rounded-lg gap-2}`}
              >
                <ImageIcon className="w-5 h-5 text-green-500" />
              </button>
            </div>

            <div className='relative' ref={emojiRef}>
              <div className="tooltip" data-tip="Cảm xúc">
                <button
                  type="button"
                  disabled={isPosting}
                  onClick={() => {
                    if (!isPosting) {
                      setIsFocused(true); // <--- Tự động Focus khi bấm
                      setShowEmojiPicker(!showEmojiPicker);
                    }
                  }}
                  className="btn btn-ghost btn-sm text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 transition-all duration-500 px-3 rounded-lg gap-2 focus:outline-none"
                >
                  <Smile className={`w-5 h-5 transition-colors ${showEmojiPicker ? 'text-emerald-600' : 'text-yellow-500'}`} />
                </button>
              </div>

              {showEmojiPicker && (
                <div className="absolute top-full left-0 mt-2 z-50 shadow-2xl border border-slate-100 rounded-2xl bg-white">
                  {/* Mũi tên nhỏ chỉ lên trên (Optional) - Căn chỉnh vị trí left-14 để trỏ vào nút Smile */}
                  <div className="absolute -top-2 left-14 w-4 h-4 bg-white border-t border-l border-slate-100 transform rotate-45"></div>

                  <EmojiPicker
                    onEmojiClick={onEmojiClick}
                    width={320}
                    height={400}
                    searchDisabled={false}
                    previewConfig={{ showPreview: false }}
                    skinTonesDisabled={true}
                  />
                </div>
              )}
            </div>


            <div className="tooltip" data-tip="Tạo sự kiện">
              <button
                onClick={() => !isPosting && setCreateEventOpen(true)}
                disabled={isPosting}
                className="btn btn-ghost btn-sm text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 transition-all duration-500 px-3 rounded-lg gap-2 "
              >
                <Calendar className="w-5 h-5 text-red-500" />
              </button>
            </div>
          </div>



          {/* Right Action: Post Button*/}
          {isFocused && (
            <button
              onClick={handlePost}
              disabled={isPosting}
              className="btn btn-primary btn-sm gap-2 bg-emerald-600 hover:bg-emerald-700 border-none text-white px-6 rounded-full shadow-md">
              {isPosting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Đang đăng...
                </>
              ) : (
                <>
                  Đăng <Send size={16} />
                </>
              )}
            </button>)}
        </div>

      </div>
    </>
  )
}

export default CreatePost
