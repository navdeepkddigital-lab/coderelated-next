'use client';
import { ReactNode } from 'react';
export default function IPhone({ children, className = '', style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={'iph ' + className} style={style}>
      <span className="iph-b b1" /><span className="iph-b b2" /><span className="iph-b b3" /><span className="iph-b b4" />
      <div className="iph-s">
        <div className="iph-bar"><b>9:41</b><span className="iph-isl" /><i className="sig" /><i className="wifi" /><i className="bat" /></div>
        {children}
        <span className="iph-home" />
      </div>
      <span className="iph-glare" />
    </div>
  );
}
