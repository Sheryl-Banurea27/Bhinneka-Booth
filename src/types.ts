export type Layout='strip4'|'strip3'|'grid';
export type Pose={photo:string;video:Blob|null};
export type Slot={pose:number;x:number;y:number;zoom:number;rotation:number;flipH:boolean;flipV:boolean;filter:string};
export type PlacedSticker={id:string;kind:string;x:number;y:number;size:number;rotation:number};
export type Frame={id:number;name:string;category:string;bg:string;ink:string;accent:string;motif:string;layout:Layout;quote:string;overlay?:string; 
    customGeometry?: {
  w: number;
  h: number;
  boxes: {
    x: number;
    y: number;
    w: number;
    h: number;
  }[];
};
};
export type Studio={frame:number;layout:Layout;slots:Slot[];stickers:PlacedSticker[];videoFilter:string;showStickers:boolean};
export const newSlot=(pose:number):Slot=>({pose,x:0,y:0,zoom:1,rotation:0,flipH:false,flipV:false,filter:'Normal'});
export const initialStudio=():Studio=>({frame:0,layout:'strip4',slots:[0,1,2,3].map(newSlot),stickers:[],videoFilter:'Normal',showStickers:true});
