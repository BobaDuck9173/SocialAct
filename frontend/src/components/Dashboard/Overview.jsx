import React from 'react'
import StatCard from './StatCard';

const Overview = ({MOCK_STATS}) => {
    return (
        <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {MOCK_STATS.map((stat, index) => (
                    <StatCard key={index} {...stat} />
                ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="card bg-white shadow-sm border border-gray-100 lg:col-span-2 rounded-2xl">
                    <div className="card-body">
                        <h2 className="card-title text-gray-800 font-bold">Biểu đồ quyên góp (2024)</h2>
                        <div className="h-64 flex items-end justify-between gap-2 mt-4">
                            {[40, 65, 45, 80, 55, 90, 70, 85, 60, 75, 50, 95].map((h, i) => (
                                <div key={i} className="w-full bg-emerald-50 rounded-t-lg hover:bg-emerald-100 transition-colors relative group">
                                    <div
                                        className="absolute bottom-0 w-full bg-emerald-500 rounded-t-lg transition-all duration-500 group-hover:bg-emerald-600 shadow-[0_0_10px_rgba(52,211,153,0.3)]"
                                        style={{ height: `${h}%` }}
                                    ></div>
                                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-gray-400 font-medium">T{i + 1}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl">
                    <div className="card-body">
                        <h2 className="card-title text-gray-800 font-bold">Phân bổ nguồn quỹ</h2>
                        <div className="flex flex-col gap-4 mt-4">
                            <div>
                                <div className="flex justify-between text-sm mb-1 font-medium text-gray-600"><span>Y tế</span><span>45%</span></div>
                                <progress className="progress progress-success w-full h-2.5" value="45" max="100"></progress>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-1 font-medium text-gray-600"><span>Giáo dục</span><span>30%</span></div>
                                <progress className="progress progress-info w-full h-2.5" value="30" max="100"></progress>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-1 font-medium text-gray-600"><span>Cứu trợ khẩn cấp</span><span>15%</span></div>
                                <progress className="progress progress-warning w-full h-2.5" value="15" max="100"></progress>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-1 font-medium text-gray-600"><span>Khác</span><span>10%</span></div>
                                <progress className="progress progress-error w-full h-2.5" value="10" max="100"></progress>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Overview;
