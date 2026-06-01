/** @type {import('next').NextConfig} */
const config = {
  transpilePackages: ['@cityconnect/types'],
  // `next lint` (ESLint 8 options) is incompatible with the hoisted ESLint 9 in
  // this workspace, so skip linting during `next build`. TypeScript type-checking
  // still runs and gates the build. Run lint separately once ESLint is pinned to 8.
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default config;
