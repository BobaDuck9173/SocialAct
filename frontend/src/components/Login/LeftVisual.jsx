import React from 'react'
import Pattern from './Pattern.jsx';
import Feature from './Feature';

import {
    Heart,
    Trash2,
    Footprints,
    HandHeart,
} from 'lucide-react';

const LeftVisual = () => {
  return (
    <div className="hidden lg:flex lg:w-1/2 bg-emerald-600 relative overflow-hidden flex-col justify-between p-12 lg:p-16">
                <Pattern />
                <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-emerald-500 rounded-full blur-3xl opacity-50"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-teal-400 rounded-full blur-3xl opacity-40"></div>
                <div className="relative z-10 flex items-center gap-3">
                    <div className="bg-white p-2 rounded-xl shadow-lg">
                        <Heart className="w-8 h-8 text-emerald-600 fill-emerald-600" />
                    </div>
                    <span className="text-3xl font-bold text-white tracking-tight">Social Act</span>
                </div>
                <div className="relative z-10 space-y-8">
                    <h1 className="text-5xl font-extrabold text-white leading-tight">
                        Kết nối trái tim <br />
                        <span className="text-emerald-200">Lan tỏa yêu thương</span>
                    </h1>
                    <p className="text-emerald-50 text-lg max-w-md">
                        Nền tảng kết nối tình nguyện viên hàng đầu.
                    </p>
                    <div className="space-y-4 mt-8">
                        <Feature icon={Footprints} title="Giải chạy gây quỹ" desc="Mỗi bước chân là một đóng góp." />
                        <Feature icon={Trash2} title="Dọn dẹp môi trường" desc="Chung tay vì thành phố xanh." />
                        <Feature icon={HandHeart} title="Hoạt động bác ái" desc="Giúp đỡ những hoàn cảnh khó khăn." />
                    </div>
                </div>
                <div className="relative z-10 text-emerald-200 text-sm font-medium">
                    © 2025 Social Act Community.
                </div>
            </div>
  )
}

export default LeftVisual
