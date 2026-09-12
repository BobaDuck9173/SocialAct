import React from 'react'
import {
  Calendar,
  Clock,
  Image as ImageIcon
} from 'lucide-react';

const Timeline = ({ACTIVITIES_HISTORY}) => {
  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                {ACTIVITIES_HISTORY.map(act => (
                  <div key={act.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex gap-4 hover:border-emerald-200 transition-all group">
                    <div className="w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-slate-100"><img src={act.image} alt={act.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /></div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start"><h4 className="font-bold text-slate-800 text-lg group-hover:text-emerald-700 transition-colors">{act.title}</h4><span className={`text-xs font-bold px-2 py-1 rounded-full ${act.status === 'Hoàn thành' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>{act.status}</span></div>
                        <p className="text-sm text-slate-500 mt-1">Vai trò: <span className="font-medium text-slate-700">{act.role}</span></p>
                      </div>
                      <div className="flex items-center justify-between mt-3 text-sm"><span className="text-slate-400 flex items-center gap-1"><Calendar className="w-4 h-4" /> {act.date}</span>{act.hoursed && (<span className="text-emerald-600 font-bold flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-lg"><Clock className="w-3 h-3" /> +{act.hoursed} giờ</span>)}</div>
                    </div>
                  </div>
                ))}
              </div>
  )
}

export default Timeline
