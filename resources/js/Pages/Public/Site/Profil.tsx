import { PageProps } from '@/Types';
import SiteLayout, { PageHeader, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import { AboutSection, StatsBand, TestimonialsSection, WhyUsSection } from '@/Components/Landing/Sections';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    canLogin?: boolean;
}

export default function Profil({ tenant, canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const brandTitle = (prefix: string, suffix = '') => `${prefix}${site.brandShort}${suffix}`;
    const title = brandTitle('Tentang ');
    const subtitle = 'Prakata, visi, dan misi kami dalam melayani tamu Allah.';

    return (
        <SiteLayout tenant={tenant} active="profil" title={title} description={subtitle} canLogin={canLogin}>
            <PageHeader title={title} subtitle={subtitle} crumb={title} />
            <AboutSection site={site} />
            {site.show('stats') && <StatsBand site={site} />}
            <WhyUsSection site={site} compact />
            <TestimonialsSection site={site} />
        </SiteLayout>
    );
}
