// Shared client/server bounds. Original shelf coordinates remain stable.
export const LIBRARY_BOUNDS=Object.freeze({xMin:-16.42,xMax:16.42,zMin:-41.62,zMax:1.15});
export const LIBRARY_ROOM=Object.freeze({width:34,depth:44,centerZ:-20,backZ:-42.1,ceiling:6.92});
export const LIBRARY_EXTRA_TABLE_Z=-37.2;
export const libraryMapY=z=>35+(z+42)*6.48;
export const inLibraryBounds=(x,z)=>x>LIBRARY_BOUNDS.xMin&&x<LIBRARY_BOUNDS.xMax&&z>LIBRARY_BOUNDS.zMin&&z<LIBRARY_BOUNDS.zMax;
