// Fotos werden im Browser verkleinert. createImageBitmap dreht sie dabei nach den EXIF-Angaben.
const MAX_KANTE = 900;

const alsBlob = (flaeche, art, guete) => new Promise((ok) => flaeche.toBlob(ok, art, guete));

export async function verkleinere(datei) {
  const bild = await createImageBitmap(datei, { imageOrientation: 'from-image' });
  const faktor = Math.min(1, MAX_KANTE / Math.max(bild.width, bild.height));
  const flaeche = document.createElement('canvas');
  flaeche.width = Math.max(1, Math.round(bild.width * faktor));
  flaeche.height = Math.max(1, Math.round(bild.height * faktor));
  const stift = flaeche.getContext('2d');
  stift.drawImage(bild, 0, 0, flaeche.width, flaeche.height);
  bild.close();
  let blob = await alsBlob(flaeche, 'image/webp', 0.85);
  if (blob?.type !== 'image/webp') {
    // JPEG kennt keine Transparenz, deshalb Weiß darunter.
    stift.globalCompositeOperation = 'destination-over';
    stift.fillStyle = '#fff';
    stift.fillRect(0, 0, flaeche.width, flaeche.height);
    blob = await alsBlob(flaeche, 'image/jpeg', 0.85);
  }
  if (!blob) throw new Error('bild');
  return blob;
}

export const blobZuDataUrl = (blob) =>
  new Promise((ok, fehler) => {
    const leser = new FileReader();
    leser.onload = () => ok(leser.result);
    leser.onerror = () => fehler(leser.error);
    leser.readAsDataURL(blob);
  });

export function dataUrlZuBlob(url) {
  const [kopf, inhalt] = url.split(',');
  const roh = atob(inhalt);
  const bytes = new Uint8Array(roh.length);
  for (let i = 0; i < roh.length; i += 1) bytes[i] = roh.charCodeAt(i);
  return new Blob([bytes], { type: kopf.slice(5, kopf.indexOf(';')) });
}
