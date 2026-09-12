import React from 'react'
import {
    CheckCircle2,
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Success = ({ setEmail, setStep, setOtp, navigate }) => {
    const handleOnClick = async () => {
        setEmail('');
        setStep('login');
        setOtp(new Array(6).fill(''));

        try {
            //Make request
            const token = localStorage.getItem('jwt');
            const res = await axios.get('http://localhost:5001/role', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.status === 200) {
                const role = res.data.role;
                console.log(role);
                switch (role) {
                    case 1: {
                        toast.error("Your profile has been locked!", { id: 'profile-locked', duration: 3000 });
                        localStorage.clear();
                        setTimeout(() => {
                            navigate('/authentication');
                        }, 3000);
                        break;
                    }
                    case 2: {
                        navigate('/');
                        break;;
                    }
                    case 3: {
                        navigate('/admin');
                        break;
                    }
                    case 4: {
                        navigate('/admin');
                        break;
                    }
                }
            }

        } catch (error) {
            console.error("Error checking profile role:", error);
        }
    };

    return (
        <div className="card w-full bg-base-100 shadow-xl border border-emerald-100 text-center animate-in zoom-in duration-300">
            <div className="card-body p-10 items-center">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-4 ring-4 ring-emerald-50">
                    <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800">Đăng nhập thành công!</h3>
                <p className="text-gray-500 mt-2 mb-6">
                    Chào mừng bạn quay trở lại với <br />
                    <span className="font-bold text-emerald-600">Social Act Community</span>
                </p>
                <button
                    onClick={handleOnClick}
                    className="btn btn-outline border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 w-full"
                >
                    Về trang chủ
                </button>
            </div>
        </div>
    )
}

export default Success
