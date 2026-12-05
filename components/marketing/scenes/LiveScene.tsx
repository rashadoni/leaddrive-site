'use client';

import type { Lang } from '@/lib/product-map';
import { FieldScene } from './FieldScene';
import { InboxScene } from './InboxScene';
import { BookingScene } from './BookingScene';
import { SalesScene } from './SalesScene';
import { SupportScene } from './SupportScene';
import { ContractScene } from './ContractScene';
import { InvoiceScene } from './InvoiceScene';
import { MarketingScene } from './MarketingScene';
import { AiScene } from './AiScene';
import { OrdersScene } from './OrdersScene';
import { TimeScene } from './TimeScene';
import { LoyaltyScene } from './LoyaltyScene';
import { BrandScene } from './BrandScene';
import { TasksScene } from './TasksScene';
import { AnalyticsScene } from './AnalyticsScene';
import { VisitorsScene } from './VisitorsScene';
import { PriceScene } from './PriceScene';
import { TenderScene } from './TenderScene';
import { SupplyScene } from './SupplyScene';

export type LiveKind = 'field' | 'inbox' | 'booking' | 'sales' | 'support' | 'contract' | 'invoice' | 'marketing' | 'ai' | 'orders'
  | 'time' | 'loyalty' | 'brand' | 'tasks' | 'analytics' | 'visitors' | 'price' | 'tender' | 'supply';

/**
 * The live first-screen picture of each solution page: the thing the module does, happening.
 * Owner, 2026-12-04: «отнесись серьёзно к задаче по всем модулям» — no static screenshot that could
 * belong to any product; each page shows its own mechanism. Industry pages reuse their module's scene
 * with that industry's sample data (`variant`).
 */
export const LIVE_BY_SLUG: Record<string, { kind: LiveKind; variant?: string }> = {
  'whatsapp-crm': { kind: 'inbox' },
  'online-booking': { kind: 'booking' },
  'sales-crm': { kind: 'sales' },
  'support-helpdesk-crm': { kind: 'support' },
  'field-sales-crm': { kind: 'field' },
  'contract-management': { kind: 'contract' },
  'invoicing-finance': { kind: 'invoice' },
  'marketing-automation': { kind: 'marketing' },
  'ai-crm': { kind: 'ai' },
  'crm-for-clinics': { kind: 'booking', variant: 'clinic' },
  'crm-for-insurance': { kind: 'support', variant: 'insurance' },
  'crm-for-public-sector': { kind: 'support', variant: 'public' },
  'crm-for-media': { kind: 'marketing', variant: 'media' },
  'crm-for-utilities': { kind: 'field', variant: 'utility' },
  'crm-for-distribution': { kind: 'orders' },
};

export function LiveScene({ kind, lang, variant }: { kind: LiveKind; lang: Lang; variant?: string }) {
  if (kind === 'field') return <FieldScene lang={lang} variant={variant === 'utility' ? 'utility' : 'retail'} />;
  if (kind === 'inbox') return <InboxScene lang={lang} variant={variant} />;
  if (kind === 'booking') return <BookingScene lang={lang} variant={variant} />;
  if (kind === 'sales') return <SalesScene lang={lang} variant={variant} />;
  if (kind === 'support') return <SupportScene lang={lang} variant={variant} />;
  if (kind === 'contract') return <ContractScene lang={lang} variant={variant} />;
  if (kind === 'invoice') return <InvoiceScene lang={lang} variant={variant} />;
  if (kind === 'marketing') return <MarketingScene lang={lang} variant={variant} />;
  if (kind === 'ai') return <AiScene lang={lang} variant={variant} />;
  if (kind === 'orders') return <OrdersScene lang={lang} variant={variant} />;
  if (kind === 'time') return <TimeScene lang={lang} variant={variant} />;
  if (kind === 'loyalty') return <LoyaltyScene lang={lang} variant={variant} />;
  if (kind === 'brand') return <BrandScene lang={lang} variant={variant} />;
  if (kind === 'tasks') return <TasksScene lang={lang} variant={variant} />;
  if (kind === 'analytics') return <AnalyticsScene lang={lang} variant={variant} />;
  if (kind === 'visitors') return <VisitorsScene lang={lang} variant={variant} />;
  if (kind === 'price') return <PriceScene lang={lang} variant={variant} />;
  if (kind === 'tender') return <TenderScene lang={lang} variant={variant} />;
  if (kind === 'supply') return <SupplyScene lang={lang} variant={variant} />;
  return null;
}
