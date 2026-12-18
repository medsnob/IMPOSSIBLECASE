import { fileURLToPath } from 'node:url';
import { profile, languages } from './identity.mjs';
import { applyStatic } from './pages.mjs';

// Add this integration last, after sitemap(). Both profiles are real Astro routes.
// Byline and head edits run on the final static output, never on the source stories.
export default function impossibleCaseSEO(){
  return {
    name:'impossible-case-authorship',
    hooks:{
      'astro:config:setup':({injectRoute})=>{
        for(const lang of languages){
          injectRoute({
            pattern:profile(lang).slice(0,-1),
            entrypoint:new URL('./Profile.astro',import.meta.url),
            prerender:true
          });
        }
      },
      'astro:build:done':({dir,logger})=>{
        const count=applyStatic(fileURLToPath(dir));
        logger.info('Author profiles generated. Updated '+count+' static pages.');
      }
    }
  };
}
