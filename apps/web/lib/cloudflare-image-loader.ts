// Cloudflare Images custom loader for next/image.
// Routes every <Image src=...> through Cloudflare Images so we get AVIF/WebP and
// responsive variants without bringing in Cloudinary.
//
// In dev or when the delivery host is unset, fall back to the original URL.

type LoaderProps = {
  src: string;
  width: number;
  quality?: number;
};

const DEFAULT_DELIVERY = process.env.NEXT_PUBLIC_CF_IMAGES_DELIVERY ?? "";

export default function cloudflareImageLoader({ src, width, quality }: LoaderProps): string {
  if (!DEFAULT_DELIVERY) return src;
  if (src.startsWith("data:") || src.startsWith("blob:")) return src;

  // If the src is already absolute, prefer Cloudflare Images "fetch" mode.
  if (src.startsWith("http")) {
    const params = [`width=${width}`, `quality=${quality ?? 80}`, "format=auto"].join(",");
    return `${DEFAULT_DELIVERY}/cdn-cgi/image/${params}/${src}`;
  }

  // Otherwise treat src as a Cloudflare Images variant path.
  const variant = `w=${width},q=${quality ?? 80},f=auto`;
  return `${DEFAULT_DELIVERY}${src}?${variant}`;
}
