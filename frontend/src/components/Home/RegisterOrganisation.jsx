/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import {
  Building2, MapPin, Search, UploadCloud, CheckCircle2,
  FileText, Globe, Phone, Mail, X, AlertCircle, Landmark, ArrowRight,
  Loader2, UserCheck, Users, Video, Link as LinkIcon, Clock, QrCode, Copy, Shield
} from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import Identify from './Identify.jsx';
import TaxVerification from './TaxVerification.jsx';
import BankTransfer from './BankTransfer.jsx';
import Success from './Success.jsx';
import axios from 'axios';

// --- MOCK DATABASE ---
const MOCK_GOV_DATABASE = {
  '0100109106': {
    name: "TẬP ĐOÀN VIỄN THÔNG QUÂN ĐỘI (VIETTEL)",
    address: "Số 1, Giang Văn Minh, P. Kim Mã, Q. Ba Đình, TP. Hà Nội",
    representative: "Tào Đức Thắng",
    status: "Đang hoạt động"
  },
  '0300588569': {
    name: "CÔNG TY CỔ PHẦN SỮA VIỆT NAM (VINAMILK)",
    address: "10 Tân Trào, Phường Tân Phú, Quận 7, TP Hồ Chí Minh",
    representative: "Mai Kiều Liên",
    status: "Đang hoạt động"
  }
};


// Mock Google Search
const MOCK_PLACES_RESULTS = [
  { id: "p1", name: "TẬP ĐOÀN VIỄN THÔNG QUÂN ĐỘI (VIETTEL)", address: "Số 1, Giang Văn Minh, TP. Hà Nội", phone: "024 3822 4030", website: "redcross.org.vn" },
  { id: "p2", name: "CLB Tình Nguyện Mùa Hè Xanh", address: "ĐH Bách Khoa HN", phone: "0909 123 456", website: "facebook.com/mhx" },
  { id: "p3", name: "Công ty Cổ phần Sữa Việt Nam (Vinamilk)", address: "10 Tân Trào, TP.HCM", phone: "028 5415 5555", website: "vinamilk.com.vn" }
];

const STEPS = [
  { id: 1, title: "Định danh" },
  { id: 2, title: "Pháp lý" },
  { id: 3, title: "Ngân hàng" },
  { id: 4, title: "Hoàn tất" }
];

const OrgRegister = ({ isOpen, onClose, userId }) => {
  if (!isOpen) return null;

  const [org_id, setOrgId] = useState('');
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [code, setCode] = useState('');

  const [orgIndentified, setOrgIndentified] = useState({
    name: '',
    address: ''
  })

  // Form Data
  const [formData, setFormData] = useState({
    orgType: 'business', // 'business' | 'group'
    taxCode: '',
    orgName: '',
    orgAddress: '',
    licenseFile: null,
    portfolioFile: null,
    socialLink: '',
    authLetterFile: null,
    representativeName: '',
    representativeId: '',
    representativePhone: ''
  });

  const closeCancelPayment = async () => {
    if (step == 3) {
      console.log("Canceling order: ", code);
      try {
        await axios.post(
          "http://localhost:5001/authentication/verify/payment/cancel",
          { orderCode: code },
          { headers: { Authorization: `Bearer ${localStorage.getItem('jwt')}` } }
        );
      } catch (error) {
        console.error("Lỗi hủy:", error);
      }
    }

    onClose();
  }

  const handleCheckNameMatch = (foundName) => {
    // So sánh tên từ Bước 1 (orgIndentified.name) với tên tìm thấy ở Bước 2 (foundName)
    const matchRate = similarity(orgIndentified.name, foundName);
    console.log(`Độ trùng khớp: ${(matchRate * 100).toFixed(2)}%`);

    if (matchRate < 0.6) { // Dưới 60%
      toast.error("Bạn đang đăng ký tổ chức với thông tin không chính xác!");

      // Reset dữ liệu input của Bước 2
      setOrgId('');
      setFormData(prev => ({
        ...prev,
        taxCode: '',
        orgName: '',
        orgAddress: '',
        representativeName: ''
      }));

      // Buộc quay lại Bước 1
      setStep(1);
      return false; // Trả về false để chặn việc đi tiếp
    }
    return true; // Trả về true để cho phép đi tiếp
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <Toaster />

      <div className="bg-white w-full max-w-6xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row md:h-185 animate-in zoom-in-95 duration-200 relative">
        <button onClick={() => { closeCancelPayment(); }} className="absolute top-4 right-4 z-50 btn btn-sm btn-circle btn-ghost hover:bg-red-400 ">
          <X className="w-5 h-5 text-slate-800" />
        </button>

        {/* LEFT: GUIDE */}
        <div className="w-full md:w-1/3 bg-emerald-600 p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-6">
              <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm"><Building2 className="w-6 h-6 text-white" /></div>
              <span className="font-bold text-xl">Social Act Biz</span>
            </div>
            <h2 className="text-3xl font-bold mb-4">Đăng ký Đối tác</h2>

            {/* Step Indicator */}
            <div className="space-y-6 mt-8">
              {STEPS.map((s, i) => (
                <div key={s.id} className={`flex items-center gap-3 ${step >= s.id ? 'opacity-100' : 'opacity-40'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border-2 ${step >= s.id ? 'bg-white text-emerald-600 border-white' : 'border-white text-white'}`}>
                    {step > s.id ? <CheckCircle2 className="w-5 h-5" /> : s.id}
                  </div>
                  <span className="font-medium">{s.title}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="absolute bottom-[-10%] right-[-10%] w-48 h-48 bg-emerald-500 rounded-full blur-3xl opacity-50"></div>
        </div>

        {/* RIGHT: FORM AREA */}
        <div className="w-full md:w-2/3 p-8 md:p-12 relative">

          {/* STEP 1: GOOGLE MAPS SEARCH */}
          {step === 1 && (
            <>
              <Identify orgIndentified={orgIndentified} setOrgIndentified={setOrgIndentified} setStep={setStep} MOCK_PLACES_RESULTS={MOCK_PLACES_RESULTS} />
            </>
          )}

          {/* STEP 2: PHÁP LÝ & XÁC THỰC */}
          {step === 2 && (
            <>
              <TaxVerification formData={formData} setFormData={setFormData} setStep={setStep} MOCK_GOV_DATABASE={MOCK_GOV_DATABASE} org_id={org_id} setOrgId={setOrgId} onValidateName={handleCheckNameMatch}/>
            </>
          )}

          {/* STEP 3: BANK VERIFICATION (MỚI) */}
          {step === 3 && (
            <>
              <BankTransfer formData={formData} setStep={setStep} setCode={setCode} orgId={org_id} />
            </>
          )}

          {/* STEP 4: SUCCESS */}
          {step === 4 && (
            <>
              <Success formData={formData} onClose={onClose} />
            </>
          )}

        </div>
      </div>
    </div>
  );
};

export default OrgRegister;


const similarity = (s1, s2) => {
  if (!s1 || !s2) return 0;
  const longer = s1.length > s2.length ? s1 : s2;
  const shorter = s1.length > s2.length ? s2 : s1;
  const longerLength = longer.length;
  if (longerLength === 0) return 1.0;

  const editDistance = (str1, str2) => {
    str1 = str1.toLowerCase();
    str2 = str2.toLowerCase();
    const costs = [];
    for (let i = 0; i <= str1.length; i++) {
      let lastValue = i;
      for (let j = 0; j <= str2.length; j++) {
        if (i === 0) costs[j] = j;
        else if (j > 0) {
          let newValue = costs[j - 1];
          if (str1.charAt(i - 1) !== str2.charAt(j - 1)) {
            newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
          }
          costs[j - 1] = lastValue;
          lastValue = newValue;
        }
      }
      if (i > 0) costs[str2.length] = lastValue;
    }
    return costs[str2.length];
  };

  return (longerLength - editDistance(longer, shorter)) / parseFloat(longerLength);
};