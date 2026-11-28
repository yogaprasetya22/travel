import { PageProps } from '@/Types';
import SiteLayout, { PageHeader, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import OrgChart from '@/Components/Landing/OrgChart';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    canLogin?: boolean;
}

export default function StrukturOrganisasi({ tenant, canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const title = 'Struktur Organisasi';
    const subtitle = `Susunan kepengurusan ${site.travelName}.`;

    return (
        <SiteLayout tenant={tenant} active="struktur" title={title} description={subtitle} canLogin={canLogin}>
            <PageHeader title={title} subtitle={subtitle} crumb={title} />
            <section className="py-8 md:py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6">
                    <OrgChart members={site.cfg.org} />
                </div>
            </section>
        </SiteLayout>
    );
}
