'use client';
import { motion } from 'framer-motion';
import { Star } from './icons';

export function MapCanvas({ dark = false }: { dark?: boolean }) {
  const bg = dark ? '#1c1d21' : '#ECEAE4', road = dark ? '#2c2d33' : '#ffffff', minor = dark ? '#25262b' : '#F7F6F2', park = dark ? '#1f2a22' : '#D5E6CC', water = dark ? '#1b2633' : '#C8DDF0', lbl = dark ? '#7d7f88' : '#8B8A85';
  return (
    <svg viewBox="0 0 390 420" preserveAspectRatio="xMidYMid slice" className="mapc">
      <rect width="390" height="420" fill={bg} />
      <path d="M-10 300 Q80 270 140 320 T300 330 T420 300 V430 H-10Z" fill={park} />
      <path d="M250 -10 Q290 60 360 70 T420 120 V-10Z" fill={water} />
      {[40, 95, 150, 205, 260, 315, 370].map(x => <path key={'v' + x} d={`M${x} -10 L${x + 12} 430`} stroke={minor} strokeWidth="5" />)}
      {[30, 90, 150, 210, 270, 330, 390].map(y => <path key={'h' + y} d={`M-10 ${y} L400 ${y - 14}`} stroke={minor} strokeWidth="5" />)}
      <path d="M-10 175 C90 150 190 215 400 140" stroke={road} strokeWidth="16" fill="none" />
      <path d="M-10 175 C90 150 190 215 400 140" stroke="#F2C66D" strokeOpacity={dark ? .35 : .9} strokeWidth="5" fill="none" />
      <path d="M170 -10 C160 120 210 260 190 430" stroke={road} strokeWidth="12" fill="none" />
      <path d="M-10 60 L400 40" stroke={road} strokeWidth="8" />
      <text x="22" y="160" fontSize="11" fill={lbl} fontFamily="system-ui" fontWeight="600">E Camelback Rd</text>
      <text x="200" y="250" fontSize="10" fill={lbl} fontFamily="system-ui" transform="rotate(80 200 250)">N Scottsdale Rd</text>
      <text x="40" y="355" fontSize="10" fill={dark ? '#5f7a63' : '#6B8F5E'} fontFamily="system-ui" fontWeight="600">Indian School Park</text>
    </svg>
  );
}

export function MapsScreen({ query, city, trade, ranked = true, thumb = '/img/plumber.jpg' }: { query: string; city: string; trade: string; ranked?: boolean; thumb?: string }) {
  const E = [0.16, 1, 0.3, 1] as const;
  const T = trade.replace(/^\w/, c => c.toUpperCase());
  return (
    <div className="gm">
      <div className="gm-map"><MapCanvas />
        <span className="gpin" style={{ left: '22%', top: '40%' }}><i>2</i></span>
        <span className="gpin" style={{ left: '74%', top: '30%' }}><i>3</i></span>
        <motion.span className="gpin me" animate={ranked ? { left: '50%', top: '52%', scale: 1 } : { left: '84%', top: '70%', scale: .7 }} transition={{ duration: 1, ease: E }}><i>1</i></motion.span>
        <span className="gm-loc" style={{ left: '46%', top: '62%' }} />
      </div>
      <div className="gm-search"><span className="g">G</span>{query}<span className="av" /></div>
      <div className="gm-chips"><span>Open now</span><span>Top rated</span><span>Near me</span></div>
      <div className="gm-sheet">
        <i className="grab" />
        <div className="gm-res">Results near {city}, AZ</div>
        <div className="gm-card me">
          <div className="gm-ph" style={{ backgroundImage: `url(${thumb})` }} />
          <div className="gm-tx">
            <b>Your Business</b>
            <span className="rt">4.9 <em><Star /><Star /><Star /><Star /><Star /></em> (164)</span>
            <span>{T} · 1.2 mi · <i className="ok">Open 24 hours</i></span>
          </div>
        </div>
        <div className="gm-act"><span className="p">Call</span><span>Directions</span><span>Website</span></div>
        <div className="gm-card sm"><div className="gm-tx"><b>Desert Ridge {T}</b><span className="rt">4.6 <em><Star /><Star /><Star /><Star /></em> (212)</span></div></div>
      </div>
    </div>
  );
}
