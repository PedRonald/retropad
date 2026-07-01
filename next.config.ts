import type { NextConfig } from "next";

/**
 * Configuração para deploy no GitHub Pages.
 *
 * - output: 'export' gera HTML/CSS/JS estático em /out
 * - basePath + assetPrefix usam o nome do repo (precisa casar com o nome do repo no GitHub)
 *   - Em desenvolvimento local, deixe NEXT_PUBLIC_BASE_PATH vazio para basePath = ''
 *   - Em produção (GitHub Actions), defina NEXT_PUBLIC_BASE_PATH=/retropad
 * - images: { unoptimized: true } pois não temos servidor de imagem otimização
 * - trailingSlash: true para que GitHub Pages sirva corretamente /retropad/ → /retropad/index.html
 */
const repoName = process.env.NEXT_PUBLIC_BASE_PATH || "";
const isExport = process.env.BUILD_TARGET === "export";

const nextConfig: NextConfig = {
  output: isExport ? "export" : "standalone",
  ...(isExport
    ? {
        basePath: repoName,
        assetPrefix: repoName,
        trailingSlash: true,
        images: {
          unoptimized: true,
        },
      }
    : {}),
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
