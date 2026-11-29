import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Hand, Maximize2, Minus, Plus, UserRound } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import type { OrgMember } from '@/lib/landing-config';

interface OrgNode extends OrgMember {
    children: OrgNode[];
}

/**
 * Susun daftar anggota menjadi pohon. Anggota tanpa atasan (atau atasannya tidak ditemukan) menjadi puncak.
 * Siklus diputus dengan `visited` agar data yang keliru tidak membuat render berulang tanpa akhir.
 */
export function buildOrgTree(members: OrgMember[]): OrgNode[] {
    const byId = new Map(members.map((m) => [m.id, m]));
    const childrenOf = new Map<string, OrgMember[]>();
    const roots: OrgMember[] = [];

    members.forEach((m) => {
        if (m.parent && m.parent !== m.id && byId.has(m.parent)) {
            childrenOf.set(m.parent, [...(childrenOf.get(m.parent) ?? []), m]);
        } else {
            roots.push(m);
        }
    });

    const visited = new Set<string>();
    const toNode = (m: OrgMember): OrgNode => {
        visited.add(m.id);
        return { ...m, children: (childrenOf.get(m.id) ?? []).filter((c) => !visited.has(c.id)).map(toNode) };
    };

    return roots.map(toNode);
}

const MIN_SCALE = 0.2;
const MAX_SCALE = 2;
const clamp = (v: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, v));

function initials(name?: string) {
    if (!name) {
        return '';
    }
    return name.replace(/^(Ust\.?|H\.|Hj\.|Dr\.?|Ir\.?)\s*/i, '').split(' ').slice(0, 2).map((w) => w.charAt(0)).join('').toUpperCase();
}

function PersonCard({ node, isRoot }: { node: OrgNode; isRoot: boolean }) {
    return (
        <Card size="sm" className={`w-40 items-center gap-2 px-3 text-center shadow-sm sm:w-44 ${isRoot ? 'bg-primary text-primary-foreground ring-primary' : ''}`}>
            {node.foto ? (
                <img src={node.foto} alt="" className="size-14 rounded-full object-cover ring-2 ring-accent" draggable={false} />
            ) : (
                <span className={`flex size-14 items-center justify-center rounded-full text-lg font-bold ring-2 ring-accent ${isRoot ? 'bg-white/15 text-white' : 'bg-secondary text-secondary-foreground'}`}>
                    {initials(node.nama) || <UserRound className="size-7" />}
                </span>
            )}
            {node.nama ? <p className="text-sm leading-tight font-semibold">{node.nama}</p> : <p className="text-sm leading-tight font-semibold">{node.jabatan}</p>}
            {node.nama && node.jabatan && (
                <Badge variant={isRoot ? 'outline' : 'secondary'} className={`h-auto max-w-full whitespace-normal py-0.5 leading-tight ${isRoot ? 'border-accent text-accent' : ''}`}>
                    {node.jabatan}
                </Badge>
            )}
        </Card>
    );
}

function TreeBranch({ nodes, depth = 0 }: { nodes: OrgNode[]; depth?: number }) {
    return (
        <ul>
            {nodes.map((node) => (
                <li key={node.id}>
                    <PersonCard node={node} isRoot={depth === 0} />
                    {node.children.length > 0 && <TreeBranch nodes={node.children} depth={depth + 1} />}
                </li>
            ))}
        </ul>
    );
}

/** Tampilan daftar bertingkat: alternatif yang mudah dibaca di layar kecil tanpa perlu zoom. */
function TreeList({ nodes, depth = 0 }: { nodes: OrgNode[]; depth?: number }) {
    return (
        <ul className={depth > 0 ? 'ml-5 border-l-2 border-primary/20 pl-4' : ''}>
            {nodes.map((node) => (
                <li key={node.id} className="py-1.5">
                    <div className="flex items-center gap-3">
                        {node.foto ? (
                            <img src={node.foto} alt="" className="size-10 shrink-0 rounded-full object-cover" />
                        ) : (
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground">{initials(node.nama) || <UserRound className="size-5" />}</span>
                        )}
                        <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">{node.nama || node.jabatan}</p>
                            {node.nama && <p className="truncate text-sm text-primary">{node.jabatan}</p>}
                        </div>
                    </div>
                    {node.children.length > 0 && <TreeList nodes={node.children} depth={depth + 1} />}
                </li>
            ))}
        </ul>
    );
}

/**
 * Kanvas bagan organisasi: geser dengan jari/mouse, zoom dengan cubit (pinch), scroll, atau tombol.
 * Otomatis menyesuaikan skala agar seluruh bagan terlihat, termasuk di layar HP.
 */
function OrgCanvas({ tree }: { tree: OrgNode[] }) {
    const viewportRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const [view, setView] = useState({ x: 0, y: 0, scale: 1 });
    const viewRef = useRef(view);
    viewRef.current = view;
    const pointers = useRef(new Map<number, { x: number; y: number }>());
    const pinch = useRef<{ dist: number } | null>(null);

    const fit = useCallback(() => {
        const vp = viewportRef.current;
        const content = contentRef.current;
        if (!vp || !content) {
            return;
        }
        const pad = 24;
        const w = content.offsetWidth;
        const h = content.offsetHeight;
        const scale = clamp(Math.min((vp.clientWidth - pad * 2) / w, (vp.clientHeight - pad * 2) / h, 1));
        setView({ scale, x: (vp.clientWidth - w * scale) / 2, y: Math.max(pad, (vp.clientHeight - h * scale) / 2) });
    }, []);

    useLayoutEffect(() => {
        fit();
    }, [fit, tree]);

    useEffect(() => {
        const vp = viewportRef.current;
        if (!vp) {
            return;
        }
        const observer = new ResizeObserver(() => fit());
        observer.observe(vp);
        return () => observer.disconnect();
    }, [fit]);

    /** Zoom dengan titik (cx, cy) di viewport tetap di tempat. */
    const zoomAt = useCallback((factor: number, cx: number, cy: number) => {
        const { x, y, scale } = viewRef.current;
        const next = clamp(scale * factor);
        const ratio = next / scale;
        setView({ scale: next, x: cx - (cx - x) * ratio, y: cy - (cy - y) * ratio });
    }, []);

    const zoomCenter = (factor: number) => {
        const vp = viewportRef.current;
        if (vp) {
            zoomAt(factor, vp.clientWidth / 2, vp.clientHeight / 2);
        }
    };

    // Listener wheel harus non-passive agar halaman tidak ikut tergulir saat zoom.
    useEffect(() => {
        const vp = viewportRef.current;
        if (!vp) {
            return;
        }
        const onWheel = (e: WheelEvent) => {
            e.preventDefault();
            const rect = vp.getBoundingClientRect();
            zoomAt(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - rect.left, e.clientY - rect.top);
        };
        vp.addEventListener('wheel', onWheel, { passive: false });
        return () => vp.removeEventListener('wheel', onWheel);
    }, [zoomAt]);

    const onPointerDown = (e: React.PointerEvent) => {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()];
            pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y) };
        }
    };

    const onPointerMove = (e: React.PointerEvent) => {
        const prev = pointers.current.get(e.pointerId);
        if (!prev) {
            return;
        }
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (pointers.current.size === 1) {
            setView((v) => ({ ...v, x: v.x + e.clientX - prev.x, y: v.y + e.clientY - prev.y }));
            return;
        }
        if (pointers.current.size === 2 && pinch.current && viewportRef.current) {
            const [a, b] = [...pointers.current.values()];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            const rect = viewportRef.current.getBoundingClientRect();
            zoomAt(dist / pinch.current.dist, (a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top);
            pinch.current = { dist };
        }
    };

    const onPointerEnd = (e: React.PointerEvent) => {
        pointers.current.delete(e.pointerId);
        if (pointers.current.size < 2) {
            pinch.current = null;
        }
    };

    return (
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
            <div
                ref={viewportRef}
                className="relative h-[62dvh] min-h-[420px] cursor-grab touch-none select-none active:cursor-grabbing md:h-[640px]"
                style={{ backgroundImage: 'radial-gradient(hsl(var(--primary) / 0.18) 1px, transparent 1px)', backgroundSize: '20px 20px' }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerEnd}
                onPointerCancel={onPointerEnd}
                role="img"
                aria-label="Bagan struktur organisasi. Gunakan tab Daftar untuk versi teks."
            >
                <div
                    ref={contentRef}
                    className="org-tree absolute top-0 left-0 w-max origin-top-left will-change-transform"
                    style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
                >
                    <TreeBranch nodes={tree} />
                </div>
            </div>

            <div className="absolute top-3 right-3 flex flex-col gap-1 rounded-xl border border-border bg-background/95 p-1 shadow-sm backdrop-blur">
                <Button variant="ghost" size="icon-lg" onClick={() => zoomCenter(1.25)} aria-label="Perbesar"><Plus /></Button>
                <Button variant="ghost" size="icon-lg" onClick={() => zoomCenter(0.8)} aria-label="Perkecil"><Minus /></Button>
                <Button variant="ghost" size="icon-lg" onClick={fit} aria-label="Pas layar"><Maximize2 /></Button>
            </div>

            <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-lg bg-background/90 px-3 py-1.5 text-xs text-muted-foreground shadow-sm">
                <Hand className="size-3.5" /> Geser untuk menjelajah · cubit atau scroll untuk zoom · {Math.round(view.scale * 100)}%
            </div>
        </div>
    );
}

export default function OrgChart({ members }: { members: OrgMember[] }) {
    const tree = useMemo(() => buildOrgTree(members), [members]);

    if (!tree.length) {
        return <p className="py-12 text-center text-muted-foreground">Struktur organisasi akan segera ditampilkan.</p>;
    }

    return (
        <Tabs defaultValue="bagan" className="gap-4">
            <TabsList className="mx-auto">
                <TabsTrigger value="bagan">Bagan</TabsTrigger>
                <TabsTrigger value="daftar">Daftar</TabsTrigger>
            </TabsList>
            <TabsContent value="bagan">
                <OrgCanvas tree={tree} />
            </TabsContent>
            <TabsContent value="daftar">
                <Card className="px-4 sm:px-6">
                    <TreeList nodes={tree} />
                </Card>
            </TabsContent>
        </Tabs>
    );
}
