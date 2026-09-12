import React from 'react'
import {
  Heart,
  MessageCircle,
  Share2,
  MapPin,
  Image as ImageIcon,
  MoreHorizontal
} from 'lucide-react';

const PostCard = ({data}) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-6 overflow-hidden">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="avatar">
            <div className="w-10 rounded-full ring-1 ring-slate-100">
              <img src={data.author.avatar} alt="author" />
            </div>
          </div>
          <div>
            <h4 className="font-bold text-slate-800 text-sm hover:underline cursor-pointer">{data.author.name}</h4>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <span>{data.time}</span>
              <span>•</span>
              <MapPin className="w-3 h-3" /> TP. Hồ Chí Minh
            </div>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm btn-circle text-slate-400">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        <p className="text-slate-700 whitespace-pre-line">{data.content}</p>
      </div>

      {data.image && (
        <div className="w-full bg-slate-100">
          <img src={data.image} alt="Post content" className="w-full h-auto object-cover max-h-96" />
        </div>
      )}

      {/* Actions */}
      <div className="p-3">
        <div className="flex items-center justify-between text-slate-500 text-sm mb-3 px-1">
          <span className="hover:underline cursor-pointer flex items-center gap-1">
            <div className="bg-rose-100 p-0.5 rounded-full"><Heart className="w-3 h-3 text-rose-500 fill-rose-500" /></div> {data.likes} yêu thích
          </span>
          <span className="hover:underline cursor-pointer">{data.comments} bình luận</span>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-2">
          <button className="btn btn-ghost btn-sm flex-1 text-slate-500 font-normal hover:bg-slate-50 hover:text-emerald-600">
            <Heart className="w-5 h-5 mr-1" /> Thích
          </button>
          <button className="btn btn-ghost btn-sm flex-1 text-slate-500 font-normal hover:bg-slate-50 hover:text-blue-600">
            <MessageCircle className="w-5 h-5 mr-1" /> Bình luận
          </button>
          <button className="btn btn-ghost btn-sm flex-1 text-slate-500 font-normal hover:bg-slate-50 hover:text-purple-600">
            <Share2 className="w-5 h-5 mr-1" /> Chia sẻ
          </button>
        </div>
      </div>
    </div>
  )
}

export default PostCard
