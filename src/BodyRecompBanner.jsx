import React from 'react';
import './bodyRecompBanner.css';
export default function BodyRecompBanner(){return <section className="recomp-editorial-hero" aria-label="Body recomp and everyday wellness garden">
 <div className="reh-grid" aria-hidden="true"/>
 <div className="reh-copy"><span className="reh-kicker">✿ &nbsp; THE STRENGTH & NOURISH CHAPTER &nbsp; ✿</span><span className="reh-edition">BLOOM & BALANCE · LITTLE RITUALS</span><h1>stronger,<br/><em>softly.</em><span className="reh-heart" aria-hidden="true">♡</span></h1><p>A little strength, something nourishing, and room to feel good in the life you have today.</p><div className="reh-ribbon"><span>✳ MOVE</span><span>✿ NOURISH</span><span>☾ REST</span><span>♡ GROW</span></div><span className="reh-handwritten">my healthy era, at my own pace ↗</span></div>
 <div className="reh-scene reh-chapter-scene"><img src={`${import.meta.env.BASE_URL}art/chapters/gym-banner.webp`} alt="Illustrated scene of strength training, a gym bag, badminton, stretching and gym gear" className="reh-chapter-art"/></div>
 </section>}
