'use client';

import { useState, useEffect, useRef } from 'react';
import { Info, X, ClipboardCheck, TrendingUp, Boxes, Calculator, Database, Factory, Gauge, BarChart3, PlugZap, Lock, CheckCircle2 } from 'lucide-react';
import { pillarInfo, colorClasses } from '@/lib/pillar-info';

const iconMap = {
  ClipboardCheck,
  TrendingUp,
  Boxes,
  Calculator,
  Database,
  Factory,
  Gauge,
  BarChart3,
  PlugZap,
  Lock
};

export default function PillarInfoPopover({ pillarId, children, triggerClassName = '' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);
  const hoverTimeoutRef = useRef(null);

  const info = pillarInfo[pillarId];
  const colors = colorClasses[info?.colorClass || 'gray'];
  const IconComponent = iconMap[info?.icon];

  // Calculate best position for popover
  const calculatePosition = () => {
    if (!triggerRef.current) return;
    
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const popoverWidth = 380;
    const popoverHeight = 400;
    
    let top = rect.top;
    let left = rect.right + 12; // Position to the right by default
    
    // If not enough space on right, position to left
    if (left + popoverWidth > viewportWidth - 20) {
      left = rect.left - popoverWidth - 12;
    }
    
    // If not enough space on left either, center below
    if (left < 20) {
      left = Math.max(20, rect.left + (rect.width / 2) - (popoverWidth / 2));
      top = rect.bottom + 12;
    }
    
    // Ensure popover doesn't go below viewport
    if (top + popoverHeight > viewportHeight - 20) {
      top = viewportHeight - popoverHeight - 20;
    }
    
    // Ensure popover doesn't go above viewport
    if (top < 20) {
      top = 20;
    }
    
    setPosition({ top, left });
  };

  const handleMouseEnter = () => {
    clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      calculatePosition();
      setIsOpen(true);
    }, 150); // Small delay to prevent accidental triggers
  };

  const handleMouseLeave = () => {
    clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 200); // Small delay to allow moving to popover
  };

  // Keep popover open when hovering over it
  const handlePopoverMouseEnter = () => {
    clearTimeout(hoverTimeoutRef.current);
  };

  const handlePopoverMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  if (!info) return children;

  return (
    <>
      <div
        ref={triggerRef}
        className={`relative ${triggerClassName}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {children}
        
        {/* Info icon indicator */}
        <div
          className={`
            absolute top-2 right-2 p-1.5 rounded-full 
            ${colors.bg} ${colors.accent}
            pointer-events-none
            z-10
          `}
        >
          <Info className="w-4 h-4" />
        </div>
      </div>

      {/* Hover Popover */}
      {isOpen && (
        <div
          ref={popoverRef}
          onMouseEnter={handlePopoverMouseEnter}
          onMouseLeave={handlePopoverMouseLeave}
          className="fixed z-[100] animate-in fade-in zoom-in-95 duration-200"
          style={{
            top: `${position.top}px`,
            left: `${position.left}px`,
            width: '380px',
            maxHeight: '420px'
          }}
        >
          <div className={`bg-white rounded-xl shadow-2xl border-2 ${colors.border} overflow-hidden`}>
            {/* Header */}
            <div className={`flex items-center gap-3 px-4 py-3 ${colors.bg} border-b ${colors.border}`}>
              {IconComponent && (
                <div className={`w-10 h-10 rounded-lg bg-white border ${colors.border} flex items-center justify-center flex-shrink-0`}>
                  <IconComponent className={`w-5 h-5 ${colors.accent}`} />
                </div>
              )}
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{pillarId}</p>
                <h3 className={`font-bold text-base ${colors.text}`}>{info.title}</h3>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 overflow-y-auto" style={{ maxHeight: '320px' }}>
              {/* What it checks */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  What it checks
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {info.what}
                </p>
              </div>

              {/* Examples */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Examples
                </p>
                <ul className="space-y-2">
                  {info.bullets.map((bullet, index) => (
                    <li key={index} className="flex gap-2 items-start">
                      <span className={`mt-1.5 w-1.5 h-1.5 rounded-full ${colors.accent.replace('text-', 'bg-')} flex-shrink-0`} />
                      <span className="text-sm text-gray-700 leading-relaxed">{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Good looks like */}
              <div className={`rounded-lg p-3 ${colors.bg} border ${colors.border}`}>
                <div className="flex items-center gap-1.5 mb-1">
                  <CheckCircle2 className={`w-4 h-4 ${colors.accent}`} />
                  <p className={`text-xs font-semibold ${colors.text} uppercase tracking-wide`}>
                    Good looks like
                  </p>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {info.good}
                </p>
              </div>
            </div>
          </div>
          
          {/* Arrow pointer */}
          <div 
            className={`absolute w-3 h-3 rotate-45 bg-white border-l border-t ${colors.border}`}
            style={{
              top: '20px',
              left: '-6px'
            }}
          />
        </div>
      )}
    </>
  );
}
