import React from 'react';
import {
    Calendar, Users, Download, Image as ImageIcon,
    TrendingUp, Leaf, FileText, ChevronDown,
    AlertTriangle, ThumbsDown
} from 'lucide-react';

const REPORT_DATA = {
    growth: [
        { month: "T1", hours: 150 },
        { month: "T2", hours: 200 },
        { month: "T3", hours: 180 },
        { month: "T4", hours: 320 },
        { month: "T5", hours: 450 },
        { month: "T6", hours: 600 }, // Cao điểm Mùa hè xanh
        { month: "T7", hours: 550 },
    ],
    impactMetrics: [
        { id: 1, label: "Số sự kiện tháng này", value: "4", unit: "sự kiện", icon: Calendar, color: "text-blue-600", bg: "bg-blue-100", trend: "+1 so với T11" },
        { id: 2, label: "Số bài viết tháng này", value: "18", unit: "bài đăng", icon: FileText, color: "text-indigo-600", bg: "bg-indigo-100", trend: "+5 bài" },
        { id: 3, label: "Tỉ lệ tương tác", value: "24.5%", unit: "", icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-100", trend: "↗ 2.1%" },
        { id: 4, label: "Tỉ lệ tham gia thực tế", value: "88%", unit: "check-in", icon: Users, color: "text-purple-600", bg: "bg-purple-100", trend: "↘ 5%" },
        { id: 5, label: "Sự kiện bị từ chối/cảnh cáo", value: "0", unit: "lần", icon: AlertTriangle, color: "text-red-600", bg: "bg-red-100", trend: "An toàn" },
        { id: 6, label: "Khiếu nại từ người tham gia", value: "1", unit: "lượt", icon: ThumbsDown, color: "text-orange-600", bg: "bg-orange-100", trend: "Cần xử lý" },
    ]
};


const Reports = () => {
    return (
        <div className="space-y-8">
            {/* Reports Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                        <span>Dữ liệu cập nhật lần cuối: 15/12/2025</span>
                    </div>
                    <div className="flex gap-3">
                        <button className="btn btn-sm btn-outline bg-white border-gray-300 font-normal text-gray-600 gap-2">
                            Năm nay <ChevronDown size={14} />
                        </button>
                        <button className="btn btn-sm btn-outline bg-white border-gray-300 font-normal text-gray-600 gap-2">
                            Tất cả sự kiện <ChevronDown size={14} />
                        </button>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="btn btn-sm bg-white border-gray-300 text-gray-700 hover:bg-gray-50 gap-2">
                        <Download size={16} /> Xuất Excel
                    </button>
                    <button className="btn btn-sm bg-emerald-600 border-none text-white hover:bg-emerald-700 gap-2">
                        <Download size={16} /> Xuất PDF
                    </button>
                </div>
            </div>

            {/* Impact Metrics Cards */}
            <div>
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Leaf size={18} className="text-emerald-600" /> Thống kê hiệu quả hoạt động
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {REPORT_DATA.impactMetrics.map(metric => (
                        <div key={metric.id} className="card bg-white border border-gray-200 shadow-sm p-4">
                            <div className="flex justify-between items-start mb-3">
                                <div className={`p-2 rounded-lg ${metric.bg} ${metric.color}`}>
                                    <metric.icon size={20} />
                                </div>
                                <span className="badge badge-sm border-none bg-gray-100 text-gray-600 font-medium">{metric.trend}</span>
                            </div>
                            <div className="text-2xl font-bold text-gray-800">{metric.value} <span className="text-sm font-normal text-gray-400">{metric.unit}</span></div>
                            <div className="text-xs text-gray-500 mt-1">{metric.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Growth Chart (Bar Chart Simulation) */}
                <div className="lg:col-span-3 card bg-white border border-gray-200 shadow-sm rounded-xl p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                            <TrendingUp size={18} className="text-blue-600" /> Tăng trưởng giờ hoạt động
                        </h3>
                        <div className="flex gap-3 text-xs">
                            <div className="flex items-center gap-1"><span className="w-3 h-3 bg-emerald-500 rounded-sm"></span> Giờ TN</div>
                        </div>
                    </div>

                    {/* Mock Chart */}
                    <div className="h-64 flex items-end justify-between gap-4 px-2">
                        {REPORT_DATA.growth.map((item, idx) => (
                            <div key={idx} className="flex-1 flex flex-col justify-end gap-1 group relative">
                                <div className="w-full bg-emerald-500 rounded-t-sm hover:bg-emerald-600 transition-all" style={{ height: `${(item.hours / 600) * 100}%` }}></div>
                                <div className="text-xs text-gray-400 text-center mt-2">{item.month}</div>
                                {/* Tooltip */}
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-gray-800 text-white text-xs p-2 rounded hidden group-hover:block z-10 w-24 text-center">
                                    {item.hours}h
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Logs Table */}
            <div className="card bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                    <h3 className="font-bold text-gray-800 text-sm">Nhật ký hoạt động gần đây</h3>
                    <button className="text-xs text-emerald-600 hover:underline">Xem toàn bộ lịch sử</button>
                </div>
                <table className="table w-full text-sm">
                    <tbody>
                        <tr className="hover:bg-gray-50">
                            <td className="text-gray-500">15/12/2025</td>
                            <td><span className="badge badge-success badge-xs mr-2"></span> Đã hoàn thành chiến dịch <span className="font-bold">Mùa Hè Xanh 2025</span></td>
                            <td className="text-right font-medium">+150 TNV</td>
                        </tr>
                        <tr className="hover:bg-gray-50">
                            <td className="text-gray-500">05/12/2025</td>
                            <td><span className="badge badge-warning badge-xs mr-2"></span> Xuất báo cáo hoạt động Quý 4</td>
                            <td className="text-right font-medium text-gray-400">System</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default Reports
