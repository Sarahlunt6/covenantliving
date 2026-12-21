// /rss.xml: the blog feed. Pinterest reads it to create a Pin for each new post.
// Each item carries the post's tall Pinterest image (pinImage) as its picture.
import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { getPosts } from '../data/posts';
import { getProduct } from '../data/products';
import { SITE } from '../data/site';

const mime = (file: string) => (file.endsWith('.png') ? 'image/png' : file.endsWith('.webp') ? 'image/webp' : 'image/jpeg');

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts();
  return rss({
    title: `${SITE.name} Blog`,
    description: SITE.tagline,
    site: site!,
    xmlns: { media: 'http://search.yahoo.com/mrss/' },
    items: posts.map((post) => {
      const img = post.data.pinImage ?? post.data.heroImage ?? getProduct(post.data.product)?.image;
      const url = img ? new URL(img, site).href : undefined;
      const file = img ? path.join(process.cwd(), 'public', img) : '';
      const length = file && fs.existsSync(file) ? fs.statSync(file).size : 0;
      return {
        title: post.data.title,
        link: `/blog/${post.id}/`,
        description: post.data.description,
        pubDate: post.data.pubDate,
        categories: [post.data.category],
        ...(url
          ? {
              enclosure: { url, length, type: mime(img!) },
              customData: `<media:content url="${url}" medium="image" type="${mime(img!)}" />`,
            }
          : {}),
      };
    }),
    customData: '<language>en-us</language>',
  });
};
