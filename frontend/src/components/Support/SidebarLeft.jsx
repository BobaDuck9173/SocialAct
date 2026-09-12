import React from 'react'
import {
    Plus,
    Clock,
    CheckCircle2,
    AlertCircle// Icon cho Đã hủy
} from 'lucide-react';

const SidebarLeft = ({setActiveTab, setSelectedTicket, activeTab, selectedTicket}) => {
  return (
    <div className="w-full md:w-64 bg-slate-100 border-r border-slate-100 p-4 md:py-8 flex flex-col gap-1">
                        <button
                            onClick={() => { setActiveTab('create'); setSelectedTicket(null); }}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left
                ${activeTab === 'create' ? 'bg-emerald-100 text-emerald-800' : 'text-slate-500 hover:bg-slate-200 hover:cursor-pointer hover:text-emerald-600'}`}
                        >
                            <Plus className="w-5 h-5" />
                            Gửi yêu cầu mới
                        </button>

                        <button
                            onClick={() => { setActiveTab('active'); setSelectedTicket(null); }}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left justify-between group
                ${activeTab === 'active' && !selectedTicket ? 'bg-emerald-100 text-emerald-800' : 'text-slate-500 hover:bg-slate-200 hover:cursor-pointer hover:text-emerald-600'}`}
                        >
                            <div className="flex items-center gap-3">
                                <Clock className="w-5 h-5" />
                                Đang xử lý
                            </div>
                        </button>

                        <button
                            onClick={() => { setActiveTab('history'); setSelectedTicket(null); }}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left justify-between group
                ${activeTab === 'history' && !selectedTicket ? 'bg-emerald-100 text-emerald-800' : 'text-slate-500 hover:bg-slate-200 hover:cursor-pointer hover:text-emerald-600'}`}
                        >
                            <div className="flex items-center gap-3">
                                <CheckCircle2 className="w-5 h-5" />
                                Lịch sử
                            </div>
                        </button>

                        <div className="mt-auto pt-8 px-4">
                            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                <h4 className="font-bold text-blue-900 mb-1 flex items-center gap-2 text-sm"><AlertCircle className="w-4 h-4" /> Mẹo nhanh</h4>
                                <p className="text-xs text-blue-700 leading-relaxed">
                                    Bạn có thể xem mục <strong>Câu hỏi thường gặp (FAQ)</strong> trước khi gửi yêu cầu để tiết kiệm thời gian.
                                </p>
                            </div>
                        </div>
                    </div>
  )
}

export default SidebarLeft
