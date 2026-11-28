import { PageProps } from '@/Types';
import SiteLayout, { PageHeader, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import { FivePastiSection, LegalSection, OfficialBanksSection, OfficialBank } from '@/Components/Landing/Sections';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    banks: OfficialBank[];
    canLogin?: boolean;
}

export default function Legalitas({ tenant, banks = [], canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const brandTitle = (prefix: string, suffix = '') => `${prefix}${site.brandShort}${suffix}`;
    const title = 'Legalitas & Perizinan';
    const subtitle = 'Izin resmi, akreditasi, dan rekening resmi perusahaan.';

    return (
        <SiteLayout tenant={tenant} active="legalitas" title={title} description={subtitle} canLogin={canLogin}>
            <PageHeader title={title} subtitle={subtitle} crumb={title} />
            <LegalSection site={site} />
            <FivePastiSection />
            <OfficialBanksSection banks={banks} />
        </SiteLayout>
    );
}
