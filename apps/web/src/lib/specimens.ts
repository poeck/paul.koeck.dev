// Keep the full resolution source available for large, high-density screens.
export const widths = { beetle: [192, 384, 640], ant: [192, 384], butterfly: [384] };

export function sources(name: keyof typeof widths, original: number) {
  return [
    ...widths[name].map(width => `/specimens/${name}-${width}.webp ${width}w`),
    `/specimens/${name}.webp ${original}w`,
  ].join(", ");
}

export const beetle = sources("beetle", 1024);
