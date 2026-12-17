import { Helmet } from 'react-helmet-async';

type Props = {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
};

const SITE_NAME = 'Tololus Global Resources';
const DEFAULT_TITLE = 'Tololus Global Resources | Diverse Expertise. One Vision.';
const DEFAULT_DESC =
  'Tololus Global Resources connects people with opportunities across e-commerce, healthcare facilitation, education, hospitality, real estate, and digital solutions.';
const DEFAULT_IMAGE_PATH = '/og-image.jpg';
const FALLBACK_ORIGIN = 'https://tololus.com';

function absoluteUrl(origin: string, pathOrUrl: string) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const path = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${origin}${path}`;
}

export function Seo({
  title,
  description,
  path = '/',
  image,
  type = 'website',
  noIndex,
}: Props) {
  const origin = typeof window !== 'undefined' ? window.location.origin : FALLBACK_ORIGIN;
  const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE;
  const desc = description || DEFAULT_DESC;
  const url = absoluteUrl(origin, path);
  const imageUrl = absoluteUrl(origin, image || DEFAULT_IMAGE_PATH);
  const robots =
    noIndex || path.startsWith('/admin') ? 'noindex,nofollow' : 'index,follow';

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      <meta name="robots" content={robots} />
      <meta name="theme-color" content="#075BEA" />
      <meta name="author" content={SITE_NAME} />

      {/* Open Graph — Facebook, LinkedIn, WhatsApp, Telegram, iMessage */}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:secure_url" content={imageUrl} />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="675" />
      <meta property="og:image:alt" content={`${SITE_NAME} — Diverse expertise. One vision.`} />

      {/* Twitter / X */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:image:alt" content={`${SITE_NAME} — Diverse expertise. One vision.`} />

      {/* Misc social / messaging clients */}
      <meta itemProp="name" content={fullTitle} />
      <meta itemProp="description" content={desc} />
      <meta itemProp="image" content={imageUrl} />
    </Helmet>
  );
}
