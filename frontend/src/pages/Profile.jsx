import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar.jsx';
import SidebarLeft from '../components/Profile/SidebarLeft.jsx';
import CoverHeader from '../components/Profile/CoverHeader.jsx';
import SettingsModal from '../components/Profile/SettingsModal.jsx';
import OrgRegister from '../components/Home/RegisterOrganisation.jsx';
import Post from '../components/Profile/Post.jsx';
import Timeline from '../components/Profile/Timeline.jsx';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate, useLocation } from 'react-router';

const ProfilePage = () => {
  const [selectedAvatarFile, setSelectedAvatarFile] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('posts');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [POST_LIST, setPostList] = useState([]);
  const CURRENT_USER = location.state?.currentUser;
  const isOrg = location.state?.isOrg;
  const org_id = location.state?.org_id;
  const [isUpdating, setIsUpdating] = useState(false);

  const userId = location.state?.userId || -1;

  const [USER_PROFILE, setUserProfile] = useState({
    profile_id: CURRENT_USER.userId,
    uName: CURRENT_USER.uname,
    role: "Tình nguyện viên Nòng cốt",
    joinDate: "Tháng 05/2023",
    location: "Ba Đình, Hà Nội",
    email: CURRENT_USER.email,
    phone: CURRENT_USER.phone,
    gender: CURRENT_USER.gender,
    dob: "1995-11-23",
    ava_url: CURRENT_USER.ava_url,
    bann_url: CURRENT_USER.bann_url,
    bio: "Tôi tin rằng mỗi hành động nhỏ đều có thể tạo nên thay đổi lớn. Đam mê các hoạt động bảo vệ môi trường và giáo dục trẻ em vùng cao.",
    stats: {
      hours: 128,
      events: 15,
      donated: "5.200.000đ",
      impactScore: 850
    }
  });

  useEffect(() => {
    //Get the token from storage
    const token = localStorage.getItem('jwt');

    //If no token found, redirect to login immediately
    if (!token) {
      toast.error("Please login!!!", { id: 'auth-error' });
      localStorage.clear();
      navigate('/authentication');
      return;
    };

    const fetchProfile = async () => {
      try {
        //Make request
        const res = await axios.get('http://localhost:5001/profile/info', {
          params: {
            idParam: userId
          },
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        //Check status code explicitly
        if (res.status === 200) {
          console.log("res data: ", res.data);
          console.log("USER PROFILE before set:", USER_PROFILE);
          console.log("CURRENT USER before set:", CURRENT_USER);

          //Update profile state
          setUserProfile({
            ...USER_PROFILE,
            profile_id: res.data.userId,
            uName: res.data.uname,
            dob: reverseDob(res.data.dob),
            gender: res.data.gender.toString(),
            phone: res.data.phone,
            email: res.data.email || USER_PROFILE.email,
            ava_url: res.data.avatar,
            bann_url: res.data.banner
          });

        } else if (res.status === 404) {
          toast.error("Please login!!!", { id: 'not-logged-in' });
          localStorage.removeItem('jwt');
          navigate("/authentication");
        }

      } catch (error) {
        //Error handling in catch block
        console.error("Error fetching profile:", error);

        //Handle expired or invalid tokens
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
          localStorage.removeItem('jwt');
          toast.error("Invalid credential!!!\nPlease login again");
          navigate('/authentication');
        }
      }
    };

    const fetchPosts = async () => {
      const res = await axios.get('http://localhost:5001/profile/posts/list', {
        params: {
          idParam: userId
        },
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.status === 200) {
        setPostList(res.data.post_list);
      }
    };
    fetchProfile();
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  const reverseDob = (dob) => {
    if (!dob) return "";

    //Extract parts from string "ddmmyyyy"
    const day = dob.substring(0, 2);
    const month = dob.substring(2, 4);
    const year = dob.substring(4, 8);


    // rearrange it to "mm" + "dd" + "yyyy"
    return `${year}-${month}-${day}`;
  }

  const handleUpdateProfile = async () => {
    try {
      setIsUpdating(true);
      //Make request
      const token = localStorage.getItem('jwt');
      const userId = -1; // Use -1 to indicate current user

      const formData = new FormData();
      formData.append('userId', userId);
      formData.append('uname', USER_PROFILE.uName);
      formData.append('fortmatDob', formatDobForBackend(USER_PROFILE.dob));
      formData.append('fortmatGender', parseInt(USER_PROFILE.gender));
      formData.append('phone', USER_PROFILE.phone);

      // --- SỬA LỖI TẠI ĐÂY ---
      // Kiểm tra nếu có file được chọn thì append trực tiếp, không dùng forEach
      if (selectedAvatarFile) {
        // Lưu ý: Key ở đây là 'avatar' (phải khớp với backend: upload.single('avatar'))
        // Code cũ của bạn để là 'media' có thể khiến backend không nhận được file
        formData.append('media', selectedAvatarFile);
      }
      // -----------------------

      console.log("Updating profile with token: ", token);
      console.log("Updating profile with id: ", userId);

      console.log("--- BẮT ĐẦU CHECK FORMDATA ---");
      for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }
      console.log("--- KẾT THÚC CHECK FORMDATA ---");

      //Make request
      const res = await axios.put('http://localhost:5001/profile/info', formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      if (res.status === 200) {
        toast.success("Thông tin đã lưu!", { id: 'update-profile-success' });
        setSelectedAvatarFile(null); // Reset file sau khi lưu
        setIsSettingsOpen(false);
      }

    } catch (error) {
      //Error handling in catch block
      console.error("Error found: ", error);
      toast.error("Cập nhật thất bại. Vui lòng kiểm tra lại!"); // Thêm thông báo lỗi cho người dùng biết
    }
  };

  const formatDobForBackend = (dob) => {
    if (!dob) return "";

    // Value is always "yyyy-mm-dd" (e.g., "1990-11-20")
    const [year, month, day] = dob.split("-");

    // rearrange it to "mm" + "dd" + "yyyy"
    return `${day}${month}${year}`;
  };

  const handleChange = (e) => {
    setUserProfile({ ...USER_PROFILE, [e.target.name]: e.target.value });
  };

  const handleGenderSelect = (gender) => {
    setUserProfile({ ...USER_PROFILE, gender });
  };

  const ACTIVITIES_HISTORY = [
    { id: 1, title: "Giải chạy Bước chân Xanh 2024", role: "Vận động viên & Hỗ trợ y tế", date: "01/12/2024", status: "Sắp diễn ra", image: "https://images.unsplash.com/photo-1552674605-469523170d9e?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" },
    { id: 2, title: "Dọn rác bãi biển Vũng Tàu", role: "Nhóm trưởng", date: "15/10/2024", status: "Hoàn thành", hoursed: 5, image: "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" },
    { id: 3, title: "Đêm trung thu cho em", role: "Hậu cần", date: "29/09/2024", status: "Hoàn thành", hoursed: 8, image: "https://images.unsplash.com/photo-1514525253440-b393452e8d26?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" }
  ];

  const handleDeleteAccount = async () => {
    // Logic xoá tài khoản ở đây
    setShowDeleteConfirm(false);
    try {
      const token = localStorage.getItem('jwt');

      console.log("Deleting account with token: " + token);
      const res = await axios.delete('http://localhost:5001/profile/info', {
        headers: {
          Authorization: `Bearer ${token}`
        },
        data: {
          userId: -1  // Use -1 to indicate current user
        }
      });

      if (res.status === 200) {
        toast.success("Xoá tài khoản thành công!", { id: 'delete-account-success' });
        localStorage.clear();
        navigate('/authentication');
      } else {
        toast.error("Đã có lỗi xảy ra. Vui lòng thử lại sau.");
      }
    } catch (error) {
      console.log("Error deleting account: ", error);
      toast.error("Đã có lỗi xảy ra. Vui lòng thử lại sau.");
    } finally {
      closeSettingModals();
    }

  };

  const closeSettingModals = () => {
    setIsSettingsOpen(false);
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-20">
      <Navbar CURRENT_USER={USER_PROFILE} onOpenOrgRegister={() => { setIsOrgModalOpen(true) }} isOrg={isOrg} org_id={org_id} />
      <OrgRegister isOpen={isOrgModalOpen} onClose={() => setIsOrgModalOpen(false)} />

      {/* SETTINGS MODAL */}
      <SettingsModal isOpen={isSettingsOpen} onClose={closeSettingModals} USER_PROFILE={USER_PROFILE} handleUpdateProfile={handleUpdateProfile}
        handleChange={handleChange} handleGenderSelect={handleGenderSelect} handleDeleteAccount={handleDeleteAccount} showDeleteConfirm={showDeleteConfirm}
        setShowDeleteConfirm={setShowDeleteConfirm} handleAvatarChange={(file) => setSelectedAvatarFile(file)} isUpdating={isUpdating}/>

      {/* --- COVER & HEADER --- */}
      <CoverHeader USER_PROFILE={USER_PROFILE} setIsSettingsOpen={setIsSettingsOpen} CURRENT_USER={CURRENT_USER} />

      {/* --- MAIN CONTENT --- */}
      <div className="max-w-5xl mx-auto px-4 mt-33">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* LEFT COLUMN: INFO & STATS */}
          <SidebarLeft USER_PROFILE={USER_PROFILE} CURRENT_USER={CURRENT_USER} />

          {/* RIGHT COLUMN: CONTENT TABS */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 flex overflow-x-auto">
              <button onClick={() => setActiveTab('posts')} className={`flex-1 py-3 px-6 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'posts' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500 hover:bg-slate-50'}`}>Bài viết</button>
              <button onClick={() => setActiveTab('timeline')} className={`flex-1 py-3 px-6 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'timeline' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500 hover:bg-slate-50'}`}>Hoạt động đã tham gia</button>
            </div>

            {(activeTab === 'posts') && (
              <Post MY_POSTS={POST_LIST} CURRENT_USER={CURRENT_USER} />
            )}

            {activeTab === 'timeline' && (
              <Timeline ACTIVITIES_HISTORY={ACTIVITIES_HISTORY} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;