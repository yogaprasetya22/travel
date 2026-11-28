import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/**
 * URL Bio Link agen, contoh: https://setiaharamaintour.travel.kolibrinektara.com/agen/AG-06063D
 *
 * Alamat tenant (`public_url`) selalu dihitung server dari APP_URL dan subdomain tenant, tidak ditebak dari
 * host browser. Akun tanpa tenant (mis. Super Admin Master) tidak punya bio link, jadi hasilnya string kosong.
 */
export function getAgentBioUrl(
    referralCode?: string | null,
    _tenantSubdomain?: string | null,
    tenantPublicUrl?: string | null
): string {
    if (!referralCode || !tenantPublicUrl) {
        return '';
    }

    return `${tenantPublicUrl.replace(/\/$/, '')}/agen/${referralCode}`;
}

/**
 * Universal clipboard copy supporting both Secure Contexts (HTTPS/localhost)
 * and non-secure HTTP IP address environments with fallback.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
    if (!text || typeof window === 'undefined') return false;

    try {
        if (navigator?.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
            return true;
        }
    } catch (err) {
        // proceed to legacy fallback
    }

    try {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const successful = document.execCommand("copy");
        document.body.removeChild(textArea);
        return successful;
    } catch (err) {
        return false;
    }
}
