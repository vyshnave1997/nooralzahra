import NotFoundContent from '@/components/NotFoundContent';
import SiteLayout from './(site)/layout';

export const metadata = { title: 'Page not found' };

/** Any address that matches no route. Sits outside the (site) group, so it adds the header and footer itself. */
export default function NotFound() {
  return <SiteLayout><NotFoundContent /></SiteLayout>;
}
