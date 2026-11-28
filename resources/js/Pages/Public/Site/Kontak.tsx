import { PageProps } from '@/Types';
import SiteLayout, { PageHeader, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import { ContactSection, FaqSection, OfficialBanksSection, OfficialBank } from '@/Components/Landing/Sections';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    banks: OfficialBank[];
    canLogin?: boolean;
}

export default function Kontak({ tenant, banks = [], canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const brandTitle = (prefix: string, suffix = '') => `${prefix}${site.brandShort}${suffix}`;
    const title = 'Hubungi Kami';
    const subtitle = 'Kami siap membantu menjawab pertanyaan seputar umrah dan haji.';

    return (
        <SiteLayout tenant={tenant} active="kontak" title={title} description={subtitle} canLogin={canLogin}>
            <PageHeader title={title} subtitle={subtitle} crumb={title} />
            <ContactSection site={site} />
            <OfficialBanksSection banks={banks} />
            <FaqSection site={site} />
        </SiteLayout>
    );
}
