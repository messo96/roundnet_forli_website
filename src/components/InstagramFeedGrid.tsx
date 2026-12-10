import { useEffect } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';

declare global {
  interface Window {
    instgrm?: {
      Embeds?: {
        process: () => void;
      };
    };
  }
}

const INSTAGRAM_EMBED_SCRIPT_URL = 'https://www.instagram.com/embed.js';

const INSTAGRAM_POSTS = [
  {
    id: 'roundnet-forli-dxxgh7gjjtz',
    url: 'https://www.instagram.com/roundnet_forli/p/DXxGH7gjJTz/',
    account: '@roundnet_forli',
  },
  {
    id: 'roundnetitalia-dbif',
    url: 'https://www.instagram.com/roundnetitalia/p/DbIfLKEiGdu/',
    account: '@roundnetitalia',
  },
  {
    id: 'roundnet-forli-dxjkrfpdppt',
    url: 'https://www.instagram.com/roundnet_forli/reel/DXjkRFPDPpt/',
    account: '@roundnet_forli',
  },
  {
    id: 'roundnetitalia-doimpx7ccd6',
    url: 'https://www.instagram.com/roundnetitalia/p/DOImpx7CCd6/',
    account: '@roundnetitalia',
  },
  {
    id: 'roundnetitalia-dhx0peomcgr',
    url: 'https://www.instagram.com/roundnetitalia/p/DHX0pEoMCGr/',
    account: '@roundnetitalia',
  },
  {
    id: 'roundnetitalia-dba4mxiodef',
    url: 'https://www.instagram.com/roundnetitalia/p/DBa4MxIODEf/',
    account: '@roundnetitalia',
  },
];

export function InstagramFeedGrid() {
  const { t } = useLanguage();

  useEffect(() => {
    const processEmbeds = () => window.instgrm?.Embeds?.process();
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${INSTAGRAM_EMBED_SCRIPT_URL}"]`,
    );

    if (window.instgrm?.Embeds) {
      processEmbeds();
      return;
    }

    const script = existingScript ?? document.createElement('script');
    script.addEventListener('load', processEmbeds);

    if (!existingScript) {
      script.async = true;
      script.src = INSTAGRAM_EMBED_SCRIPT_URL;
      document.body.appendChild(script);
    }

    return () => script.removeEventListener('load', processEmbeds);
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {INSTAGRAM_POSTS.map((post) => (
        <div
          key={post.id}
          className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
        >
          <blockquote
            className="instagram-media"
            data-instgrm-permalink={post.url}
            data-instgrm-version="14"
            aria-label={`${t('home.igSharedPost')} ${post.account}`}
            style={{
              background: '#ffffff',
              border: 0,
              borderRadius: '12px',
              boxShadow: '0 1px 5px rgba(15, 23, 42, 0.12)',
              margin: '0 auto',
              maxWidth: '540px',
              minWidth: '326px',
              padding: 0,
              width: 'calc(100% - 2px)',
            }}
          >
            <div className="p-4">
              <a href={post.url} target="_blank" rel="noopener noreferrer">
                {t('home.igSharedPost')} {post.account}
              </a>
            </div>
          </blockquote>
        </div>
      ))}
    </div>
  );
}
