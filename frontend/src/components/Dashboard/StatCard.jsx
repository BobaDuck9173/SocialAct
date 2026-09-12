import { 
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react';

// eslint-disable-next-line no-unused-vars
const StatCard = ({ title, value, icon: Icon, color, bg, trend, onClick, actionLabel }) => {
    return (
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden h-full flex flex-col p-5 hover:shadow-md transition-shadow">
            <div className={`w-full p-4 rounded-xl ${bg} ${color} flex items-center justify-center mb-4`}>
                <Icon size={28} strokeWidth={2} />
            </div>
            <div className="text-gray-500 font-medium text-sm">{title}</div>
            <div className="text-2xl md:text-3xl text-gray-800 font-bold tracking-tight mt-1">{value}</div>
            <div className="text-emerald-600 font-medium text-sm mt-1">{trend}</div>

            {actionLabel && (
                <div className="mt-4 pt-3 border-t border-gray-50 flex justify-center w-full">
                    <button
                        onClick={onClick}
                        className="flex items-center gap-1 text-xs text-slate-400 hover:text-emerald-600 transition-colors"
                    >
                        {actionLabel} <ExternalLink size={12} />
                    </button>
                </div>
            )}
        </div>
    )
}

export default StatCard;