import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';

const artNames=['woman','clouds','drinks','gear','nyc-window'];
test('five transparent art files remain available for editing',()=>{
 for(const name of artNames){
  const path=join('public','art','body-recomp-'+name+'.svg');
  assert.equal(existsSync(path),true,path+' is present');
  const svg=readFileSync(path,'utf8');
  assert.match(svg,/^<svg[\s>]/);
  assert.match(svg,/<\/svg>\s*$/);
  assert.match(svg,/viewBox=/);
 }
});
test('gym and wellness banners use distinct dedicated transparent artwork, not a coding scene',()=>{
 const banner=readFileSync(join('src','BodyRecompBanner.jsx'),'utf8');
 const page=readFileSync(join('src','BodyRecomp.jsx'),'utf8');
 const wellness=readFileSync(join('src','LifeJournal.jsx'),'utf8');
 assert.match(page,/<BodyRecompBanner\/>/);
 assert.match(banner,/art\/chapters\/gym-banner\.webp/);
 assert.match(wellness,/art\/chapters\/wellness-banner\.webp/);
 assert.doesNotMatch(banner,/laptop|coding|code editor|SWE\b/i);
 for(const name of ['gym-banner','wellness-banner']){
  const raster=readFileSync(join('public','art','chapters',name+'.webp'));
  assert.equal(raster.toString('ascii',0,4),'RIFF');
  assert.equal(raster.toString('ascii',8,12),'WEBP');
  assert.equal(raster.toString('ascii',12,16),'VP8X');
  assert.ok(raster[20]&16,'transparent alpha channel');
 }
});
