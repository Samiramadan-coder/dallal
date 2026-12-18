// NEXT_PUBLIC_ENV = dev | staging | production. Anything but "production"
// (including unset) is a test environment: hidden from search engines and
// marked with a banner, so it is never mistaken for the live site (DH-178)
export const isProduction = process.env.NEXT_PUBLIC_ENV === "production";
