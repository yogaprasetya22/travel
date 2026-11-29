import type { NewsItem } from '@/lib/landing-config';
import { PageProps } from '@/Types';
import SiteLayout, { PageHeader, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import { NewsSection } from '@/Components/Landing/Sections';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    canLogin?: boolean;
    news?: NewsItem[];
}

export default function Berita({ tenant, news = [], canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const brandTitle = (prefix: string, suffix = '') => `${prefix}${site.brandShort}${suffix}`;
    const title = 'Berita Terkini';
    const subtitle = 'Kabar keberangkatan, kegiatan, dan informasi terbaru. Beri like dan komentar di setiap berita.';

    return (
        <SiteLayout tenant={tenant} active="berita" title={title} description={subtitle} canLogin={canLogin}>
            <PageHeader title={title} subtitle={subtitle} crumb={title} />
            <NewsSection site={site} items={news} />
        </SiteLayout>
    );
}
