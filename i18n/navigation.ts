// Write paths without the country ("/browse"): it's added automatically.
// On the server, use `redirect` from "./server-navigation"
export { Link } from "./link";
export {
  useCountryParam,
  useHardNavigate,
  usePathname,
  useRouter,
} from "./client-navigation";
