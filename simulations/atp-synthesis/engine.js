// Classroom model. One rotor coordinate drives Fo, F1, the molecular diagram
// and both integer counters. Time and concentration response are illustrative.
(() => {
  'use strict';
  const TAU = Math.PI*2;
  const clamp = (x,min,max) => Math.max(min,Math.min(max,x));
  const fraction = x => x-Math.floor(x);
  const smooth = x => (x=clamp(x,0,1), x*x*(3-2*x));
  const config = {
    mito:{n:8,high:'膜間腔',low:'マトリックス',mem:'ミトコンドリア内膜',source:'酸素の供給',species:'ウシ'},
    chl:{n:14,high:'チラコイド内腔',low:'ストロマ',mem:'チラコイド膜',source:'光の照射',species:'ホウレンソウ'}
  };
  class Motor {
    constructor(kind='mito') {
      this.kind=kind;
      this.target=2;
      this.enabled=true;
      this.substrate=true;
      this.sourceMode='auto';
      this.reset();
    }
    get config(){return config[this.kind]}
    get n(){return this.config.n}
    get rate(){return this.substrate && this.gradient>0 ? .33*this.gradient/(this.gradient+1) : 0}
    get drive(){return this.enabled && this.target>0 && (this.substrate || this.gradient<this.target) ? 1 : 0}
    // One illustrative quinone journey. Its clock stops with the electron
    // chain, even while the motor still consumes the remaining gradient.
    get transport(){return fraction(this.driveTime/10)}
    // Alternate separate quinone encounters, not transfer from I to II.
    route(offset=0){
      if(this.kind==='chl')return 'water';
      if(this.sourceMode!=='auto')return this.sourceMode;
      return (Math.floor(this.driveTime/10)+offset)%2?'fad':'nad';
    }
    get stage(){const p=this.transport;return p<.32?0:p<.56?1:p<.8?2:3}
    get atp(){return Math.floor(this.turns*3)}
    get protons(){return Math.floor(this.turns*this.n)}
    get phase(){return fraction(this.turns*3)}
    get phi(){return -TAU*fraction(this.turns)}
    get pitch(){return TAU/this.n}
    get entry(){return -this.pitch/2}
    get exit(){return this.pitch/2}
    get passage(){return fraction(this.turns*this.n)}
    // Viewed from F1, synthesis turns counterclockwise. Each acidic site
    // crosses the short stator sector empty before receiving the next H+.
    site(i){
      const progress=fraction(this.turns-i/this.n+1);
      return {angle:this.phi+i*this.pitch+this.entry,
              bound:progress < 1-1/this.n-1e-10, progress};
    }
    beta(i){return (this.atp+i)%3}
    opening(i){
      const openings=[1,.46,0], phase=this.beta(i);
      if (!this.atp && phase===0) return 1;
      const prev=openings[(phase+2)%3];
      return prev+(openings[phase]-prev)*smooth(this.phase/.43);
    }
    reset(){
      this.time=0;
      this.driveTime=0;
      this.turns=0;
      this.gradient=this.enabled?this.target:0;
    }
    setGradient(v){
      this.target=clamp(Number(v),0,3);
      if(this.enabled) this.gradient=this.target;
    }
    advance(dt){
      if (!(dt>0)) return;
      this.time+=dt;
      if(this.drive)this.driveTime+=dt;
      const before=this.rate;
      // Interrupted transport leaves a finite reserve. Return via the motor
      // and some background leak drain it. Restore gradually after restart.
      if(this.enabled) this.gradient=Math.min(this.target,this.gradient+.48*dt);
      else this.gradient=Math.max(0,this.gradient-dt*(.08+before*1.35));
      this.turns+=dt*(before+this.rate)/2;
    }
  }
  if (typeof module!=='undefined' && module.exports) module.exports=Motor;
  else window.ATPMotor=Motor;
})();
