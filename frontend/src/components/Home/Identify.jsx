import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import {
    Building2, MapPin, Search, UploadCloud, CheckCircle2,
    X, ArrowRight, Link as LinkIcon
} from 'lucide-react';
import axios from 'axios';

const GOONG_API_KEY = 'I5zlifBHrrgtbaiF7wxnyZrRbfFnMVB6WMr9h4oi';

// eslint-disable-next-line no-unused-vars
const Identify = ({ orgIndentified, setOrgIndentified, setStep, MOCK_PLACES_RESULTS }) => {
    const [isManualMode, setIsManualMode] = useState(false);
    const [selectedOrg, setSelectedOrg] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);

    useEffect(() => {
        // 1. Nếu đang ở chế độ thủ công hoặc đã chọn tổ chức rồi thì không tìm kiếm
        if (isManualMode || selectedOrg) return;

        // 2. Nếu ô nhập liệu trống hoặc quá ngắn, xóa kết quả
        if (!searchTerm || searchTerm.trim().length < 2) {
            setSearchResults([]);
            return;
        }

        // 3. Tạo bộ đếm thời gian (Delay 500ms)
        const delayDebounceFn = setTimeout(async () => {
            console.log("Đang gọi API Goong cho từ khóa:", searchTerm);
            const results = await searchPlaces(searchTerm);
            if (results) {
                setSearchResults(results);
            }
        }, 1000); // <-- Thời gian chờ (500ms)

        // 4. Cleanup function: Hủy bộ đếm cũ nếu searchTerm thay đổi trước khi hết 500ms
        return () => clearTimeout(delayDebounceFn);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchTerm, isManualMode, selectedOrg]);
    // Effect này sẽ chạy lại mỗi khi searchTerm thay đổi

    // Switch to Manual Mode Logic
    const switchToManual = () => {
        setIsManualMode(true);
        setSelectedOrg(null);
        // If user typed something in search, pre-fill the name
        if (searchTerm) {
            setOrgIndentified(prev => ({ ...prev, name: searchTerm }));
        }
    };

    // Switch to Search Mode Logic
    const switchToSearch = () => {
        setIsManualMode(false);
        setSearchTerm('');
        // Optional: Clear form data if switching back, or keep it
    };

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);

        // Nếu xóa sạch ô input, xóa luôn kết quả ngay lập tức để UI mượt hơn
        if (!value) {
            setSelectedOrg(null); // Reset lựa chọn nếu xóa text
            setSearchResults([]);
        }
    };

    const handleSelectOrg = (org) => {
        setSelectedOrg(org);
        setSearchTerm(org.name);
        setOrgIndentified(prev => ({ ...prev, name: org.name, address: formatAddress(org.name, org.formatted_address) }));
        setSearchResults([]);
    };

    const handleStep1Submit = () => {
        console.log("org indentified: ", orgIndentified);

        // If Manual Mode: Check input fields
        if (isManualMode) {
            if (!orgIndentified.name || orgIndentified.name.length < 3) return toast.error("Vui lòng nhập tên tổ chức hợp lệ");
            if (!orgIndentified.address || orgIndentified.address.length < 5) return toast.error("Vui lòng nhập địa chỉ cụ thể");
            setStep(2);
            return;
        }

        // If Search Mode: Check selection
        if (selectedOrg) {
            setStep(2);
        } else {
            toast.error("Vui lòng chọn tổ chức từ danh sách hoặc nhập thủ công");
        }
    };

    const searchPlaces = async (query) => {
        if (!query) return;

        try {
            const response = await axios.get('https://rsapi.goong.io/v2/place/autocomplete', {
                params: {
                    api_key: GOONG_API_KEY,
                    input: query,      // Từ khóa người dùng nhập
                    limit: 6,          // Yêu cầu: Giới hạn 6 kết quả
                }
            });

            if (response.data.status === 'OK') {
                // response.data.predictions là mảng chứa các địa điểm gợi ý
                console.log("Respose data:", response.data.predictions);
                const results = response.data.predictions;

                const promiseList = results.map(async (item) => {
                    const detail = await getPlaceDetail(item.place_id);
                    // Kết hợp thông tin gợi ý ban đầu với chi tiết vừa lấy được (nếu cần)
                    return { ...item, ...detail };
                });

                // 2. Dùng Promise.all để đợi TẤT CẢ các API chạy xong
                const place_detail_list = await Promise.all(promiseList);
                console.log("Place detail list: ", place_detail_list);
                return place_detail_list;
            }
        } catch (error) {
            console.error("Lỗi tìm kiếm Goong:", error);
            return [];
        }
    };

    const getPlaceDetail = async (id) => {
        try {
            const response = await axios.get('https://rsapi.goong.io/v2/place/detail', {
                params: {
                    api_key: GOONG_API_KEY,
                    place_id: id,
                    has_deprecated_administrative_unit: true,
                }
            });

            if (response.data.status === 'OK') {
                // response.data.predictions là mảng chứa các địa điểm gợi ý
                console.log("Kết quả lấy chi tiết:", response.data.result);
                return response.data.result;
            }
        } catch (error) {
            console.error("Lỗi tìm kiếm Goong:", error);
            return [];
        }
    }

    const formatAddress = (name, address) => {
        // 'g' (global): thay thế tất cả các chỗ xuất hiện (nếu lặp lại)
        // 'i' (case-insensitive): không phân biệt hoa thường (Vincom = vincom)
        const regex = new RegExp(name, 'i');
        //Thay thế từ khóa bằng chuỗi rỗng ""
        let result = address.replace(regex, "");
        //Xử lý khoảng trắng thừa
        result = result.replace(',',"");
        result = result.replace(/\s+/g, ' ').trim();

        return result;
    }

    return (
        <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold text-slate-800">Định danh Tổ chức</h3>
            </div>

            {/* TOGGLE BETWEEN MANUAL AND SEARCH */}
            {isManualMode ? (
                // --- MANUAL INPUT MODE ---
                <div className="mb-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="flex justify-between items-center mb-4">
                        <label className="label font-bold text-slate-700 p-0">Thông tin nhập liệu</label>
                        <button
                            onClick={switchToSearch}
                            className="text-xs text-emerald-600 hover:underline font-medium flex items-center gap-1"
                        >
                            <Search className="w-3 h-3" /> Quay lại tìm kiếm
                        </button>
                    </div>

                    {/* Input 1: Name */}
                    <div className="mb-4">
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Building2 className="h-5 w-5 text-slate-400" />
                            </div>
                            <input
                                type="text"
                                className="input input-bordered w-full pl-5 bg-white border-slate-200 outline-0"
                                placeholder="Nhập tên nhóm/tổ chức..."
                                value={orgIndentified.name}
                                onChange={(e) => setOrgIndentified(prev => ({ ...prev, name: e.target.value }))}
                            />
                        </div>
                    </div>

                    {/* Input 2: Address */}
                    <div>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <MapPin className="h-5 w-5 text-slate-400" />
                            </div>
                            <input
                                type="text"
                                className="input input-bordered w-full pl-5 bg-white border-slate-200 outline-0"
                                placeholder="Nhập địa chỉ trụ sở..."
                                value={orgIndentified.address}
                                onChange={(e) => setOrgIndentified(prev => ({ ...prev, address: e.target.value }))}
                            />
                        </div>
                        <p className="text-xs text-slate-400 mt-2 ml-1">*Vui lòng nhập chính xác để chúng tôi xác thực.</p>
                    </div>
                </div>
            ) : (
                // --- SEARCH MODE ---
                <div className="mb-8">
                    <label className="label font-bold text-slate-700 mb-1">Tìm tên nhóm/tổ chức</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-9999">
                            <Search className="h-5 w-5 text-emerald-600" />
                        </div>
                        <input
                            type="text"
                            className='input input-bordered w-full pl-13 bg-white text-base-300 outline-0 border-slate-200'
                            placeholder="Nhập tên để tìm kiếm..."
                            value={searchTerm}
                            onChange={handleSearch}
                            disabled={!!selectedOrg}
                        />
                        {selectedOrg && (
                            <button
                                onClick={() => {
                                    setSelectedOrg(null);
                                    setSearchTerm('');
                                    setOrgIndentified(prev => ({ ...prev, name: '', address: '' }));
                                }}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-red-500"><X className="h-5 w-5" />
                            </button>)}
                    </div>

                    <div className="mt-2 text-xs text-slate-500 flex justify-between items-center">
                        <span>*Gợi ý từ Google Maps</span>
                        <button className="text-emerald-600 hover:underline font-medium" onClick={switchToManual}>Không tìm thấy? Nhập thủ công</button>
                    </div>

                    {/* Search Results Dropdown */}
                    {searchResults.length > 0 && !selectedOrg && (
                        <div className="absolute z-50 w-2/3 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 max-h-[53vh] overflow-y-auto overflow-x-auto">
                            {searchResults.map(item => (
                                <div
                                    key={item.place_id} onClick={() => handleSelectOrg(item)}
                                    className="p-4 hover:bg-emerald-50 cursor-pointer border-b border-slate-50 last:border-0">
                                    <div className="font-bold text-slate-700">{item.name}</div>
                                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                                        <MapPin className="w-3 h-3" /> {formatAddress(item.name, item.formatted_address)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Show selected result card ONLY in Search Mode */}
            {!isManualMode && selectedOrg && (
                <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 mb-8 animate-in fade-in slide-in-from-top-2">
                    <h4 className="font-bold text-slate-700 mb-2 flex gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-600" /> Đã chọn: {selectedOrg.name}</h4>
                    <p className="text-sm text-slate-500">{formatAddress(selectedOrg.name, selectedOrg.formatted_address) || 'Chưa có địa chỉ'}</p>
                </div>
            )}

            <div className="flex justify-end mt-4">
                <button
                    onClick={handleStep1Submit}
                    className="btn bg-emerald-600 hover:bg-emerald-700 text-white border-none gap-2"
                >
                    Tiếp tục <ArrowRight className="w-5 h-5" />
                </button>
            </div>
        </div>
    )
}

export default Identify
