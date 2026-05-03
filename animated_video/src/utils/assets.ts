import {staticFile} from 'remotion';

export const screenshots = {
  fullpage: '/assets/fullpage.png',
  hero: '/assets/hero_page.png',
  demo: '/assets/3_ChatDEMO_Section.png',
  chatCard: '/assets/4_chat_card.png',
  config: '/assets/5_Business_Configuration.png',
  portfolioA: '/assets/6_Portfolio_A.png',
  portfolioB: '/assets/6_Portfolio_B.png',
  features: '/assets/7_Features.png',
  setup: '/assets/8_SETUP.png',
  theme: '/assets/9_THEME.png',
  faq: '/assets/10_FAQ.png',
  finalCta: '/assets/11_final_cta.png',
};

export type ScreenshotKey = keyof typeof screenshots;

export const screenshotSrc = (path: string) => {
  return staticFile(path.replace(/^\/+/, ''));
};
