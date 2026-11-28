import { PageProps } from '@/Types';
import SiteLayout, { PageHeader, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import { LandingPackage } from '@/Components/Landing/PackageDetail';
import { PackagesSection, ToolsSection } from '@/Components/Landing/Sections';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    packages: LandingPackage[];
    canLogin?: boolean;
}

export default function Paket({ tenant, packages = [], canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const brandTitle = (prefix: string, suffix = '') => `${prefix}${site.brandShort}${suffix}`;
    const title = 'Paket Umrah';

    return (
        <SiteLayout tenant={tenant} active="paket" title={title} canLogin={canLogin}>
            <PageHeader title={title} subtitle={'Pilih paket sesuai kebutuhan. Lihat detail fasilitas, hotel, dan itinerary di setiap paket.'} crumb={title} />
            <PackagesSection site={site} packages={packages} />
            <ToolsSection site={site} packages={packages} />
        </SiteLayout>
    );
}
