import { PageProps } from '@/Types';
import SiteLayout, { PageHeader, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import { LandingPackage } from '@/Components/Landing/PackageDetail';
import { FaqSection, PackagesSection, StepsSection, ToolsSection } from '@/Components/Landing/Sections';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    packages: LandingPackage[];
    canLogin?: boolean;
}

export default function Paket({ tenant, packages = [], canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const brandTitle = (prefix: string, suffix = '') => `${prefix}${site.brandShort}${suffix}`;
    const title = 'Paket Umrah';
    const subtitle = 'Bandingkan jadwal, hotel, fasilitas include/exclude, dan sisa kursi setiap paket.';

    return (
        <SiteLayout tenant={tenant} active="paket" title={title} description={subtitle} canLogin={canLogin}>
            <PageHeader title={title} subtitle={subtitle} crumb={title} />
            <PackagesSection site={site} packages={packages} />
            {site.show('steps') && <StepsSection />}
            <ToolsSection site={site} packages={packages} />
            <FaqSection site={site} />
        </SiteLayout>
    );
}
