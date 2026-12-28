export interface PhotoMetadata { latitude: number | null; longitude: number | null; takenAt: string | null }

/** Reads JPEG EXIF GPS and DateTimeOriginal before the image is resized. */
export async function extractPhotoMetadata(file: File): Promise<PhotoMetadata> {
  const empty: PhotoMetadata = { latitude: null, longitude: null, takenAt: null };
  try {
    const buffer = await file.slice(0, Math.min(file.size, 2 * 1024 * 1024)).arrayBuffer();
    const view = new DataView(buffer);
    if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return empty;
    let offset = 2;
    while (offset + 4 <= view.byteLength) {
      if (view.getUint8(offset) !== 0xff) break;
      const marker = view.getUint8(offset + 1);
      const length = view.getUint16(offset + 2);
      if (length < 2 || offset + 2 + length > view.byteLength) break;
      if (marker === 0xe1 && length >= 8 && offset + 10 <= view.byteLength && view.getUint32(offset + 4) === 0x45786966 && view.getUint16(offset + 8) === 0) {
        const tiff = offset + 10;
        const little = view.getUint16(tiff) === 0x4949;
        const u16 = (p: number) => view.getUint16(p, little);
        const u32 = (p: number) => view.getUint32(p, little);
        if (u16(tiff + 2) !== 42) return empty;
        const ifd0 = tiff + u32(tiff + 4);
        if (ifd0 + 2 > view.byteLength) return empty;
        const count = u16(ifd0);
        let gpsIfd = 0;
        let dateText = '';
        for (let i = 0; i < count; i++) {
          const e = ifd0 + 2 + i * 12;
          if (e + 12 > view.byteLength) break;
          const tag = u16(e);
          if (tag === 0x8825) gpsIfd = tiff + u32(e + 8);
          if (tag === 0x9003 || tag === 0x0132) {
            const n = u32(e + 4); const ptr = tiff + u32(e + 8);
            if (n > 0 && n < 64 && ptr + n <= view.byteLength) dateText = new TextDecoder().decode(new Uint8Array(buffer, ptr, n)).replace(/\0/g, '').trim();
          }
        }
        let latitude: number | null = null;
        let longitude: number | null = null;
        if (gpsIfd > 0 && gpsIfd + 2 <= view.byteLength) {
          const gpsCount = u16(gpsIfd);
          let latRef = ''; let lonRef = ''; let lat: number[] = []; let lon: number[] = [];
          const textAt = (p: number, n: number) => p >= 0 && p + n <= view.byteLength ? new TextDecoder().decode(new Uint8Array(buffer, p, n)).replace(/\0/g, '') : '';
          const values = (e: number): number[] => {
            const n = u32(e + 4); const ptr = tiff + u32(e + 8);
            if (n !== 3 || ptr < 0 || ptr + 24 > view.byteLength) return [];
            return [0, 1, 2].map(k => { const den = u32(ptr + k * 8 + 4); return den ? u32(ptr + k * 8) / den : 0; });
          };
          for (let i = 0; i < gpsCount; i++) {
            const e = gpsIfd + 2 + i * 12;
            if (e + 12 > view.byteLength) break;
            const tag = u16(e);
            if (tag === 1) latRef = textAt(e + 8, 2);
            if (tag === 2) lat = values(e);
            if (tag === 3) lonRef = textAt(e + 8, 2);
            if (tag === 4) lon = values(e);
          }
          if (lat.length === 3 && lon.length === 3) {
            latitude = lat[0] + lat[1] / 60 + lat[2] / 3600;
            longitude = lon[0] + lon[1] / 60 + lon[2] / 3600;
            if (latRef.trim() === 'S') latitude *= -1;
            if (lonRef.trim() === 'W') longitude *= -1;
            if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) { latitude = null; longitude = null; }
          }
        }
        const match = /^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(dateText);
        const date = match ? new Date(`${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${match[6]}`).toISOString() : null;
        return { latitude, longitude, takenAt: date };
      }
      offset += 2 + length;
    }
  } catch { /* EXIF is optional; corrupt metadata must not block importing a photo. */ }
  return empty;
}

/** Compresses only after metadata extraction; limits stored photo dimensions. */
export async function photoToDataUrl(file: File, maxDimension = 2400, quality = 0.86): Promise<string> {
  const source = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image(); img.onload = () => resolve(img); img.onerror = () => reject(new Error(`Unable to decode image: ${file.name}`)); img.src = source;
    });
    const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image processing is unavailable in this browser.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', quality);
  } finally { URL.revokeObjectURL(source); }
}
