import type { Lang } from './product-map';

/** Drawn CRM screens filled with made-up sample data — no customer data. Same file names and sizes as the old screenshots. */
export type Shot = { src: string; w: number; h: number; caption: Record<Lang, string> };

export const SHOTS: Record<string, Shot> = {
  deals: { src: '/screens/deals.webp', w: 1470, h: 614, caption: { az: 'Nümunə ekran: satış boru xətti və sövdələşmələr', ru: 'Пример экрана: воронка и сделки', en: 'Sample screen: pipeline and deals' } },
  inbox: { src: '/screens/inbox.webp', w: 1470, h: 686, caption: { az: 'Nümunə ekran: Gələn qutusu, WhatsApp söhbəti və lid kartı', ru: 'Пример экрана: Inbox, диалог WhatsApp и карточка лида', en: 'Sample screen: inbox, a WhatsApp chat and the lead card' } },
  deal: { src: '/screens/deal.webp', w: 1568, h: 690, caption: { az: 'Nümunə ekran: sövdələşmə kartı və AI proqnozu', ru: 'Пример экрана: карточка сделки и AI-прогноз', en: 'Sample screen: deal card and AI forecast' } },
  forecast: { src: '/screens/forecast.webp', w: 1470, h: 598, caption: { az: 'Nümunə ekran: satış proqnozu və kvotalar', ru: 'Пример экрана: прогноз продаж и квоты', en: 'Sample screen: sales forecast and quotas' } },
  leads: { src: '/screens/leads.webp', w: 1470, h: 596, caption: { az: 'Nümunə ekran: lid analitikası', ru: 'Пример экрана: аналитика лидов', en: 'Sample screen: lead analytics' } },
  contract: { src: '/screens/contract.webp', w: 1470, h: 686, caption: { az: 'Nümunə ekran: müqavilə kartı və Advisor riski', ru: 'Пример экрана: карточка договора и риск от Advisor', en: 'Sample screen: contract card and Advisor risk' } },
  invoices: { src: '/screens/invoices.webp', w: 1568, h: 701, caption: { az: 'Nümunə ekran: hesab-fakturalar', ru: 'Пример экрана: счета', en: 'Sample screen: invoices' } },
  routes: { src: '/screens/routes.webp', w: 1568, h: 701, caption: { az: 'Nümunə ekran: marşrut təqvimi', ru: 'Пример экрана: календарь маршрутов', en: 'Sample screen: route calendar' } },
  map: { src: '/screens/map.webp', w: 1568, h: 701, caption: { az: 'Nümunə ekran: canlı xəritə sahə komandası üçün', ru: 'Пример экрана: живая карта полевой команды', en: 'Sample screen: live map of the field team' } },
  agent: { src: '/screens/agent.webp', w: 1568, h: 701, caption: { az: 'Nümunə ekran: dəstək agentinin masaüstü, SLA və KPI', ru: 'Пример экрана: рабочий стол агента поддержки, SLA и KPI', en: 'Sample screen: support agent desktop, SLA and KPI' } },
  sla: { src: '/screens/sla.webp', w: 1568, h: 701, caption: { az: 'Nümunə ekran: SLA siyasətləri', ru: 'Пример экрана: политики SLA', en: 'Sample screen: SLA policies' } },
  kb: { src: '/screens/kb.webp', w: 1568, h: 701, caption: { az: 'Nümunə ekran: bilik bazası', ru: 'Пример экрана: база знаний', en: 'Sample screen: knowledge base' } },
  campaign: { src: '/screens/campaign.webp', w: 1470, h: 686, caption: { az: 'Nümunə ekran: kampaniya analitikası', ru: 'Пример экрана: аналитика кампаний', en: 'Sample screen: campaign analytics' } },
  advisor: { src: '/screens/advisor.webp', w: 1470, h: 686, caption: { az: 'Nümunə ekran: Da Vinci idarəetmə mərkəzi', ru: 'Пример экрана: центр управления Da Vinci', en: 'Sample screen: Da Vinci control centre' } },
  dashboard: { src: '/screens/dashboard.webp', w: 1470, h: 686, caption: { az: 'Nümunə ekran: idarə paneli', ru: 'Пример экрана: панель управления', en: 'Sample screen: dashboard' } },
};

/** Industry pages keep the illustrated scene: there are no audited screens of the industry modules yet. */
export const SOLUTION_SHOT: Record<string, string> = { 'whatsapp-crm': 'inbox', 'sales-crm': 'deals', 'support-helpdesk-crm': 'agent', 'field-sales-crm': 'routes', 'contract-management': 'contract', 'invoicing-finance': 'invoices', 'ai-crm': 'advisor' };

export const ARTICLE_SHOT: Record<string, string> = { 'what-is-crm': 'dashboard', 'how-to-choose-crm-azerbaijan': 'inbox', 'whatsapp-business-api-crm': 'inbox', 'what-is-sla': 'sla', 'sales-funnel-conversion': 'leads', 'field-sales-control': 'routes', 'crm-implementation-steps': 'deals', 'ai-in-crm': 'advisor', 'why-leads-get-lost': 'leads', 'contract-approval-speed': 'contract', 'receivables-reminders': 'invoices', 'nps-customer-feedback': 'campaign' };
