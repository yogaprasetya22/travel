import React, { useRef, useState } from 'react';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import {
    Bold,
    Heading2,
    Heading3,
    ImagePlus,
    Italic,
    Link2,
    List,
    ListOrdered,
    Loader2,
    Minus,
    Pilcrow,
    Quote,
    Redo2,
    Strikethrough,
    Underline,
    Undo2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface RichTextEditorProps {
    value: string;
    onChange: (html: string) => void;
    placeholder?: string;
    /** Endpoint unggah gambar; harus mengembalikan JSON `{ url }`. */
    uploadUrl?: string;
    className?: string;
}

function xsrfToken(): string {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

/** Isi lama berupa teks polos diubah ke paragraf HTML agar tetap rapi di editor. */
function toHtml(value: string): string {
    if (!value || /<[a-z][\s\S]*>/i.test(value)) {
        return value;
    }
    return value
        .split(/\n{2,}/)
        .map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')}</p>`)
        .join('');
}

function ToolbarButton({ onClick, active, disabled, label, children }: { onClick: () => void; active?: boolean; disabled?: boolean; label: string; children: React.ReactNode }) {
    return (
        <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onClick}
            disabled={disabled}
            title={label}
            aria-label={label}
            aria-pressed={active}
            className={cn(
                'inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4',
                active && 'bg-primary/10 text-primary',
            )}
        >
            {children}
        </button>
    );
}

function Toolbar({ editor, onPickImage, uploading }: { editor: Editor; onPickImage?: () => void; uploading: boolean }) {
    const state = useEditorState({
        editor,
        selector: ({ editor: e }) => ({
            bold: e.isActive('bold'),
            italic: e.isActive('italic'),
            underline: e.isActive('underline'),
            strike: e.isActive('strike'),
            h2: e.isActive('heading', { level: 2 }),
            h3: e.isActive('heading', { level: 3 }),
            paragraph: e.isActive('paragraph'),
            bullet: e.isActive('bulletList'),
            ordered: e.isActive('orderedList'),
            quote: e.isActive('blockquote'),
            link: e.isActive('link'),
            canUndo: e.can().undo(),
            canRedo: e.can().redo(),
        }),
    });

    const setLink = () => {
        const previous = editor.getAttributes('link').href as string | undefined;
        const url = window.prompt('Masukkan link (contoh: https://...). Kosongkan untuk menghapus link.', previous ?? 'https://');
        if (url === null) {
            return;
        }
        if (url.trim() === '' || url.trim() === 'https://') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
            return;
        }
        editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
    };

    const divider = <span className="mx-1 h-5 w-px bg-border" aria-hidden />;

    return (
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/40 p-1.5 backdrop-blur">
            <ToolbarButton label="Urungkan" onClick={() => editor.chain().focus().undo().run()} disabled={!state.canUndo}><Undo2 /></ToolbarButton>
            <ToolbarButton label="Ulangi" onClick={() => editor.chain().focus().redo().run()} disabled={!state.canRedo}><Redo2 /></ToolbarButton>
            {divider}
            <ToolbarButton label="Paragraf" active={state.paragraph} onClick={() => editor.chain().focus().setParagraph().run()}><Pilcrow /></ToolbarButton>
            <ToolbarButton label="Judul besar" active={state.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 /></ToolbarButton>
            <ToolbarButton label="Subjudul" active={state.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 /></ToolbarButton>
            {divider}
            <ToolbarButton label="Tebal (Ctrl+B)" active={state.bold} onClick={() => editor.chain().focus().toggleBold().run()}><Bold /></ToolbarButton>
            <ToolbarButton label="Miring (Ctrl+I)" active={state.italic} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic /></ToolbarButton>
            <ToolbarButton label="Garis bawah (Ctrl+U)" active={state.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}><Underline /></ToolbarButton>
            <ToolbarButton label="Coret" active={state.strike} onClick={() => editor.chain().focus().toggleStrike().run()}><Strikethrough /></ToolbarButton>
            {divider}
            <ToolbarButton label="Daftar berpoin" active={state.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}><List /></ToolbarButton>
            <ToolbarButton label="Daftar bernomor" active={state.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered /></ToolbarButton>
            <ToolbarButton label="Kutipan" active={state.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote /></ToolbarButton>
            <ToolbarButton label="Garis pemisah" onClick={() => editor.chain().focus().setHorizontalRule().run()}><Minus /></ToolbarButton>
            {divider}
            <ToolbarButton label="Sisipkan link" active={state.link} onClick={setLink}><Link2 /></ToolbarButton>
            {onPickImage && (
                <ToolbarButton label="Sisipkan gambar" onClick={onPickImage} disabled={uploading}>
                    {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />}
                </ToolbarButton>
            )}
        </div>
    );
}

/**
 * Editor teks ala dokumen (Tiptap): judul, tebal/miring, daftar, kutipan, link, dan gambar di tengah tulisan.
 * Menghasilkan HTML; server wajib membersihkannya sebelum disimpan.
 */
export default function RichTextEditor({ value, onChange, placeholder = 'Mulai menulis…', uploadUrl, className }: RichTextEditorProps) {
    const fileRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3] },
                link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
            }),
            Image.configure({ HTMLAttributes: { loading: 'lazy' } }),
            Placeholder.configure({ placeholder }),
        ],
        content: toHtml(value),
        editorProps: {
            attributes: { class: 'news-content min-h-[320px] px-4 py-3 focus:outline-none sm:px-6' },
        },
        onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
    });

    const uploadImage = async (file: File) => {
        if (!editor || !uploadUrl) {
            return;
        }
        setUploading(true);
        setUploadError('');
        try {
            const body = new FormData();
            body.append('image', file);
            const response = await fetch(uploadUrl, {
                method: 'POST',
                body,
                credentials: 'same-origin',
                headers: { Accept: 'application/json', 'X-XSRF-TOKEN': xsrfToken(), 'X-Requested-With': 'XMLHttpRequest' },
            });
            if (!response.ok) {
                throw new Error();
            }
            const { url } = (await response.json()) as { url: string };
            editor.chain().focus().setImage({ src: url, alt: '' }).run();
        } catch {
            setUploadError('Gambar gagal diunggah. Pastikan formatnya JPG/PNG/WebP dan ukurannya di bawah 4MB.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className={cn('overflow-hidden rounded-xl border border-input bg-background focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20', className)}>
            {editor && <Toolbar editor={editor} uploading={uploading} onPickImage={uploadUrl ? () => fileRef.current?.click() : undefined} />}
            <EditorContent editor={editor} />
            {uploadError && <p className="border-t border-border px-4 py-2 text-xs text-destructive">{uploadError}</p>}
            {uploadUrl && (
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                            void uploadImage(file);
                        }
                        e.target.value = '';
                    }}
                />
            )}
        </div>
    );
}
