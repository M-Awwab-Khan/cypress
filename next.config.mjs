/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        domains: [
            'zhlvgngymsrvfeqiniby.supabase.co',
        ],
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'zhlvgngymsrvfeqiniby.supabase.co',
                port: '',
                pathname: '/storage/v1/object/public',
            }
        ]
    }
};

export default nextConfig;
