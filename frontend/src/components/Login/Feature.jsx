/* eslint-disable no-unused-vars */
import React from 'react'

const Feature = ({ icon: Icon, title, desc }) => {
    return (
        <div className="flex items-start gap-4 p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all duration-300">
            <div className="p-3 bg-white/20 rounded-lg">
                <Icon className="w-6 h-6 text-white" />
            </div>
            <div>
                <h3 className="font-bold text-white text-lg">{title}</h3>
                <p className="text-emerald-100 text-sm">{desc}</p>
            </div>
        </div>
    )
}

export default Feature
