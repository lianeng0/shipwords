import { defineSite } from '@shipwords/core/site';

export default defineSite({
  id: 'santacamgen',
  name: 'SantaCamGenerator',
  url: 'https://santacamgenerator.com',
  locales: ['en'],
  defaultLocale: 'en',
  products: [
    {
      id: 'credits_30',
      kind: 'credits',
      name: 'Starter · 30 credits',
      price: { amount: 499, currency: 'usd' },
      credits: 30,
      expiresDays: null,
    },
    {
      id: 'credits_60',
      kind: 'credits',
      name: 'Duo · 60 credits',
      price: { amount: 899, currency: 'usd' },
      credits: 60,
      expiresDays: null,
    },
    {
      id: 'credits_120',
      kind: 'credits',
      name: 'Family Pack · 120 credits',
      price: { amount: 1499, currency: 'usd' },
      credits: 120,
      expiresDays: null,
    },
  ],
  signup: { bonusCredits: 0, bonusExpiresDays: null, bonusPerIpDaily: 1 },
  guest: { dailyPerDevice: 0, dailyPerIp: 0, dailySiteBudget: 0, minRecaptchaScore: 0.5 },
  billing: { provider: 'stripe', automaticTax: false },
  analytics: { ga4: 'G-2JQHJ1EMHS' },
});
