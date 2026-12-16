import type { Product } from "@/data/products";
import { syncedImage } from "@/lib/amazon-sync";

const FALLBACK: Record<string, string> = {
  "construccion-lego": "/images/products/construcciones.jpg",
  "juegos-mesa-educativos": "/images/products/juegos-mesa.jpg",
  "juguetes-stem": "/images/products/kits-ciencia.jpg",
  "juguetes-montessori": "/images/products/juguetes-montessori.jpg",
  "libros-educativos": "/images/products/libros-educativos.jpg",
  "telescopios-microscopios": "/images/products/telescopios-microscopios.jpg",
};

/** Banner decorativo de categoría: mosaico con fotos de los productos de la propia categoría. */
export default function CategoryBanner({
  slug,
  icon,
  name,
  products,
}: {
  slug: string;
  icon: string;
  name: string;
  products: Product[];
}) {
  const fotos: string[] = [];
  for (const p of products) {
    if (p.unavailable) continue;
    const src = p.image ?? syncedImage(p.asin);
    if (src && !fotos.includes(src)) fotos.push(src);
    if (fotos.length === 4) break;
  }
  if (fotos.length === 0 && FALLBACK[slug]) fotos.push(FALLBACK[slug]);

  return (
    <div
      className="relative mb-5 overflow-hidden rounded-2xl bg-gradient-to-r from-purple-800 via-purple-700 to-fuchsia-600"
      aria-hidden="true"
    >
      <div className="flex items-stretch">
        <div className="flex flex-1 items-center gap-3 px-5 py-4 sm:px-8 sm:py-6">
          <span className="text-4xl sm:text-5xl">{icon}</span>
          <span className="text-lg font-extrabold leading-tight text-white sm:text-2xl">{name}</span>
        </div>
        <div className="hidden sm:grid grid-flow-col auto-cols-fr gap-1 p-2 w-[55%] max-w-[26rem]">
          {fotos.map((src) => (
            <div key={src} className="overflow-hidden rounded-lg bg-white">
              <img src={src} alt="" className="h-full w-full object-contain p-1" loading="lazy" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
