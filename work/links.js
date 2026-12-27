// Course and gallery share the same registered, full-body cels.
function swingOrigin(...args){return portraitOrigin(...args)}
function linkStroke(...args){return liveStroke(...args)}
function courseStride(h,x,y,height,row,step=-1,pace=null,strength=1){
 if(step<0||!pace||reduceIdle?.matches||strength<.01)return restPose(h,row,x,y,height,clock)
 c.save();c.translate(x,y);c.scale(height/200,height/200)
 march(h,row,step,strength,pace)
 c.restore()
}
function linkWalker(h,x,y,height,row,step=-1,pace=null,strength=1){
 const walk=pace&&step>=0&&!reduceIdle?.matches
 foothold(x,y,height,walk?walkBeat(h,step,pace):0,walk?strength:0,row,true)
 courseStride(h,x,y,height,row,step,pace,strength)
}
function linkReaction(x,y,height,win,t,who){
 drawExpression(who??heroId(),x,y,height,win?'joy':'water',win&&preferences.salute?t*1.82:t)
}
