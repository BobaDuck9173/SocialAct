import React from 'react'
import { Heart, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';

const Navbar = ({isScrolled}) => {
    const navigate = useNavigate();
    return (
        <div
            className={`fixed top-0 left-0 right-0 z-100 transition-all duration-600 ease-in-out 
        ${isScrolled
                    ? 'bg-white/15 shadow-2xl border-0 py-4' // Khi cuộn: Kính mờ trắng đục
                    : 'bg-transparent border-0 border-transparent py-3' // Ban đầu: Trong suốt
                }`}
        >   
            <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
                {/* Logo: Đổi màu theo trạng thái cuộn */}
                <div 
                onClick={() => {navigate('/')}}
                className={`flex items-center gap-2 cursor-pointer transition-colors ${isScrolled ? 'text-slate-800' : 'text-white hover:opacity-90'}`}>
                    <div className={`p-1.5 rounded-lg transition-all ${isScrolled ? 'bg-emerald-50' : 'bg-white/20 backdrop-blur-sm'}`}>
                        <Heart className={`w-6 h-6 fill-current ${isScrolled ? 'text-emerald-600' : 'text-white'}`} />
                    </div>
                    <span className="text-xl font-bold hidden sm:block">Social Act</span>
                </div>

                {/* Back Button: Đổi style theo trạng thái cuộn */}
                <button 
                onClick={() => {navigate('/')}}
                className=  'btn btn-sm btn-ghost gap-2 font-medium text-white text-lg hover:bg-white/5 border-0'>
                    <ArrowLeft className="w-4 h-4" /> Về Trang chủ
                </button>
            </div>
        </div>

    )
}

export default Navbar
