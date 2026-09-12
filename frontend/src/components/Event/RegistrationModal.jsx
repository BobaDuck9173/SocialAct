import React from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';
import {
  Info,
  X,
  Shirt,
  Droplets
} from 'lucide-react';

const RegistrationModal = ({ isOpen, onClose, setIsRegistered, eventId }) => {
    const handleRegisterEvent = async (eventId) => {
        await axios.post('http://localhost:5001/event/detail/participant', { eventId }, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem('jwt')}`
            }
        }).then((res) => {
            if (res.status === 201) {
                console.log("Event created successfully:", res.data);
                if (res.data.auto)
                    toast.success("Đăng ký tham gia thành công!");
                else
                    toast.success("Yêu cầu tham gia thành công!");
                setIsRegistered(true);
            }
            onClose();
        }).catch((err) => {
            toast.error("Yêu cầu tham gia thất bại. Vui lòng thử lại.");
            console.log(err);
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="bg-emerald-600 p-4 flex justify-between items-center text-white">
                    <h3 className="font-bold text-lg">Đăng ký tham gia</h3>
                    <button className="hover:bg-white/20 p-1 rounded-full"><X className="w-5 h-5" /></button>
                </div>

                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                    <div className="alert bg-blue-50 text-blue-800 text-sm border-blue-100">
                        <Info className="w-4 h-4" /> Thông tin cá nhân sẽ được bảo mật và chỉ dùng cho công tác tổ chức.
                    </div>

                    <div className="form-control">
                        <label className="label font-medium">Chọn cự ly chạy</label>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2 border p-3 rounded-lg cursor-pointer flex-1 hover:border-emerald-500 has-checked:border-emerald-500 has-checked:bg-emerald-50 transition-all">
                                <input type="radio" name="distance" className="radio radio-success radio-sm" defaultChecked />
                                <span className="text-sm font-bold">5KM (Vui vẻ)</span>
                            </label>
                            <label className="flex items-center gap-2 border p-3 rounded-lg cursor-pointer flex-1 hover:border-emerald-500 has-checked:border-emerald-500 has-checked:bg-emerald-50 transition-all">
                                <input type="radio" name="distance" className="radio radio-success radio-sm" />
                                <span className="text-sm font-bold">10KM (Thử thách)</span>
                            </label>
                        </div>
                    </div>

                    <div className="form-control">
                        <label className="label font-medium">
                            <span className="flex items-center gap-2"><Shirt className="w-4 h-4 text-slate-500" /> Size áo sự kiện</span>
                        </label>
                        <select className="select select-bordered w-full">
                            <option disabled selected>Chọn kích cỡ...</option>
                            <option>S (Dưới 50kg)</option>
                            <option>M (50-65kg)</option>
                            <option>L (65-75kg)</option>
                            <option>XL (Trên 75kg)</option>
                        </select>
                    </div>

                    <div className="form-control">
                        <label className="label font-medium">
                            <span className="flex items-center gap-2"><Droplets className="w-4 h-4 text-slate-500" /> Nhóm máu (Không bắt buộc)</span>
                        </label>
                        <select className="select select-bordered w-full">
                            <option disabled selected>Chọn nhóm máu...</option>
                            <option>A</option>
                            <option>B</option>
                            <option>O</option>
                            <option>AB</option>
                            <option>Không rõ</option>
                        </select>
                    </div>

                    <div className="form-control">
                        <label className="label font-medium">Ghi chú cho BTC</label>
                        <textarea className="textarea textarea-bordered h-24" placeholder="Ví dụ: Tôi ăn chay, Tôi cần hỗ trợ y tế..."></textarea>
                    </div>
                </div>

                <div className="p-4 border-t bg-slate-50 flex gap-3 justify-end">
                    <button onClick={onClose} className="btn btn-ghost text-slate-500">Hủy bỏ</button>
                    <button onClick={() => { handleRegisterEvent(eventId) }} className="btn bg-emerald-600 hover:bg-emerald-700 text-white border-none shadow-lg">Xác nhận đăng ký</button>
                </div>
            </div>
        </div>
    );
};

export default RegistrationModal
