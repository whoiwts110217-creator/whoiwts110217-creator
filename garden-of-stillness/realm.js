// Logical coordinates for the distant Garden in the Skyfall setting.
// The scene, collisions, presence and saves deliberately stay in a small
// region-local frame; WebGL never receives the large global coordinate.
const freeze=Object.freeze;
export const GARDEN_REALM=freeze({
 id:'garden-of-stillness',reference:'skyfall-setting',origin:freeze({x:-250000,y:0,z:0}),
 unit:'m',innerSkyRadius:1200,outerSkyRadius:2500,
 sky:freeze({id:'garden-daylight-galaxy',background:0x86c9d9,fog:0xbddde3})
});
const finitePoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z);
function checked(p){if(!finitePoint(p))throw new TypeError('Finite world position required.');return p;}
export function localToWorld(p){const {x,y,z}=checked(p),o=GARDEN_REALM.origin;return {x:o.x+x,y:o.y+y,z:o.z+z};}
export function worldToLocal(p){const {x,y,z}=checked(p),o=GARDEN_REALM.origin;return {x:x-o.x,y:y-o.y,z:z-o.z};}
export function distanceFromReference(p){const {x,y,z}=checked(p);return Math.hypot(x,y,z);}
export function localSkyBlend(p){const {x,y,z}=worldToLocal(p),d=Math.hypot(x,y,z),{innerSkyRadius:i,outerSkyRadius:o}=GARDEN_REALM;
 const t=Math.min(1,Math.max(0,(d-i)/(o-i)));return 1-t*t*(3-2*t);}
export function worldRegionView(local){const p=localToWorld(local),blend=localSkyBlend(p);return {
 realm:GARDEN_REALM.id,world:p,distanceFromReference:distanceFromReference(p),skyBlend:blend,
 sky:blend===1?GARDEN_REALM.sky.id:blend===0?'outside-garden-region':'garden-transition'
};}
