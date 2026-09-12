/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';
import Navbar from '../components/Navbar.jsx';
import OrgRegister from '../components/Home/RegisterOrganisation.jsx';
import SidebarLeft from '../components/Home/SidebarLeft.jsx';
import SidebarRight from '../components/Home/SidebarRight.jsx';
import CreatePost from '../components/Home/CreatePost.jsx';
// import PostCard from '../components/Home/PostCard.jsx';
import PostCard from '../components/Profile/PostCard.jsx';
import EventCard from '../components/Home/EventCard.jsx';
import { useChat } from './ChatContext.jsx';
import CreateEventPage from './CreateEvent.jsx';
import LoadingPage from './Loading.jsx';
import { is } from 'date-fns/locale';

// --- MOCK DATA (Giữ nguyên) ---
const UPCOMING_EVENTS = [
  { id: 1, title: "Phát cháo đêm Sài Gòn", time: "19:00 - Tối nay", location: "Bệnh viện Chợ Rẫy" },
  { id: 2, title: "Dọn rác bãi biển Vũng Tàu", time: "07:00 - Chủ nhật (24/11)", location: "Bãi Sau, Vũng Tàu" },
];

let FEED_DATA = [];

let EVENT_DATA = [];

const HomePage = () => {
  //Get the token from storage
  const token = localStorage.getItem('jwt');
  console.log("Fetched token: " + token);
  //If no token found, redirect to login immediately
  if (!token) {
    toast.error("Please login!!!", { id: 'auth-error' });
    window.location.href = "/authentication";
    return;
  };

  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState('');
  const [chatToken, setToken] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [uname, setName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [phone, setPhone] = useState('');
  const [ava_url, setAvatar] = useState('https://api.dicebear.com/7.x/avataaars/svg?seed=Felix');
  const [bann_url, setBanner] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
  const [isCreateEventOpen, setCreateEventOpen] = useState(false);
  const [pageNum, setPageNum] = useState(1);
  const [isOrg, setIsOrg] = useState(true);
  const [org_id, setOrgId] = useState(0);
  const [nowUser, setNowUser] = useState(true);


  const { loginChat } = useChat();

  const CURRENT_USER = {
    userId,
    uname,
    dob,
    gender,
    phone,
    ava_url,
    bann_url,
    email,
    chatToken,
    apiKey,
    role
  };

  useEffect(() => {
    const checkIsOrg = async () => {
      try {
        const res = await axios.get('http://localhost:5001/home/check-is-org', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (res.status === 200) {
          console.log(res.data);
          if (res.data.org_id == -1) {
            setIsOrg(false);
          } else if (res.data.org_id != -1) {
            setOrgId(res.data.org_id);
            setIsOrg(true);
          }
        }
      } catch (error) {
        console.log("something wrong happended: ", error);
      }
    }

    checkIsOrg();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        //You can set loading state here if you have one
        setLoading(true);

        //Make request
        const res = await axios.get('http://localhost:5001/profile/info', {
          params: {
            idParam: -1
          },
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        //Check status code explicitly
        if (res.status === 200) {
          setUserId(res.data.userId);
          setName(res.data.uname);
          setDob(res.data.dob);
          setGender(res.data.gender);
          setPhone(res.data.phone);
          setAvatar(res.data.avatar);
          setBanner(res.data.banner);
          setEmail(res.data.email);
          setToken(res.data.chatToken);
          setApiKey(res.data.streamApiKey);
          setRole(res.data.role);

          const userDataForChat = {
            userId: res.data.userId,
            uname: res.data.uname,
            ava_url: res.data.avatar, // hoặc banner tùy bạn
            apiKey: res.data.streamApiKey,
            chatToken: res.data.chatToken
          };

          // Gọi hàm kết nối toàn cục
          await loginChat(userDataForChat);
        } else if (res.status === 404) {
          toast.error("Please login!!!", { id: 'login-required' });
          localStorage.removeItem('jwt');
          setLoading(false);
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
      } finally {
        setLoading(false);
      }
    };

    const fetchEventPosts = async () => {
      try {
        await axios.get('http://localhost:5001/event/post/list', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }).then((res) => {
          if (res.status === 200) {
            console.log("Got event list successfully:", res.data.post_list);
            EVENT_DATA = res.data.post_list;
          }
        }).catch((err) => {
          console.log("error getting event list: ", err);
        })
      } catch (error) {
        console.log("Error getting event list: ", error);
      }
    }

    const fetchPosts = async () => {
      try {
        await axios.get('http://localhost:5001/home/posts/list', {
          params: {
            page: pageNum
          },
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }).then((res) => {
          if (res.status === 200) {
            console.log("Got post list successfully:", res.data.post_list);
            FEED_DATA = res.data.post_list;
          }
        }).catch((err) => {
          console.log("error getting event list: ", err);
        })
      } catch (error) {
        console.log("Error getting event list: ", error);
      }
    }

    const fetchOrgProfile = async () => {
      try {
        //You can set loading state here if you have one
        setLoading(true);

        //Make request
        const res = await axios.get('http://localhost:5001/profile/org/info', {
          params: {
            idParam: -1
          },
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        //Check status code explicitly
        if (res.status === 200) {
          console.log("org info ",res.data);
          setUserId(res.data.userId);
          setName(res.data.uname);
          setDob(res.data.dob);
          setGender(res.data.gender);
          setPhone(res.data.phone);
          setAvatar(res.data.avatar);
          setBanner(res.data.banner);
          setEmail(res.data.email);
          setToken(res.data.chatToken);
          setApiKey(res.data.streamApiKey);
          setRole(res.data.role);

          const userDataForChat = {
            userId: res.data.userId,
            uname: res.data.uname,
            ava_url: res.data.avatar, // hoặc banner tùy bạn
            apiKey: res.data.streamApiKey,
            chatToken: res.data.chatToken
          };

          // Gọi hàm kết nối toàn cục
          await loginChat(userDataForChat);
        } else if (res.status === 404) {
          toast.error("Please login!!!", { id: 'login-required' });
          localStorage.removeItem('jwt');
          setLoading(false);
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
      } finally {
        setLoading(false);
      }
    }
    const isUser = localStorage.getItem("nowUser");
    if (isUser== 0) {
        console.log("login at org");
        setNowUser(false);
        fetchOrgProfile();
    } else {
      setNowUser(true);
      console.log("login at user");
      fetchProfile();
    }

    fetchEventPosts();
    fetchPosts();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  if (!userId) return (
    <>
      <LoadingPage />
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-10">
      <Toaster />
      <Navbar CURRENT_USER={CURRENT_USER} onOpenOrgRegister={() => { setIsOrgModalOpen(true) }} isOrg={isOrg} org_id={org_id} setOrgId={setOrgId} nowUser={nowUser} setNowUser={setNowUser}/>
      <OrgRegister isOpen={isOrgModalOpen} onClose={() => setIsOrgModalOpen(false)} />
      <CreateEventPage isOpen={isCreateEventOpen} onClose={() => { setCreateEventOpen(false) }} CURRENT_USER={CURRENT_USER} />

      <div className="max-w-7xl mx-auto px-4 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <SidebarLeft CURRENT_USER={CURRENT_USER} UPCOMING_EVENTS={UPCOMING_EVENTS} isOrg={isOrg} org_id={org_id}/>
          <div className="col-span-1 lg:col-span-2">
            <CreatePost CURRENT_USER={CURRENT_USER} setCreateEventOpen={setCreateEventOpen} />
            {FEED_DATA.map(item => (
              <PostCard key={item._id} data={item} user={CURRENT_USER} />
            ))}
            {/* {EVENT_DATA.map(item => (
            <EventCard key={item._id} data={item} />
          ))} */}
          </div>
          <SidebarRight events={EVENT_DATA} CURRENT_USER={CURRENT_USER} isOrg={isOrg} org_id={org_id}/>
        </div>
      </div>
    </div>
  );
};

export default HomePage;