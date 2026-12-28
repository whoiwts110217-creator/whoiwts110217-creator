// Network responses may arrive out of order, after a panel closes, or after
// a visitor locally mutes chat. Only the still-current view can render them.
export function createChatView(){
 let generation=0,issued=0,applied=0,active=false,muted=false;
 function start(isMuted=false){generation++;issued=applied=0;active=true;muted=!!isMuted;}
 function close(){generation++;active=false;issued=applied=0;}
 function setMuted(value){generation++;issued=applied=0;muted=!!value;}
 function begin(){return active&&!muted?{generation,sequence:++issued}:null;}
 function accept(ticket){if(!ticket||!active||muted||ticket.generation!==generation||ticket.sequence<=applied)return false;applied=ticket.sequence;return true;}
 return {start,close,setMuted,begin,accept};
}
