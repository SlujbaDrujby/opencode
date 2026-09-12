import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

const navigation = createNavigation(routing);

export const { Link, usePathname, useRouter, getPathname } = navigation;

export function redirect(...args: Parameters<typeof navigation.redirect>): never {
  return navigation.redirect(...args) as never;
}
