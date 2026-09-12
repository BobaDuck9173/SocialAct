import React from 'react';
import {
  Search, CheckCircle2,
  Video, Link as LinkIcon, Clock
} from 'lucide-react';

const Success = ({formData, onClose}) => {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center animate-in zoom-in duration-500 py-10">
              <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mb-6 ring-8 ring-emerald-50">
                <CheckCircle2 className="w-12 h-12 text-emerald-600" />
              </div>
              <h3 className="text-3xl font-bold text-slate-800 mb-2">Hồ sơ đang được xử lý!</h3>
              <div className="max-w-md mb-8 space-y-3 text-slate-600">
                <p>Cảm ơn <strong>{formData.orgName}</strong>.</p>
                <div className="bg-slate-50 p-4 rounded-xl text-sm border border-slate-200 text-left space-y-2">
                  {formData.orgType === 'business' ? (
                    <>
                      <p className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Hệ thống đang đối chiếu MST & Khoản tiền.</p>
                      <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-orange-500" /> Kết quả Tích Xanh sẽ có trong 24h.</p>
                    </>
                  ) : (
                    <>
                      <p className="flex items-center gap-2"><Search className="w-4 h-4 text-blue-600" /> Admin đang thẩm định Link Fanpage.</p>
                      <p className="flex items-center gap-2"><Video className="w-4 h-4 text-blue-600" /> Lịch hẹn Video Call sẽ được gửi qua Zalo.</p>
                    </>
                  )}
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="btn btn-outline border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-white">Về trang chủ</button>
              </div>
            </div>
  )
}

export default Success
