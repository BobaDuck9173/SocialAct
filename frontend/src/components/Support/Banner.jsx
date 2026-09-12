import React from 'react'
import {
    LifeBuoy,
} from 'lucide-react';

const Banner = () => {
    return (
        <div className="bg-linear-to-br from-emerald-600 to-teal-700 pb-24 pt-12 px-4 relative overflow-hidden">
            <div className="max-w-5xl mx-auto relative z-10 text-center text-white">
                <div className="inline-flex p-3 bg-white/10 rounded-2xl mb-4 backdrop-blur-sm shadow-inner">
                    <LifeBuoy className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-3xl font-bold mb-2">Trung tâm Hỗ trợ</h1>
                <p className="text-emerald-100 max-w-xl mx-auto text-lg">
                    Đội ngũ Social Act luôn sẵn sàng lắng nghe và giải quyết các vấn đề của bạn.
                </p>
            </div>

            {/* Decorative Circles */}
            <div className="absolute top-[-50%] left-[-10%] w-96 h-96 bg-white rounded-full blur-3xl opacity-10 mix-blend-overlay"></div>
            <div className="absolute bottom-[-50%] right-[-10%] w-96 h-96 bg-teal-300 rounded-full blur-3xl opacity-20"></div>
        </div>
    )
}

export default Banner
