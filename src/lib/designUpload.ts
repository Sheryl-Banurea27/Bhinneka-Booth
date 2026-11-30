export async function readDesign(file:File,frame=false){
 const allowed=frame?['image/png']:['image/png','image/webp'];
 if(!allowed.includes(file.type))throw new Error(frame?'Frame harus PNG transparan.':'Stiker harus PNG atau WebP transparan.');
 if(file.size>8*1024*1024)throw new Error('Ukuran desain maksimum 8 MB.');
 const url=await new Promise<string>((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result));r.onerror=()=>no(new Error('File tidak dapat dibaca'));r.readAsDataURL(file)});
 const img=await new Promise<HTMLImageElement>((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Gambar tidak dapat didekode'));i.src=url});
 if(img.width>8192||img.height>8192)throw new Error('Maksimum dimensi 8192 px.');
 return {url,width:img.width,height:img.height};
}
