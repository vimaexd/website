import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    productionBrowserSourceMaps: true,
    async redirects() {
        return [
            {
                source: "/socials",
                destination: "/contact",
                permanent: true,
            },
            {
                source: "/watercolor-stems",
                destination:
                    "https://drive.google.com/drive/folders/198X_ZzJQv7VeguTzRgJ6RJy8z9fihQr8?usp=sharing",
                permanent: true,
            },
            {
                source: "/nightlight",
                destination: "/slp/nightlight",
                permanent: false,
            },
        ];
    },
    images: {
        qualities: [25, 50, 75, 100],
        remotePatterns: [
            {
                protocol: "https",
                hostname: "**",
            },
        ],
    },
};

export default nextConfig;
