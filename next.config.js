/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,

    eslint: {
        ignoreDuringBuilds: true,
    },
    typescript: {
        ignoreBuildErrors: true,
    },
    images: {
        unoptimized: true,
    },

    // Em dev (webpack), desativar o cache em disco evita que sessões longas
    // corrompam os chunks (FOUC + MODULE_NOT_FOUND vendor-chunks/*.js).
    // Em prod (build) o cache fica ativo normalmente.
    webpack: (config, { dev }) => {
        if (dev) {
            config.cache = false;
        }
        return config;
    },
};

module.exports = nextConfig;
