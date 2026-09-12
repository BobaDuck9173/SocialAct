import React, { useState } from 'react'
import { Toaster, toast } from 'react-hot-toast';
import {
    Building2, UploadCloud, CheckCircle2,
    FileText, Landmark, ArrowRight,
    Loader2, Users, Link as LinkIcon,
} from 'lucide-react';
import axios from 'axios';

const TaxVerification = ({ formData, setFormData, setStep, org_id, setOrgId, onValidateName }) => {
    const [isCheckingTax, setIsCheckingTax] = useState(false);

    const handleOrgTypeChange = (type) => {
        setFormData(prev => ({
            ...prev,
            orgType: type,
            taxCode: '',
            // orgName: '',
            // orgAddress: '',
            licenseFile: null,
            portfolioFile: null,
            socialLink: ''
        }));
        // if (selectedOrg) {
        //   setFormData(prev => ({
        //     ...prev,
        //     orgName: selectedOrg.name,
        //     orgAddress: selectedOrg.address
        //   }));
        // }
    };

    const handleFileChange = (field, file) => {
        setFormData(prev => ({ ...prev, [field]: file }));
        toast.success("Đã tải lên: " + file.name);
    };

    const checkTaxCode = async () => {
        if (formData.taxCode.length < 10) {
            toast.error("Mã số thuế không hợp lệ (ít nhất 10 số)");
            return;
        }
        setIsCheckingTax(true);
        //VIETQR API - CHECKING BUSSINESS NAME
        const vietQR_api = 'https://api.vietqr.io/v2/business/';
        const ttdn_api = '/api/company/';
        const mst = formData.taxCode;
        const url_vietqr_api = `${vietQR_api}${mst}`;
        const url_ttdn_api = `${ttdn_api}${mst}`;
        let vietqr_found = false;
        let ttdn_found = false;
        let business;
        let bs_register_date = '';
        console.log("vietqr url: ", url_vietqr_api);
        console.log("ttdn url: ", url_ttdn_api);

        await axios.get(url_vietqr_api, { timeout: 10000 }).then((res) => {
            // console.log(res);
            if (res.status === 200) {
                // console.log("VIETQR RESPONSE: ", res.data);
                business = res.data;
                console.log("Business name: ", business.data.name);
                console.log("Business address: ", business.data.address);
                vietqr_found = true;
            } else {
                toast.error("Không tìm thấy mã số thuế.");
            }
        }).catch((err) => {
            toast.error("Không tìm thấy mã số thuế.");
            console.log(err);
        })
        //THONGTINDOANHNGHIEP API - CHECKING TIME
        if (vietqr_found) {
            const foundName = business.data.name;

            // Gọi hàm kiểm tra từ Cha truyền xuống
            // Nếu hàm trả về false (dưới 80%) -> Dừng lại ngay
            if (onValidateName && !onValidateName(foundName)) {
                setIsCheckingTax(false);
                return; // Dừng hàm, cha sẽ tự reset và back step
            }


            await axios.get(url_ttdn_api, { timeout: 20000 }).then((res) => {
                // console.log(res);
                if (res.status === 200) {
                    // console.log("TTDN RESPONSE: ", res.data);
                    bs_register_date = res.data.NgayCap;
                    bs_register_date = bs_register_date.split('T')[0];
                    const year = bs_register_date.substring(0, 4);
                    const month = bs_register_date.substring(5, 7);
                    const day = bs_register_date.substring(8, 10);
                    bs_register_date = `${day}/${month}/${year}`;
                    console.log("bs_register_date: ", bs_register_date);
                    ttdn_found = true;
                } else {
                    toast.error("Không tra cứu được thông tin bổ sung.");
                }
            }).catch((err) => {
                toast.error("Không tra cứu được thông tin bổ sung.");
                console.log(err);
            })

            setIsCheckingTax(false);
        } else {
            // Nếu không tìm thấy ở bước 1 thì tắt loading và thoát
            setIsCheckingTax(false);
            return;
        }

        if (vietqr_found && ttdn_found) {
            setFormData(prev => ({
                ...prev,
                taxCode: mst,
                orgName: business.data.name,
                orgAddress: business.data.address
            }));
        }
    };

    const handleStep2Submit = async () => {
        // Validation Step 2
        if (formData.orgType === 'business') {
            if (!formData.orgName) return toast.error("Vui lòng xác thực Mã số thuế.");
            if (!formData.licenseFile) return toast.error("Vui lòng tải lên Giấy phép.");
        }
        if (formData.orgType === 'group') {
            if (!formData.orgName) return toast.error("Vui lòng nhập tên Nhóm/CLB.");
            if (!formData.portfolioFile) return toast.error("Vui lòng tải lên Hồ sơ năng lực.");
        }
        if (!formData.representativeName || !formData.representativeId || !formData.representativePhone) {
            return toast.error("Vui lòng nhập đầy đủ thông tin người đại diện.");
        }

        try {
            const res = await axios.post(
                "http://localhost:5001/authentication/organisation/create",
                { formData },
                { headers: { Authorization: `Bearer ${localStorage.getItem('jwt')}` } }
            );
            if (res.status === 201) {
                const id = res.data.inserted_id;
                toast.success(org_id);
                setOrgId(id);
                setStep(3); // Sang bước Ngân hàng
            }
        } catch (error) {
            console.log("Error found: ", error);
            toast.error("Có lỗi xảy ra, vui lòng thử lại!");
        }
    };

    return (
        <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <Toaster />
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-slate-800">Hồ sơ xác thực</h3>
            </div>

            {/* SWITCHER LOẠI HÌNH */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-6">
                <button onClick={() => handleOrgTypeChange('business')} className={`py-2 px-4 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${formData.orgType === 'business' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:bg-white/50'}`}><Building2 className="w-4 h-4" /> Doanh nghiệp / NGO</button>
                <button onClick={() => handleOrgTypeChange('group')} className={`py-2 px-4 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${formData.orgType === 'group' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:bg-white/50'}`}><Users className="w-4 h-4" /> Nhóm / CLB tự phát</button>
            </div>

            <div className="space-y-6">
                {/* DOANH NGHIỆP */}
                {formData.orgType === 'business' && (
                    <div className="space-y-6 animate-in fade-in">
                        <div className="form-control">
                            <label className="label font-bold text-slate-700 ">Mã số thuế <span className="text-red-500">*</span></label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <Landmark className="absolute left-3 top-2.5 bottom-2.5 w-5 h-5 text-slate-400 z-10" />
                                    <input type="text"
                                        className="input input-bordered w-full pl-10 font-mono font-bold text-slate-700 bg-white outline-0 border-slate-200 hover:border-emerald-500 focus:border-emerald-500"
                                        placeholder="VD: 0100109106"
                                        value={formData.taxCode}
                                        onChange={(e) => setFormData({ ...formData, taxCode: e.target.value, orgName: '' })} />
                                </div>
                                <button onClick={checkTaxCode} disabled={isCheckingTax || !formData.taxCode} className="btn btn-outline border-slate-300 hover:border-emerald-500 hover:bg-emerald-50 text-emerald-700">
                                    {isCheckingTax ? <Loader2 className="w-5 h-5 animate-spin" /> : "Kiểm tra"}
                                </button>
                            </div>
                        </div>
                        {formData.orgName && (
                            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                                <div className="flex items-start gap-3">
                                    <div className="bg-white p-2 rounded-full shadow-sm"><CheckCircle2 className="w-6 h-6 text-emerald-600" /></div>
                                    <div><h4 className="font-bold text-emerald-900 text-sm uppercase">Dữ liệu tìm thấy:</h4><p className="font-bold text-lg text-slate-800 leading-tight mt-1">{formData.orgName}</p><p className="text-sm text-slate-600 mt-1">{formData.orgAddress}</p></div>
                                </div>
                            </div>
                        )}
                        <div className="form-control">
                            <label className="label font-bold text-slate-700">Tải lên GPKD (Bản Scan) <span className="text-red-500">*</span></label>
                            <div onClick={() => handleFileChange('licenseFile', { name: 'GPKD_Scan.pdf' })} className={`h-24 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all ${formData.licenseFile ? 'bg-emerald-50 border-emerald-400' : 'border-slate-300 hover:border-emerald-400 hover:bg-slate-50'}`}>
                                {formData.licenseFile ? (<div className="flex items-center gap-2"><FileText className="w-5 h-5 text-emerald-600" /><span className="font-bold text-emerald-700 text-sm">{formData.licenseFile.name}</span></div>) : (<div className="flex flex-col items-center"><UploadCloud className="w-6 h-6 text-slate-400" /><span className="text-xs text-slate-500 mt-1">Bản scan màu có dấu đỏ</span></div>)}
                            </div>
                        </div>
                    </div>
                )}

                {/* NHÓM/CLB */}
                {formData.orgType === 'group' && (
                    <div className="space-y-6 animate-in fade-in">
                        <div className="form-control">
                            <label className="label font-bold text-slate-700">Tên Nhóm / Câu lạc bộ <span className="text-red-500">*</span></label>
                            <input type="text" className="input input-bordered w-full font-bold bg-white" placeholder="VD: CLB Tình Nguyện ABC..." value={formData.orgName} onChange={(e) => setFormData({ ...formData, orgName: e.target.value })} />
                        </div>
                        <div className="form-control">
                            <label className="label font-bold text-slate-700">Link hoạt động (Fanpage) <span className="text-red-500">*</span></label>
                            <div className="relative"><LinkIcon className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" /><input type="url" className="input input-bordered w-full pl-10 bg-white" placeholder="https://facebook.com/..." value={formData.socialLink} onChange={(e) => setFormData({ ...formData, socialLink: e.target.value })} /></div>
                        </div>
                        <div className="form-control">
                            <label className="label font-bold text-slate-700">Minh chứng hoạt động <span className="text-red-500">*</span></label>
                            <div onClick={() => handleFileChange('portfolioFile', { name: 'Ho_so_nang_luc.pdf' })} className={`h-24 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all ${formData.portfolioFile ? 'bg-emerald-50 border-emerald-400' : 'border-slate-300 hover:border-emerald-400 hover:bg-slate-50'}`}>
                                {formData.portfolioFile ? (<div className="flex items-center gap-2"><FileText className="w-5 h-5 text-emerald-600" /><span className="font-bold text-emerald-700 text-sm">{formData.portfolioFile.name}</span></div>) : (<div className="flex flex-col items-center"><UploadCloud className="w-6 h-6 text-slate-400" /><span className="text-xs text-slate-500 mt-1">PDF/Ảnh hoạt động/Thư bảo trợ</span></div>)}
                            </div>
                        </div>
                    </div>
                )}

                {/* NGƯỜI ĐẠI DIỆN */}
                <div className="divider">Người đại diện</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="form-control md:col-span-1"><label className="label text-xs font-bold text-slate-500">Họ và tên thật</label><input type="text" className="input input-bordered w-full bg-white" placeholder="Nguyễn Văn A" value={formData.representativeName} onChange={(e) => setFormData({ ...formData, representativeName: e.target.value })} /></div>
                    <div className="form-control md:col-span-1"><label className="label text-xs font-bold text-slate-500">Số CMND/CCCD</label><input type="text" className="input input-bordered w-full bg-white" placeholder="038xxxxxxxxx" value={formData.representativeId} onChange={(e) => setFormData({ ...formData, representativeId: e.target.value })} /></div>
                    <div className="form-control md:col-span-1"><label className="label text-xs font-bold text-slate-500">SĐT liên hệ</label><input type="tel" className="input input-bordered w-full bg-white" placeholder="09xx..." value={formData.representativePhone} onChange={(e) => setFormData({ ...formData, representativePhone: e.target.value })} /></div>
                </div>
            </div>

            <div className="flex justify-between mt-8">
                <button onClick={() => setStep(1)} className="btn btn-ghost text-slate-500">Quay lại</button>
                <button onClick={handleStep2Submit} className="btn bg-emerald-600 hover:bg-emerald-700 text-white border-none px-8 gap-2 shadow-lg">Tiếp tục <ArrowRight className="w-5 h-5" /></button>
            </div>
        </div>
    )
}

export default TaxVerification
