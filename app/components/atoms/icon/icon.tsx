import { addCollection, Icon as IconifyIcon } from "@iconify/react/offline";
import type { IconProps } from "./icon.props";

addCollection(__ICONS__);

// Hanya hiasan: arti ikon selalu ditulis sebagai teks atau aria-label di elemen pembungkusnya.
export const Icon = ({ name, size = 20, className }: IconProps) => (
  <IconifyIcon icon={`lucide:${name}`} width={size} height={size} className={className} aria-hidden />
);
