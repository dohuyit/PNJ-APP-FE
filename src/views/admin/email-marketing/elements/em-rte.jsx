'use client';

import { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';

import { Iconify } from 'src/components/iconify';

import { EM_PERSONAL_TAGS } from '../constants';

const BAR_BTN_SX = {
    minWidth: 30, height: 30, px: '7px', border: 0, borderRadius: '7px',
    bgcolor: 'transparent', color: 'grey.700', cursor: 'pointer',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: '5px', fontSize: 12.5, fontWeight: 500, fontFamily: 'inherit',
    '&:hover': { bgcolor: 'background.paper', color: 'text.primary' },
    '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: '1px' },
};

const SEP_SX = { width: '1px', height: 18, bgcolor: 'rgba(145,158,171,.4)', mx: '4px', display: 'inline-block' };

function BtnBold(props)      { return <Box component="button" type="button" sx={BAR_BTN_SX} {...props}><Box component="b" sx={{ fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 700, fontSize: 14 }}>B</Box></Box>; }
function BtnItalic(props)    { return <Box component="button" type="button" sx={BAR_BTN_SX} {...props}><Box component="i" sx={{ fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic', fontWeight: 600, fontSize: 14 }}>I</Box></Box>; }
function BtnUnderline(props) { return <Box component="button" type="button" sx={BAR_BTN_SX} {...props}><Box component="u" sx={{ fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 600, fontSize: 14 }}>U</Box></Box>; }

const SVG_SX = { width: 17, height: 17, fill: 'currentColor' };

function BtnUl(props) {
    return (
        <Box component="button" type="button" sx={BAR_BTN_SX} {...props}>
            <Box component="svg" viewBox="0 0 20 20" sx={SVG_SX}>
                <circle cx="4" cy="5" r="1.6" />
                <circle cx="4" cy="10" r="1.6" />
                <circle cx="4" cy="15" r="1.6" />
                <rect x="8" y="4.2" width="9" height="1.6" rx=".8" />
                <rect x="8" y="9.2" width="9" height="1.6" rx=".8" />
                <rect x="8" y="14.2" width="9" height="1.6" rx=".8" />
            </Box>
        </Box>
    );
}

function BtnOl(props) {
    return (
        <Box component="button" type="button" sx={BAR_BTN_SX} {...props}>
            <Box component="svg" viewBox="0 0 20 20" sx={SVG_SX}>
                <text x="1.5" y="7" fontSize="5.5" fontFamily="Arial" fontWeight="700">1</text>
                <text x="1.5" y="12.5" fontSize="5.5" fontFamily="Arial" fontWeight="700">2</text>
                <text x="1.5" y="18" fontSize="5.5" fontFamily="Arial" fontWeight="700">3</text>
                <rect x="8" y="4.2" width="9" height="1.6" rx=".8" />
                <rect x="8" y="9.2" width="9" height="1.6" rx=".8" />
                <rect x="8" y="14.2" width="9" height="1.6" rx=".8" />
            </Box>
        </Box>
    );
}

function BtnRemoveFmt(props) {
    return (
        <Box component="button" type="button" sx={BAR_BTN_SX} {...props}>
            <Box component="svg" viewBox="0 0 20 20" sx={SVG_SX}>
                <path d="M5 4h10v2H11.2l-1.3 4.2-1.9-1.9L8.8 6H5z" />
                <path d="M3.3 4.7l1.4-1.4 12 12-1.4 1.4z" />
                <path d="M7.4 16l1.1-3.6 1.8 1.8-.5 1.8z" />
            </Box>
        </Box>
    );
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const buildPill = (key) => {
    const t = EM_PERSONAL_TAGS.find((x) => x.key === key);
    const label = t?.label || key;
    return `<span class="em-rte-var" contenteditable="false" data-var="${escapeHtml(key)}">${escapeHtml(label)}</span>`;
};

const rawToEditor = (raw) =>
    String(raw || '').replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => buildPill(k));

const editorToRaw = (html) => {
    if (typeof document === 'undefined') return html || '';
    const tpl = document.createElement('template');
    tpl.innerHTML = String(html || '');
    tpl.content.querySelectorAll('[data-var]').forEach((n) => {
        n.replaceWith(document.createTextNode(`{{${n.getAttribute('data-var')}}}`));
    });
    return tpl.innerHTML;
};

export function EmRte({ value, onChange, placeholder, ariaLabel }) {
    const areaRef = useRef(null);
    const savedRange = useRef(null);
    const lastRawRef = useRef('');
    const [linkOpen, setLinkOpen] = useState(false);
    const [linkUrl, setLinkUrl] = useState('');
    const [varOpen, setVarOpen] = useState(false);
    const [isEmpty, setIsEmpty] = useState(!value);

    useEffect(() => {
        if (!areaRef.current) return;
        const incoming = value || '';
        if (incoming === lastRawRef.current) return;
        areaRef.current.innerHTML = rawToEditor(incoming);
        lastRawRef.current = incoming;
        setIsEmpty(!areaRef.current.textContent.trim());
    }, [value]);

    const saveRange = () => {
        const sel = window.getSelection();
        if (sel && sel.rangeCount && areaRef.current?.contains(sel.anchorNode)) {
            savedRange.current = sel.getRangeAt(0).cloneRange();
        }
    };

    const restoreRange = () => {
        if (!savedRange.current || !areaRef.current) return;
        areaRef.current.focus();
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(savedRange.current);
    };

    const sync = useCallback(() => {
        if (!areaRef.current) return;
        const raw = editorToRaw(areaRef.current.innerHTML);
        lastRawRef.current = raw;
        setIsEmpty(!areaRef.current.textContent.trim());
        onChange?.(raw);
    }, [onChange]);

    const exec = (cmd, val) => {
        restoreRange();
        document.execCommand(cmd, false, val);
        sync();
        saveRange();
    };

    const insertVar = (key) => {
        if (!areaRef.current) return;
        areaRef.current.focus();
        const sel = window.getSelection();
        let range = savedRange.current;
        if (!range || !areaRef.current.contains(range.commonAncestorContainer)) {
            range = document.createRange();
            range.selectNodeContents(areaRef.current);
            range.collapse(false);
        }
        sel.removeAllRanges();
        sel.addRange(range);
        const r = sel.getRangeAt(0);
        r.deleteContents();

        const t = EM_PERSONAL_TAGS.find((x) => x.key === key);
        const pill = document.createElement('span');
        pill.className = 'em-rte-var';
        pill.setAttribute('contenteditable', 'false');
        pill.setAttribute('data-var', key);
        pill.textContent = t?.label || key;
        const space = document.createTextNode(' ');

        r.insertNode(space);
        r.insertNode(pill);

        const after = document.createRange();
        after.setStartAfter(space);
        after.collapse(true);
        sel.removeAllRanges();
        sel.addRange(after);
        savedRange.current = after.cloneRange();

        sync();
        setVarOpen(false);
    };

    const handleKeyDown = (e) => {
        if (e.key !== 'Backspace' && e.key !== 'Delete') return;
        const sel = window.getSelection();
        if (!sel.rangeCount || !sel.isCollapsed) return;
        const r = sel.getRangeAt(0);
        if (!areaRef.current?.contains(r.startContainer)) return;

        const { startContainer: node, startOffset: off } = r;
        let target = null;
        if (e.key === 'Backspace') {
            if (node.nodeType === 3 && off > 0) return;
            target = node.nodeType === 3 ? node.previousSibling : node.childNodes[off - 1];
        } else {
            if (node.nodeType === 3 && off < node.textContent.length) return;
            target = node.nodeType === 3 ? node.nextSibling : node.childNodes[off];
        }
        if (target && target.nodeType === 1 && target.hasAttribute?.('data-var')) {
            e.preventDefault();
            target.remove();
            sync();
            saveRange();
        }
    };

    const applyLink = () => {
        if (!linkUrl.trim()) return;
        restoreRange();
        document.execCommand('createLink', false, linkUrl.trim());
        sync();
        setLinkOpen(false);
        setLinkUrl('');
    };

    const removeLink = () => {
        restoreRange();
        document.execCommand('unlink');
        sync();
        setLinkOpen(false);
        setLinkUrl('');
    };

    const openLinkPopover = () => {
        saveRange();
        setLinkOpen((v) => !v);
    };

    return (
        <Box
            sx={{
                border: '1px solid',
                borderColor: 'rgba(145,158,171,.24)',
                borderRadius: '10px',
                bgcolor: 'background.paper',
                position: 'relative',
                '&:focus-within': { borderColor: 'primary.main', boxShadow: '0 0 0 3px #DBF6E9' },
            }}
        >
            <Box
                role="toolbar"
                aria-label="Định dạng nội dung"
                sx={{
                    display: 'flex', alignItems: 'center', gap: '2px',
                    padding: '5px 6px',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'grey.100',
                    borderRadius: '10px 10px 0 0',
                    flexWrap: 'wrap',
                }}
            >
                <BtnBold onMouseDown={(e) => e.preventDefault()} onClick={() => exec('bold')} title="In đậm (Ctrl+B)" aria-label="In đậm" />
                <BtnItalic onMouseDown={(e) => e.preventDefault()} onClick={() => exec('italic')} title="In nghiêng (Ctrl+I)" aria-label="In nghiêng" />
                <BtnUnderline onMouseDown={(e) => e.preventDefault()} onClick={() => exec('underline')} title="Gạch chân (Ctrl+U)" aria-label="Gạch chân" />
                <Box component="span" sx={SEP_SX} />
                <Box component="button" type="button" sx={BAR_BTN_SX} onMouseDown={(e) => e.preventDefault()} onClick={openLinkPopover} title="Chèn link (Ctrl+K)" aria-label="Chèn link">
                    <Iconify icon="material-symbols-light:link" width={16} />
                </Box>
                <BtnUl onMouseDown={(e) => e.preventDefault()} onClick={() => exec('insertUnorderedList')} title="Danh sách chấm" aria-label="Danh sách chấm" />
                <BtnOl onMouseDown={(e) => e.preventDefault()} onClick={() => exec('insertOrderedList')} title="Danh sách số" aria-label="Danh sách đánh số" />
                <Box component="span" sx={SEP_SX} />
                <Box sx={{ position: 'relative' }}>
                    <Box
                        component="button"
                        type="button"
                        sx={{ ...BAR_BTN_SX, color: 'primary.dark' }}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => { saveRange(); setVarOpen((v) => !v); }}
                        title="Chèn biến cá nhân hoá"
                        aria-haspopup="menu"
                    >
                        <Iconify icon="material-symbols-light:add" width={16} />
                        Chèn biến
                    </Box>
                    {varOpen && (
                        <Box
                            role="menu"
                            sx={{
                                position: 'absolute', top: 'calc(100% + 6px)', left: 0, zIndex: 30,
                                minWidth: 240, p: '4px',
                                bgcolor: 'background.paper',
                                border: '1px solid', borderColor: 'divider',
                                borderRadius: '10px',
                                boxShadow: '0 12px 32px rgba(22,24,35,.14)',
                            }}
                            onMouseLeave={() => setVarOpen(false)}
                        >
                            {EM_PERSONAL_TAGS.map((t) => (
                                <Box
                                    key={t.key}
                                    component="button"
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => insertVar(t.key)}
                                    sx={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                        gap: '10px', width: '100%',
                                        p: '7px 8px', border: 0, bgcolor: 'transparent',
                                        borderRadius: '7px', cursor: 'pointer', textAlign: 'left',
                                        '&:hover': { bgcolor: 'grey.100' },
                                    }}
                                >
                                    <Box component="span" sx={{ fontSize: 13, color: 'text.primary' }}>{t.label}</Box>
                                    <Box component="em" sx={{ fontStyle: 'normal', fontSize: 11, color: 'text.disabled' }}>
                                        {'{{'}{t.key}{'}}'}
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    )}
                </Box>
                <Box sx={{ flex: 1 }} />
                <BtnRemoveFmt onMouseDown={(e) => e.preventDefault()} onClick={() => exec('removeFormat')} title="Xoá định dạng" aria-label="Xoá định dạng" />
            </Box>

            {linkOpen && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', p: '6px 8px', borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'primary.lighter' }}>
                    <Iconify icon="material-symbols-light:link" width={16} sx={{ color: 'primary.dark' }} />
                    <Box
                        component="input"
                        type="url"
                        placeholder="https://zibu.vn/..."
                        aria-label="Địa chỉ link"
                        value={linkUrl}
                        onChange={(e) => setLinkUrl(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } }}
                        sx={{
                            flex: 1, minWidth: 0,
                            border: '1px solid', borderColor: 'divider',
                            borderRadius: '7px', p: '5px 9px',
                            fontSize: 12.5, bgcolor: 'background.paper', color: 'text.primary',
                            outline: 'none',
                            '&:focus': { borderColor: 'primary.main' },
                        }}
                    />
                    <Box
                        component="button"
                        type="button"
                        onClick={applyLink}
                        sx={{ height: 28, px: '10px', border: 0, borderRadius: '7px', bgcolor: 'primary.main', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                    >
                        Áp dụng
                    </Box>
                    <Box
                        component="button"
                        type="button"
                        onClick={removeLink}
                        sx={{ height: 28, px: '10px', border: '1px solid', borderColor: 'divider', borderRadius: '7px', bgcolor: 'background.paper', color: 'text.secondary', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}
                    >
                        Bỏ link
                    </Box>
                    <Box
                        component="button"
                        type="button"
                        onClick={() => { setLinkOpen(false); setLinkUrl(''); }}
                        aria-label="Đóng"
                        sx={{ width: 26, height: 26, border: 0, bgcolor: 'transparent', borderRadius: '6px', color: 'text.disabled', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
                    >
                        <Iconify icon="material-symbols-light:close" width={16} />
                    </Box>
                </Box>
            )}

            <Box
                ref={areaRef}
                role="textbox"
                aria-multiline="true"
                aria-label={ariaLabel}
                contentEditable
                suppressContentEditableWarning
                onInput={sync}
                onBlur={() => { sync(); saveRange(); }}
                onKeyDown={handleKeyDown}
                onKeyUp={saveRange}
                onMouseUp={saveRange}
                sx={{
                    minHeight: 170, maxHeight: 420, overflowY: 'auto',
                    padding: '12px 14px',
                    fontSize: 14, fontWeight: 400, lineHeight: 1.65,
                    color: 'text.primary',
                    outline: 'none',
                    wordBreak: 'break-word',
                    '& p': { m: '0 0 10px' },
                    '& ul, & ol': { m: '0 0 10px', pl: '22px' },
                    '& li': { m: '0 0 4px' },
                    '& a': { color: 'primary.dark', textDecoration: 'underline' },
                    '& .em-rte-var': {
                        display: 'inline-block',
                        padding: '0 5px',
                        margin: '0 1px',
                        borderRadius: '4px',
                        bgcolor: '#DBF6E9',
                        color: '#007867',
                        fontSize: '0.8em',
                        fontWeight: 600,
                        lineHeight: 1.45,
                        whiteSpace: 'nowrap',
                        userSelect: 'all',
                        cursor: 'default',
                    },
                }}
            />
            {isEmpty && placeholder && (
                <Box
                    component="span"
                    aria-hidden="true"
                    sx={{
                        position: 'absolute',
                        top: linkOpen ? 92 : 54,
                        left: 14,
                        pointerEvents: 'none',
                        color: 'text.disabled',
                        fontSize: 14,
                        lineHeight: 1.65,
                    }}
                >
                    {placeholder}
                </Box>
            )}
        </Box>
    );
}
