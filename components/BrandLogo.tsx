import React from 'react'

export function BrandLogo({
  className = '',
  variant = 'color',
}: {
  className?: string
  variant?: 'color' | 'white'
}) {
  return (
    <span className={`inline-flex items-center gap-2 font-display font-bold tracking-tight ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={variant === 'white' ? '/brand-real-logo-white.png' : '/brand-real-logo-colored.png'}
        alt="Bextery Bites"
        className="h-8 w-auto object-contain"
      />
    </span>
  )
}
