// The CV lives on Google Drive. To update it, upload a new version of this
// same Drive file (Manage versions) so the link never changes.
// shubhamshirsekar.dev/cv and the site's "Download Resume" buttons point here.
const RESUME_URL =
  'https://drive.google.com/file/d/13PTs48cSzH7EdIVKsRum5NEuvmCJx6No/view?usp=sharing';

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
  images: {
    domains: [],
  },
  async redirects() {
    return [
      { source: '/experience', destination: '/about#experience', permanent: true },
      { source: '/education', destination: '/about#education', permanent: true },
      { source: '/skills', destination: '/about#skills', permanent: true },
      // Temporary (307) so browsers don't cache it and the target can change later
      { source: '/cv', destination: RESUME_URL, permanent: false },
      { source: '/resume', destination: RESUME_URL, permanent: false },
      // Per-application links: shubhamshirsekar.dev/for/acme shows the homepage
      // and PostHog records the visit under UTM source "acme"
      {
        source: '/for/:company',
        destination: '/?utm_source=:company&utm_medium=application',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
