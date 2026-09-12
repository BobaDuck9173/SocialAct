import React from 'react'
import {
  Home,
  User,
  MessageSquare,
  Ban,
  MoreHorizontal,
  Search,
  Phone,
  Video,
  Info,
  Smile,
  Send,
  Image as ImageIcon
} from 'lucide-react';

const Navbar = ({ activeTab, handleActiveTab }) => {
  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'profile', icon: User, label: 'Profile' },
    { id: 'chat', icon: MessageSquare, label: 'Messages' }, // Active default
    { id: 'block', icon: Ban, label: 'Block List' },
    { id: 'strangers', icon: MoreHorizontal, label: 'Strangers' },
  ];
  return (
    <div className="fixed bottom-2 left-1/2 transform -translate-x-1/2 w-[calc(100%-2rem)] md:w-[calc(100%-4rem)] max-w-7xl bg-white/90 backdrop-blur-sm shadow-2xl rounded-2xl py-4 flex items-center justify-center gap-8 md:gap-16 border border-gray-100 z-50">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;

        return (
          <button
            key={item.id}
            onClick={() => {handleActiveTab(item)}}
            className={`
              relative p-2 rounded-full transition-all duration-300 ease-out
              ${isActive ? 'text-emerald-500 scale-110' : 'text-gray-400 hover:text-emerald-500 hover:scale-125'}
            `}
            title={item.label}
          >
            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />

            {/* Optional: Tiny dot indicator for active state */}
            {isActive && (
              <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-emerald-500 rounded-full" />
            )}
          </button>
        );
      })}
    </div>
  )
}

export default Navbar
