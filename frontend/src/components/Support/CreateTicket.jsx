import React from 'react'
import {
    FileText,
    Send// Icon cho Đã hủy
} from 'lucide-react';

const CreateTicket = ({handleSubmit, formData, setFormData, MAX_DESC_LENGTH}) => {
  return (
    <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-4">
                                        <h2 className="text-2xl font-bold text-slate-800 mb-6">Tạo yêu cầu hỗ trợ</h2>
                                        <form onSubmit={handleSubmit} className="space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="form-control">
                                                    <label className="label font-bold text-slate-700 text-sm">Vấn đề liên quan đến</label>
                                                    <select
                                                        className="select select-bordered w-full bg-white border-transparent outline-0 hover:border-green-600"
                                                        value={formData.category}
                                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                                    >
                                                        <option value="tech" className='hover:bg-slate-100'>Kỹ thuật / Lỗi Web</option>
                                                        <option value="account" className='hover:bg-slate-100' >Tài khoản & Đăng nhập</option>
                                                        <option value="event" className='hover:bg-slate-100'>Quản lý Sự kiện</option>
                                                        <option value="billing" className='hover:bg-slate-100'>Quyên góp & Tài chính</option>
                                                        <option value="other" className='hover:bg-slate-100'>Khác</option>
                                                    </select>
                                                </div>

                                                <div className="form-control">
                                                    <label className="label font-bold text-slate-700 text-sm">Mức độ ưu tiên</label>
                                                    <select
                                                        className="select select-bordered w-full bg-white border-transparent outline-0 hover:border-green-600"
                                                        value={formData.priority}
                                                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                                    >
                                                        <option value="low" className='hover:bg-emerald-200'>Thấp (Góp ý, hỏi đáp)</option>
                                                        <option value="medium" className='hover:bg-yellow-200'>Trung bình (Cần hỗ trợ)</option>
                                                        <option value="high" className='hover:bg-red-500'>Cao (Lỗi nghiêm trọng, bảo mật)</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="form-control">
                                                <label className="label font-bold text-slate-700 text-sm">Tiêu đề yêu cầu <span className="text-red-500">*</span></label>
                                                <input
                                                    type="text"
                                                    placeholder="VD: Không thể cập nhật ảnh đại diện..."
                                                    className="input input-bordered w-full font-bold bg-white focus:border-green-600 focus:outline-0 hover:border-green-600"
                                                    value={formData.title}
                                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                />
                                            </div>

                                            <div className="form-control">
                                                <label className="label font-bold text-slate-700 text-sm">
                                                    Mô tả chi tiết <span className="text-red-500">*</span>
                                                </label>
                                                <textarea
                                                    className="textarea textarea-bordered h-40 w-full resize-none bg-white focus:border-green-600 focus:outline-0 hover:border-green-600"
                                                    placeholder="Hãy mô tả chi tiết vấn đề bạn gặp phải, các bước để tái hiện lỗi..."
                                                    value={formData.desc}
                                                    maxLength={MAX_DESC_LENGTH}
                                                    onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
                                                ></textarea>
                                                <label className="label pt-1 pb-0">
                                                    <span className={`label-text-alt ml-auto ${formData.desc.length > MAX_DESC_LENGTH * 0.9 ? 'text-red-500 font-bold' : 'text-slate-400'}`}>
                                                        {formData.desc.length}/{MAX_DESC_LENGTH} ký tự
                                                    </span>
                                                </label>
                                            </div>

                                            <div className="form-control">
                                                <label className="label font-bold text-slate-700 text-sm">Đính kèm ảnh (Tùy chọn)</label>
                                                <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 cursor-pointer transition-colors">
                                                    <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                                                    <span className="text-sm text-slate-500">Kéo thả hoặc click để tải ảnh minh họa lỗi</span>
                                                </div>
                                            </div>

                                            <div className="pt-4">
                                                <button type="submit" className="btn bg-emerald-600 hover:bg-emerald-700 text-white border-none w-full md:w-auto gap-2 shadow-lg shadow-emerald-200">
                                                    <Send className="w-4 h-4" /> Gửi yêu cầu
                                                </button>
                                            </div>
                                        </form>
                                    </div>
  )
}

export default CreateTicket
