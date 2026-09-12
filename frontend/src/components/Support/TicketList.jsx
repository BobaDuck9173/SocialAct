import React from 'react'
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import {
    CheckCircle2,
    MessageSquare,
    ChevronRight
} from 'lucide-react';

const TicketList = ({isLoadingList, activeTab, tickets, setSelectedTicket}) => {
    return (
        <div className="animate-in fade-in slide-in-from-bottom-4">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800">{activeTab === 'active' ? 'Yêu cầu đang xử lý' : 'Lịch sử yêu cầu'}</h2>
                <div className="join">
                    {/* Filter UI - Có thể implement logic sau */}
                    {isLoadingList && <span className="loading loading-spinner text-emerald-600 ml-2"></span>}
                </div>
            </div>
            <div className="space-y-3">
                {tickets.map(ticket => (
                    <div key={ticket.id} onClick={() => setSelectedTicket(ticket)} className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-all cursor-pointer group hover:border-emerald-200">
                        <div className="flex justify-between items-start mb-2"><div className="flex items-center gap-2"><span className="font-mono text-xs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{ticket.id}</span><StatusBadge status={ticket.status} /></div><span className="text-xs text-slate-400">{ticket.lastUpdate || ticket.date}</span></div>
                        <h3 className="text-lg font-bold text-slate-800 group-hover:text-emerald-700 mb-1">{ticket.title}</h3>
                        <div className="flex items-center justify-between mt-3 text-sm text-slate-500">
                            <div className="flex gap-4"><span>Danh mục: {ticket.category}</span><PriorityBadge level={ticket.priority} /></div>
                            {activeTab === 'active' ?
                                <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg"><MessageSquare className="w-3 h-3" /> Chat</div> :
                                <button className="text-xs flex items-center hover:text-emerald-600">Xem chi tiết <ChevronRight className="w-3 h-3 ml-1" /></button>
                            }
                        </div>
                    </div>
                ))}
                {tickets.length === 0 && !isLoadingList && (
                    <div className="text-center py-20 bg-slate-50 rounded-2xl border border-dashed border-slate-300"><div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400"><CheckCircle2 className="w-8 h-8" /></div><h3 className="font-bold text-slate-700">Chưa có dữ liệu</h3><p className="text-sm text-slate-500 mt-1">Bạn không có yêu cầu nào ở trạng thái này.</p></div>
                )}
            </div>
        </div>
    )
}

export default TicketList
