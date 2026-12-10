import { useLanguage } from '@/i18n/LanguageContext';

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

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {INSTAGRAM_POSTS.map((post) => (
        <div
          key={post.id}
          className="relative aspect-square overflow-hidden rounded-2xl bg-slate-900 border border-slate-200 shadow-xs"
        >
          <iframe
            src={`${post.url}embed/`}
            title={`${t('home.igSharedPost')} ${post.account}`}
            loading="lazy"
            className="h-full w-full border-0 bg-white"
          >
            <a href={post.url} target="_blank" rel="noopener noreferrer">
              {t('home.igSharedPost')} {post.account}
            </a>
          </iframe>
        </div>
      ))}
    </div>
  );
}
