import { PageProps } from '@/Types';
import SiteLayout, { PageHeader, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import { AppCtaSection, PartnersStrip, WhyUsSection } from '@/Components/Landing/Sections';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    canLogin?: boolean;
}

export default function Keunggulan({ tenant, canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const brandTitle = (prefix: string, suffix = '') => `${prefix}${site.brandShort}${suffix}`;
    const title = brandTitle('Kenapa Memilih ', '?');

    return (
        <SiteLayout tenant={tenant} active="keunggulan" title={title} canLogin={canLogin}>
            <PageHeader title={title} subtitle={'Alasan jamaah mempercayakan perjalanan ibadahnya kepada kami.'} crumb={title} />
            <WhyUsSection site={site} />
            {site.show('app_cta') && <AppCtaSection site={site} />}
            <PartnersStrip site={site} />
        </SiteLayout>
    );
}
