// Distinct look families, retaining old names for saved/captured selections.
export const filters:Record<string,string>={
 'Normal':'none',
 'Hitam Putih':'grayscale(1) contrast(1.45)',
 'Sepia Hangat':'sepia(1) saturate(1.8) contrast(1.12)',
 'Thermal Hijau':'grayscale(1) sepia(1) hue-rotate(65deg) saturate(8) contrast(1.8)',
 'Negatif/X-Ray':'invert(1) grayscale(1) contrast(1.5)',
 'Pixelated Retro':'contrast(1.6) saturate(.7)',
 'Warm Nusantara':'sepia(.45) saturate(1.65) hue-rotate(-12deg) contrast(1.12)',
 'Soft Glow':'brightness(1.22) contrast(.72) saturate(.72)',
 'KD TX 400':'grayscale(1) contrast(1.8) brightness(.88)',
 'Cool Indigo':'sepia(.6) hue-rotate(170deg) saturate(1.7) contrast(1.12)',
 'Beauty Soft':'blur(.7px) brightness(1.15) saturate(.85)',
 'Sharpen':'contrast(1.4) brightness(1.04)',
 'Contrast +':'contrast(1.8)',
 'Saturation +':'saturate(2.5)',
 'Vintage Sogan':'sepia(.85) saturate(.65) contrast(.78) brightness(1.08)',
 'Cinema Gold':'sepia(.65) saturate(1.8) contrast(1.4) brightness(.88)',
 'Sepia':'sepia(1) contrast(1.2)', 'Negatif':'invert(1)', 'Blur':'blur(5px)',
 'Cyanotype':'grayscale(1) sepia(1) hue-rotate(155deg) saturate(3.8) contrast(1.3)',
 'Violet Dream':'sepia(.8) hue-rotate(235deg) saturate(2.1)',
 'Acid Pop':'hue-rotate(85deg) saturate(3.2) contrast(1.35)',
 'Red Alert':'sepia(1) saturate(5) hue-rotate(320deg) contrast(1.3)',
 'Faded Matte':'saturate(.35) contrast(.6) brightness(1.25)',
 'Noir Crush':'grayscale(1) contrast(2.6) brightness(.85)',
 'Arctic Blue':'sepia(.7) hue-rotate(165deg) saturate(2.4) brightness(1.16)',
 'Solar Negative':'invert(1) hue-rotate(180deg) saturate(1.8)',
 'Dream Blur':'blur(2.8px) brightness(1.2) saturate(1.3)'
};
export const filterGroups:Record<string,string[]>={
 ALL:['Normal','Warm Nusantara','Cool Indigo','Cyanotype','Violet Dream','Acid Pop','Red Alert','Faded Matte','Noir Crush','Arctic Blue','Solar Negative','Pixelated Retro','Dream Blur','Vintage Sogan','Cinema Gold','Beauty Soft','Sharpen','Contrast +','Saturation +'],
 ESSENTIAL:['Normal','Beauty Soft','Sharpen','Contrast +','Saturation +'],
 'KD FILM':['KD TX 400','Vintage Sogan','Faded Matte'],
 'FJ FILM':['Warm Nusantara','Cool Indigo','Arctic Blue','Violet Dream'],
 CINEMA:['Cinema Gold','Noir Crush','Cyanotype','Red Alert','Solar Negative','Dream Blur','Acid Pop','Pixelated Retro']
};
export const livePages=[
 ['Normal','Hitam Putih','Sepia Hangat','Thermal Hijau','Negatif/X-Ray','Pixelated Retro','Warm Nusantara','Soft Glow','KD TX 400'],
 ['Cyanotype','Violet Dream','Acid Pop','Red Alert','Faded Matte','Noir Crush','Arctic Blue','Solar Negative','Dream Blur'],
 ['Cool Indigo','Beauty Soft','Sharpen','Contrast +','Saturation +','Vintage Sogan','Cinema Gold','Sepia','Blur']
];
