import React from 'react'
import {
    BarChart3,
    Image as ImageIcon
} from 'lucide-react';
import StatCard from './StatCard';

const UserOverview = ({ MOCK_USER_STATS, setSecurityFilter, setActiveTab, setUsersFilter }) => {
    return (
        <div className="space-y-6 animate-fade-in">
            <h3 className="font-bold text-lg text-emerald-800 flex items-center gap-2">
                <BarChart3 size={24} /> Thống kê người dùng
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {MOCK_USER_STATS.map((stat, index) => (
                    <StatCard
                        key={index}
                        {...stat}
                        actionLabel={stat.action}
                        onClick={() => {
                            if (stat.id === 'restricted') {
                                setSecurityFilter('restricted');
                                setActiveTab('users-security');
                            }
                            if (stat.id === 'new') {
                                setUsersFilter('new');
                                setActiveTab('users-info');
                            }
                            if (stat.id === 'kyc') {
                                setActiveTab('users-kyc');
                            }
                        }}
                    />
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl">
                    <div className="card-body">
                        <h4 className="card-title text-gray-700 text-base">Tăng trưởng người dùng (Tháng 5)</h4>
                        <div className="h-48 flex items-end justify-around gap-2 mt-4">
                            {[20, 40, 30, 70, 50, 90, 80].map((h, i) => (
                                <div key={i} className="w-8 bg-blue-100 rounded-t-md hover:bg-blue-200 transition-all relative">
                                    <div className="absolute bottom-0 w-full bg-blue-500 rounded-t-md" style={{ height: `${h}%` }}></div>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-between text-xs text-gray-400 mt-2">
                            <span>Tuần 1</span><span>Tuần 2</span><span>Tuần 3</span><span>Tuần 4</span>
                        </div>
                    </div>
                </div>

                {/* <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl">
                    <div className="card-body">
                        <h4 className="card-title text-gray-700 text-base">Phân loại tài khoản</h4>
                        <div className="flex items-center gap-4 mt-2">
                            <div className="flex-1 space-y-3">
                                <div>
                                    <div className="flex justify-between text-sm font-medium"><span>Cá nhân</span><span>60%</span></div>
                                    <progress className="progress progress-primary w-full h-2" value="60" max="100"></progress>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm font-medium"><span>Tổ chức</span><span>25%</span></div>
                                    <progress className="progress progress-secondary w-full h-2" value="25" max="100"></progress>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm font-medium"><span>Tình nguyện viên</span><span>15%</span></div>
                                    <progress className="progress progress-accent w-full h-2" value="15" max="100"></progress>
                                </div>
                            </div>
                        </div>
                    </div>
                </div> */}
                <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl">
                    <div className="card-body">
                        <h4 className="card-title text-gray-700 text-base">Phân loại tài khoản</h4>
                        <div className="flex flex-col md:flex-row items-center justify-center gap-8 mt-4">
                            <div className="relative w-48 h-48 rounded-full shadow-inner"
                                style={{
                                    background: `conic-gradient(
                                #10b981 0% 60%, 
                                #3b82f6 60% 85%, 
                                #f59e0b 85% 100%
                              )`
                                }}
                            >
                                <div className="absolute inset-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                                    <div className="text-center">
                                        <span className="text-gray-400 text-xs font-medium">TỔNG</span>
                                        <div className="text-2xl font-bold text-gray-800">12,345</div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-4 w-full md:w-auto">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm"></div>
                                    <div className="flex-1">
                                        <div className="text-sm font-bold text-gray-700">Cá nhân</div>
                                        <div className="text-xs text-gray-400">60% • 7,407 tk</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full bg-blue-500 shadow-sm"></div>
                                    <div className="flex-1">
                                        <div className="text-sm font-bold text-gray-700">Tổ chức</div>
                                        <div className="text-xs text-gray-400">25% • 3,086 tk</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full bg-orange-500 shadow-sm"></div>
                                    <div className="flex-1">
                                        <div className="text-sm font-bold text-gray-700">Tình nguyện viên</div>
                                        <div className="text-xs text-gray-400">15% • 1,852 tk</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default UserOverview
