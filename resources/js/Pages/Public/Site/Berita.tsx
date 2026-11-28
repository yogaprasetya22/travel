import { PageProps } from '@/Types';
import SiteLayout, { PageHeader, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import { NewsSection } from '@/Components/Landing/Sections';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    canLogin?: boolean;
}

export default function Berita({ tenant, canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const brandTitle = (prefix: string, suffix = '') => `${prefix}${site.brandShort}${suffix}`;
    const title = 'Berita Terkini';

    return (
        <SiteLayout tenant={tenant} active="berita" title={title} canLogin={canLogin}>
            <PageHeader title={title} subtitle={'Kabar keberangkatan, kegiatan, dan informasi terbaru.'} crumb={title} />
            <NewsSection site={site} />
        </SiteLayout>
    );
}
