import type { StaticImageData } from "next/image";
import portrait from "@/public/images/musharraf-street.webp";
import revizer from "@/public/projects/revizer-cover.webp";
import greenloom from "@/public/projects/greenloom-cover-v4.webp";
import snaplock from "@/public/projects/snaplock-cover-v2.webp";
import mistribulao from "@/public/projects/mistribulao-cover.webp";
import millet from "@/public/projects/millet-cover.webp";
import filmPoster from "@/public/videos/revizer/product-film-poster.webp";

export { portrait, filmPoster };
export const projectCovers: Record<string, StaticImageData> = {
  revizer,
  greenloom,
  snaplock,
  mistribulao,
  millet,
};
