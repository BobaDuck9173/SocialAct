import React from 'react'

const Pattern = () => {
    return (
        <div className="absolute inset-0 opacity-10 pattern-dots">
            <svg width="100%" height="100%">
                <pattern id="pattern-circles" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                    <circle cx="20" cy="20" r="2" className="text-white" fill="currentColor" />
                </pattern>
                <rect x="0" y="0" width="100%" height="100%" fill="url(#pattern-circles)" />
            </svg>
        </div>
    )
}

export default Pattern
