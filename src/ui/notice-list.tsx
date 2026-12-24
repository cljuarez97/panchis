import type { Notice } from '@/domain/wellbeing';

import { Banner } from './kit';

export const NoticeList = ({ notices }: { notices: Notice[] }) =>
  notices.map(n => <Banner key={n.id} tone={n.level === 'urgente' ? 'danger' : 'warn'} title={n.title}>{n.text}</Banner>);
