import React from 'react'
import {
  LifeBuoy,
  BarChart3,
  Info,
  CheckCircle2,
  Image as ImageIcon
} from 'lucide-react';

const SupportOverview = ({MOCK_SUPPORT_STATS}) => {
  return (
    <div className="space-y-6 animate-fade-in">
            <h3 className="font-bold text-lg text-emerald-800 flex items-center gap-2">
              <BarChart3 size={24} /> Thống kê hỗ trợ tháng này
            </h3>

            {/* STATS CARDS HÀNG 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden h-full flex flex-col p-5 hover:shadow-md transition-shadow">
                <div className="w-full p-4 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                  <LifeBuoy size={28} strokeWidth={2} />
                </div>
                <div className="text-gray-500 font-medium text-sm">Tổng yêu cầu</div>
                <div className="text-2xl md:text-3xl text-gray-800 font-bold tracking-tight mt-1">{MOCK_SUPPORT_STATS.total}</div>
                <div className="text-emerald-600 font-medium text-sm mt-1">Tháng hiện tại</div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden h-full flex flex-col p-5 hover:shadow-md transition-shadow">
                <div className="w-full p-4 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                  <CheckCircle2 size={28} strokeWidth={2} />
                </div>
                <div className="text-gray-500 font-medium text-sm">Đã xử lý</div>
                <div className="text-2xl md:text-3xl text-gray-800 font-bold tracking-tight mt-1">{MOCK_SUPPORT_STATS.resolved}</div>
                <div className="text-emerald-600 font-medium text-sm mt-1">
                  Tỷ lệ giải quyết: {Math.round((MOCK_SUPPORT_STATS.resolved / MOCK_SUPPORT_STATS.total) * 100)}%
                </div>
              </div>
            </div>

            {/* HÀNG 2: MỨC ĐỘ ƯU TIÊN - PIE CHART */}
            <div className="card bg-white shadow-sm border border-gray-100 rounded-2xl">
              <div className="card-body">
                <h4 className="card-title text-gray-700 text-base mb-4 flex items-center gap-2">
                  <Info size={18} /> Phân bổ mức độ ưu tiên
                </h4>

                <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                  {/* BIỂU ĐỒ TRÒN (PIE CHART) */}
                  <div className="relative w-48 h-48 rounded-full shadow-inner"
                    style={{
                      background: `conic-gradient(
                          #ef4444 0% ${MOCK_SUPPORT_STATS.priority.high}%, 
                          #eab308 ${MOCK_SUPPORT_STATS.priority.high}% ${MOCK_SUPPORT_STATS.priority.high + MOCK_SUPPORT_STATS.priority.medium}%, 
                          #6ee7b7 ${MOCK_SUPPORT_STATS.priority.high + MOCK_SUPPORT_STATS.priority.medium}% 100%
                        )`
                    }}
                  >
                    <div className="absolute inset-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                      <div className="text-center">
                        <span className="text-gray-400 text-xs font-medium">TỔNG</span>
                        <div className="text-2xl font-bold text-gray-800">100%</div>
                      </div>
                    </div>
                  </div>

                  {/* CHÚ THÍCH (LEGEND) */}
                  <div className="flex flex-col gap-4 w-full md:w-auto">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-red-500 shadow-sm"></div>
                      <div className="flex-1">
                        <div className="text-sm font-bold text-gray-700">Cao</div>
                        <div className="text-xs text-gray-400">{MOCK_SUPPORT_STATS.priority.high}% • {Math.round(MOCK_SUPPORT_STATS.total * MOCK_SUPPORT_STATS.priority.high / 100)} yêu cầu</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-yellow-500 shadow-sm"></div>
                      <div className="flex-1">
                        <div className="text-sm font-bold text-gray-700">Trung bình</div>
                        <div className="text-xs text-gray-400">{MOCK_SUPPORT_STATS.priority.medium}% • {Math.round(MOCK_SUPPORT_STATS.total * MOCK_SUPPORT_STATS.priority.medium / 100)} yêu cầu</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-emerald-300 shadow-sm"></div>
                      <div className="flex-1">
                        <div className="text-sm font-bold text-gray-700">Thấp</div>
                        <div className="text-xs text-gray-400">{MOCK_SUPPORT_STATS.priority.low}% • {Math.round(MOCK_SUPPORT_STATS.total * MOCK_SUPPORT_STATS.priority.low / 100)} yêu cầu</div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
  )
}

export default SupportOverview
