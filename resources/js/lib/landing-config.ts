/**
 * Tipe dan nilai default konfigurasi website publik tenant (CMS Landing Page).
 *
 * Sengaja dipisah dari halaman `Pages/Settings/LandingCms.tsx`: bila file halaman di-import oleh
 * komponen lain, Vite meleburnya ke chunk bersama dan halaman itu hilang dari manifest (error 500).
 */
/** Item navbar website. `href` berupa path relatif (mis. /paket) atau URL lengkap. */
export interface NavMenuItem {
    label?: string;
    href?: string;
    description?: string;
    children?: NavMenuItem[];
}

/** Anggota struktur organisasi. `parent` berisi `id` atasan; kosong berarti puncak bagan. */
export interface OrgMember {
    id: string;
    nama?: string;
    jabatan?: string;
    foto?: string;
    parent?: string | null;
}

export interface LandingConfig {
    branding?: {
        tagline?: string;
        background_image?: string;
        cta_app_title?: string;
        cta_app_subtitle?: string;
        app_link?: string;
    };
    about?: {
        prakata?: string;
        visi?: string;
        misi?: string[];
    };
    hero_slides?: Array<{ gambar?: string; gambar_mobile?: string; judul?: string; subjudul?: string; link?: string }>;
    nav?: NavMenuItem[];
    why_us?: Array<{ title?: string; description?: string }>;
    testimonials?: Array<{ nama?: string; kota?: string; tahun?: string; isi?: string; foto?: string }>;
    faq?: Array<{ q?: string; a?: string }>;
    team?: Array<{ nama?: string; jabatan?: string; foto?: string }>;
    org?: OrgMember[];
    /** Logo mitra resmi (maskapai, hotel, bank, dll) yang diunggah owner. */
    partner_logos?: Array<{ nama?: string; logo?: string; link?: string }>;
    /** Layanan pendampingan jamaah lansia yang benar-benar disediakan travel (diisi owner). */
    senior_care?: Array<{ judul?: string; deskripsi?: string }>;
    /** Foto dokumentasi keberangkatan/manasik asli. */
    gallery?: Array<{ gambar?: string; keterangan?: string }>;
    news?: Array<{ judul?: string; tanggal?: string; ringkasan?: string; gambar?: string; link?: string }>;
    social?: {
        instagram?: string;
        facebook?: string;
        youtube?: string;
        tiktok?: string;
        x?: string;
        threads?: string;
        linkedin?: string;
        whatsapp?: string;
    };
    contact?: {
        telepon?: string;
        email?: string;
        alamat?: string;
        maps_url?: string;
    };
    hero?: {
        badge_text?: string;
        title?: string;
        subtitle?: string;
        cta_package_text?: string;
        cta_calc_text?: string;
    };
    stats?: {
        jamaah_count?: string;
        satisfaction_rate?: string;
        on_time_rate?: string;
        experience_years?: string;
    };
    visibility?: {
        hero?: boolean;
        search_bar?: boolean;
        stats?: boolean;
        partners?: boolean;
        katalog?: boolean;
        kalkulator?: boolean;
        legalitas?: boolean;
        testimoni?: boolean;
        tracking?: boolean;
        about?: boolean;
        why_us?: boolean;
        team?: boolean;
        news?: boolean;
        app_cta?: boolean;
        faq?: boolean;
        steps?: boolean;
        org?: boolean;
    };
    legalitas?: {
        nomor_ppiu?: string;
        akreditasi?: string;
        title?: string;
        subtitle?: string;
        documents?: Array<{ nama?: string; nomor?: string }>;
        /** Tautan ke situs resmi pemerintah untuk memverifikasi izin travel. */
        verify_url?: string;
    };
    partners?: {
        airlines?: string[];
        hotels?: string[];
    };
}

export const DEFAULT_LANDING_CONFIG: LandingConfig = {
    branding: {
        tagline: 'DISINI MUDAHNYA KE BAITULLAH',
        background_image: '',
        cta_app_title: 'Daftar Umrah semakin mudah dengan Aplikasi',
        cta_app_subtitle: 'Pilih paket, unggah dokumen, bayar, dan pantau status keberangkatan langsung dari genggaman Anda.',
        app_link: '',
    },
    about: {
        prakata: 'Assalamu\'alaikum warahmatullahi wabarakatuh. Kami hadir untuk mendampingi setiap tamu Allah agar dapat beribadah dengan tenang, nyaman, dan sesuai tuntunan sunnah.',
        visi: 'Menjadi penyelenggara perjalanan ibadah umrah dan haji yang amanah, profesional, dan terpercaya.',
        misi: [
            'Memberikan bimbingan ibadah sesuai Al-Qur\'an dan Sunnah.',
            'Melayani jamaah dengan sepenuh hati sejak pendaftaran hingga kepulangan.',
            'Menjamin kepastian jadwal, tiket, visa, dan akomodasi.',
        ],
    },
    why_us: [
        { title: 'Resmi & Terdaftar', description: 'Berizin resmi Kementerian Agama RI sebagai PPIU.' },
        { title: 'Pembimbing Berpengalaman', description: 'Muthawif dan pembimbing ibadah yang mendampingi selama perjalanan.' },
        { title: 'Hotel Dekat Masjid', description: 'Akomodasi pilihan dengan jarak dekat ke Masjidil Haram dan Masjid Nabawi.' },
        { title: 'Pembayaran Transparan', description: 'Cicilan dan invoice tercatat rapi, bisa dicek kapan saja secara online.' },
    ],
    team: [],
    news: [],
    testimonials: [],
    faq: [
        { q: 'Bagaimana cara mendaftar umrah?', a: 'Pilih paket di halaman Paket, klik Daftar, isi data diri dan unggah KTP serta KK, lalu bayar uang muka ke rekening resmi perusahaan. Tim kami akan menghubungi Anda untuk langkah berikutnya.' },
        { q: 'Dokumen apa saja yang perlu disiapkan?', a: 'Umumnya KTP, Kartu Keluarga, paspor yang masih berlaku, dan pas foto. Persyaratan lengkap mengikuti ketentuan terbaru dari pemerintah Arab Saudi dan Kementerian Agama; tim kami akan memandu Anda.' },
        { q: 'Apakah pembayaran bisa dicicil?', a: 'Bisa. Setelah membayar uang muka, sisa biaya dapat dicicil sesuai ketentuan paket. Setiap setoran tercatat dan invoicenya dapat dicek di halaman Cek Status.' },
        { q: 'Bagaimana memastikan pembayaran saya aman?', a: 'Transfer hanya ke rekening resmi atas nama perusahaan yang tercantum di halaman Kontak dan Legalitas. Setiap pembayaran mendapat invoice resmi yang keasliannya dapat diverifikasi secara online.' },
        { q: 'Bagaimana cara memantau status pendaftaran?', a: 'Buka halaman Cek Status, masukkan kode pendaftaran, nomor invoice, atau nomor WhatsApp, lalu 4 digit terakhir NIK KTP Anda.' },
    ],
    social: { instagram: '', facebook: '', youtube: '', tiktok: '', x: '', threads: '', linkedin: '', whatsapp: '' },
    contact: { telepon: '', email: '', alamat: '', maps_url: '' },
    hero: {
        badge_text: 'Travel Booking Engine Resmi & Terpercaya',
        title: 'Wujudkan Ibadah ke Baitullah dengan Kepastian Jadwal & Layanan Prima',
        subtitle: 'Transparan, akomodasi dekat pelataran masjid, bimbingan manasik intensif, dan kepastian tiket penerbangan.',
        cta_package_text: 'Jelajahi Paket Umroh & Haji',
        cta_calc_text: 'Simulasi Tabungan',
    },
    // Dikosongkan: angka pencapaian hanya tampil bila owner mengisi data aslinya.
    stats: {
        jamaah_count: '',
        satisfaction_rate: '',
        on_time_rate: '',
        experience_years: '',
    },
    visibility: {
        hero: true,
        search_bar: true,
        stats: true,
        partners: true,
        katalog: true,
        kalkulator: true,
        legalitas: true,
        testimoni: true,
        tracking: true,
        about: true,
        why_us: true,
        team: true,
        news: true,
        app_cta: true,
        faq: true,
        steps: true,
    },
    legalitas: {
        // Dikosongkan: nomor izin wajib diisi owner sesuai dokumen resmi, tidak boleh contoh.
        nomor_ppiu: '',
        akreditasi: '',
        verify_url: '',
        title: 'Legalitas & Perizinan',
        subtitle: 'Kami menjunjung tinggi perlindungan dan kepastian hukum ibadah bagi seluruh jamaah.',
        documents: [],
    },
    // Dikosongkan: mitra hanya tampil bila owner mengunggah logo mitra yang sebenarnya.
    partners: { airlines: [], hotels: [] },
    partner_logos: [],
};

export type SocialKey = 'instagram' | 'facebook' | 'tiktok' | 'youtube' | 'whatsapp' | 'x' | 'threads' | 'linkedin';

/** Platform sosial media yang bisa diisi di CMS, beserta cara membentuk link dari username. */
export const SOCIAL_PLATFORMS: Array<{ key: SocialKey; label: string; base: string; placeholder: string; hint: string }> = [
    { key: 'instagram', label: 'Instagram', base: 'https://instagram.com/', placeholder: '@setiaharamaintour', hint: 'Username atau link profil' },
    { key: 'facebook', label: 'Facebook', base: 'https://facebook.com/', placeholder: 'setiaharamaintour', hint: 'Nama halaman atau link' },
    { key: 'tiktok', label: 'TikTok', base: 'https://www.tiktok.com/@', placeholder: '@setiaharamaintour', hint: 'Username atau link profil' },
    { key: 'youtube', label: 'YouTube', base: 'https://youtube.com/@', placeholder: '@setiaharamaintour', hint: 'Nama channel atau link' },
    { key: 'whatsapp', label: 'Saluran / Grup WhatsApp', base: 'https://wa.me/', placeholder: 'https://whatsapp.com/channel/...', hint: 'Link saluran/grup, atau nomor' },
    { key: 'x', label: 'X (Twitter)', base: 'https://x.com/', placeholder: '@setiaharamaintour', hint: 'Username atau link' },
    { key: 'threads', label: 'Threads', base: 'https://www.threads.net/@', placeholder: '@setiaharamaintour', hint: 'Username atau link' },
    { key: 'linkedin', label: 'LinkedIn', base: 'https://www.linkedin.com/company/', placeholder: 'setia-haramain-tour', hint: 'Nama perusahaan atau link' },
];

/**
 * Ubah isian sosial media menjadi link. Owner boleh mengisi link lengkap atau cukup username
 * (misalnya "@setia"); untuk WhatsApp, nomor 08xx diubah ke format wa.me/62xx.
 * Mengembalikan string kosong bila isian tidak bisa dijadikan link yang aman.
 */
export function socialUrl(key: SocialKey, value?: string): string {
    const v = (value ?? '').trim();
    if (!v) {
        return '';
    }
    if (/^https?:\/\//i.test(v)) {
        return v;
    }
    const platform = SOCIAL_PLATFORMS.find((p) => p.key === key);
    if (!platform) {
        return '';
    }
    if (key === 'whatsapp') {
        const digits = v.replace(/\D/g, '').replace(/^0/, '62');
        return digits ? platform.base + digits : '';
    }
    const handle = v.replace(/^@/, '');
    return /^[\w.\-]+$/.test(handle) ? platform.base + handle : '';
}

/** Teks singkat untuk ditampilkan, misalnya "@setiaharamaintour". */
export function socialHandle(value?: string): string {
    const v = (value ?? '').trim();
    if (!/^https?:\/\//i.test(v)) {
        return v.startsWith('@') || /^\+?[\d\s-]+$/.test(v) ? v : `@${v}`;
    }
    const path = v.replace(/^https?:\/\/[^/]+\/?/i, '').replace(/[/?#].*$/, '');
    return path ? (path.startsWith('@') ? path : `@${path}`) : v.replace(/^https?:\/\//i, '');
}

/** Berita dari tabel `berita` (bukan lagi dari JSON CMS), dengan jumlah like & komentar. */
export interface NewsItem {
    id: number;
    judul: string;
    slug: string;
    ringkasan?: string | null;
    gambar?: string | null;
    tanggal?: string | null;
    likes_count?: number;
    komentar_count?: number;
}
