import React, { useState, useEffect, useRef } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import axios from 'axios';
import SignUp from '../components/Login/SignUp';
import OtpField from '../components/Login/OtpField';
import EmailInput from '../components/Login/EmailInput';
import { useNavigate } from 'react-router';
import { Heart } from 'lucide-react';
import Success from '../components/Login/Success.jsx';
import LeftVisual from '../components/Login/LeftVisual.jsx';
import Footer from '../components/Login/Footer.jsx';

const App = () => {
    // States quản lý luồng: 'login' | 'otp' | 'success'
    const [step, setStep] = useState('login');
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // States cho OTP
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [countdown, setCountdown] = useState(60);
    const inputRefs = useRef([]);

    //State điều hướng
    const navigate = useNavigate();

    //States cho đăng ký thành viên mới
    const [isSuccess, setIsSuccess] = useState(false);
    const [formData, setFormData] = useState({
        uname: '',
        fortmatDob: '',
        fortmatGender: '0', // Default selection
        phone: ''
    });

    // Xử lý đếm ngược thời gian
    useEffect(() => {
        let timer;
        if (step === 'otp' && countdown > 0) {
            timer = setInterval(() => {
                setCountdown((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [step, countdown]);

    // Xử lý gửi email
    const handleSendEmail = async (e) => {
        e.preventDefault();
        if (!email || !email.includes('@')) {
            toast.error('Vui lòng nhập email hợp lệ!');
            return;
        }
        try {
            setIsLoading(true);
            //API gửi OTP tới email
            const res = await axios.get("http://localhost:5001/authentication/send-otp",
                { params: { email } },
            );

            if (res.status === 200) {
                setStep('otp');
                localStorage.clear();
                toast.success(`Đã gửi liên kết đăng nhập tới ${email}`, {
                    position: 'top-center',
                    icon: '🚀',
                    style: {
                        borderRadius: '10px',
                        background: '#10B981',
                        color: '#fff',
                    },
                });
            } else {
                toast.error('Đã có lỗi xảy ra. Vui lòng thử lại sau!');
            }
        } catch (err) {
            console.error(err);
            toast.error("Something wrong happenned");

        } finally {
            setIsLoading(false); //end loading
        }
    };

    // Xử lý nhập OTP
    const handleOtpChange = (index, value) => {
        if (isNaN(value)) return; // Chỉ cho phép số

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Tự động focus sang ô kế tiếp nếu có giá trị
        if (value && index < 5) {
            inputRefs.current[index + 1].focus();
        }
    };

    // Xử lý phím Backspace
    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    };

    // Xử lý Paste OTP (nếu user copy cả chuỗi 123456)
    const handlePaste = (e) => {
        e.preventDefault();
        const data = e.clipboardData.getData('text').slice(0, 6).split('');
        if (data.length > 0 && data.every(char => !isNaN(char))) {
            const newOtp = [...otp];
            data.forEach((val, i) => {
                if (i < 6) newOtp[i] = val;
            });
            setOtp(newOtp);
            // Focus vào ô cuối cùng hoặc ô tiếp theo trống
            const focusIndex = Math.min(data.length, 5);
            inputRefs.current[focusIndex].focus();
        }
    };

    // Xử lý xác thực OTP
    const handleVerifyOtp = async () => {
        const otpString = otp.join('');
        if (otpString.length < 6) {
            toast.error('Vui lòng nhập đủ 6 số OTP');
            return;
        }

        try {
            setIsLoading(true);
            console.log("Verifying OTP: " + otpString);
            const res = await axios.post("http://localhost:5001/authentication/verify-otp", { otpString, email });

            if (res.status === 200) {
                setStep('success');
                //account exists -> go to home
                toast.success("OTP verified!");
                //Save the token
                localStorage.setItem('jwt', res.data.jwt);
            }
            else if (res.status === 201) {
                setStep('signup');
                //account doesn't exists -> sign-up form
                toast.success("OTP verified!\nPlease full filled the blanks to sign up");
            }
            else
                toast.error("OTP invalid or expires!");

        } catch (error) {
            console.error(error);
            toast.error("Can't verify OTP!\nPlease try again");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOtp = () => {
        setCountdown(60);
        setOtp(['', '', '', '', '', '']);
        inputRefs.current[0].focus();

        // Gọi lại API gửi OTP
        handleSendEmail(new Event('submit'));
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleGenderSelect = (fortmatGender) => {
        setFormData({ ...formData, fortmatGender });
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        //Validate cơ bản
        if (!formData.uname || !formData.phone || !formData.fortmatDob) {
            toast.error('Vui lòng điền đầy đủ thông tin!');
            return;
        }

        setIsLoading(true);

        try {
            console.log("Registering with data: ", formData);

            const uname = formData.uname;
            const fortmatDob = formatDobForBackend(formData.fortmatDob);
            const fortmatGender = parseInt(formData.fortmatGender);
            const phone = formData.phone;

            const res = await axios.post("http://localhost:5001/authentication/sign-up", { uname, fortmatDob, fortmatGender, phone, email });

            if (res.status === 201) {
                //account exists -> go to home
                setIsSuccess(true);
                //Save the token
                localStorage.setItem('jwt', res.data.jwt);
            }
            else if (res.status === 500) {
                //account exists -> go to home
                toast.error("Something wrong happend!!!\nPlease try again");
            }
        } catch (error) {
            console.error(error);
            setIsSuccess(false);
            toast.error("Can't Sign-Up information!\nPlease try again");
        } finally {
            setIsLoading(false);
        }
    };

    const formatDobForBackend = (dob) => {
        if (!dob) return "";

        // Value is always "yyyy-mm-dd" (e.g., "1990-11-20")
        const [year, month, day] = dob.split("-");

        // rearrange it to "mm" + "dd" + "yyyy"
        return `${day}${month}${year}`;
    };

    return (
        <div className="min-h-screen bg-base-100 flex font-sans text-slate-800">
            <Toaster
                toastOptions={{
                    style: { borderRadius: '10px', background: '#333', color: '#fff' },
                    success: { style: { background: '#10B981' } },
                }}
            />

            {/* --- CỘT TRÁI: VISUALS --- */}
            <LeftVisual />

            {/* --- CỘT PHẢI: FORM AREA --- */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-white relative">
                <div className="absolute top-6 right-6 lg:hidden">
                    <div className="flex items-center gap-2">
                        <Heart className="w-6 h-6 text-emerald-600 fill-emerald-600" />
                        <span className="font-bold text-emerald-800">Social Act</span>
                    </div>
                </div>

                <div className="w-full max-w-md space-y-8">

                    {/* ---- SCREEN 1: NHẬP EMAIL ---- */}
                    {step === 'login' && (
                        <EmailInput email={email} setEmail={setEmail} isLoading={isLoading} handleSendEmail={handleSendEmail} />
                    )}

                    {/* ---- SCREEN 2: NHẬP OTP ---- */}
                    {step === 'otp' && (
                        <OtpField email={email} otp={otp} inputRefs={inputRefs} isLoading={isLoading} countdown={countdown} setStep={setStep} handlePaste={handlePaste} handleOtpChange={handleOtpChange} handleKeyDown={handleKeyDown} handleVerifyOtp={handleVerifyOtp} handleResendOtp={handleResendOtp} />
                    )}

                    {/* ---- SCREEN 3: THÀNH CÔNG ---- */}
                    {step === 'success' && (
                        <Success setEmail={setEmail} setStep={setStep} setOtp={setOtp} navigate={navigate} />
                    )}

                    {/* ---- SCREEN 4: ĐĂNG KÝ THÀNH VIÊN MỚI ---- */}
                    {step === 'signup' && (
                        < SignUp isSuccess={isSuccess} isLoading={isLoading} formData={formData} handleRegister={handleRegister} handleChange={handleChange} handleGenderSelect={handleGenderSelect} />
                    )}

                    {/* Footer Links */}
                    <Footer />
                </div>
            </div>
        </div>
    );
};

export default App;