import { PageProps } from '@/Types';
import SiteLayout, { PageHeader, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import { AppCtaSection, FivePastiSection, PartnersStrip, TestimonialsSection, WhyUsSection } from '@/Components/Landing/Sections';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    canLogin?: boolean;
}

export default function Keunggulan({ tenant, canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const brandTitle = (prefix: string, suffix = '') => `${prefix}${site.brandShort}${suffix}`;
    const title = brandTitle('Kenapa Memilih ', '?');
    const subtitle = 'Alasan jamaah mempercayakan perjalanan ibadahnya kepada kami.';

    return (
        <SiteLayout tenant={tenant} active="keunggulan" title={title} description={subtitle} canLogin={canLogin}>
            <PageHeader title={title} subtitle={subtitle} crumb={title} />
            <WhyUsSection site={site} />
            <FivePastiSection />
            <TestimonialsSection site={site} />
            {site.show('app_cta') && <AppCtaSection site={site} />}
            <PartnersStrip site={site} />
        </SiteLayout>
    );
}
