'use client';

import { toast } from 'sonner';
import { useRef, useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import Typography from '@mui/material/Typography';

import {
    actionCreateEmailImport,
    actionUpdateEmailImport,
} from 'src/actions/admin/email-marketing';

import { Iconify } from 'src/components/iconify';

import {
    emColName,
    EM_FILE_MAX_ROWS,
    emDownloadRejected,
    emDownloadTemplate,
} from './em-file';

const BORDER = 'rgba(145,158,171,.24)';
const BORDER_SOFT = 'rgba(145,158,171,.12)';

function fmtSize(bytes) {
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(0)} KB`;
    return `${(kb / 1024).toFixed(1).replace('.', ',')} MB`;
}

function fmtNum(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

const SELECT_SX = {
    fontSize: 13,
    fontWeight: 400,
    fontFamily: 'inherit',
    bgcolor: 'background.paper',
    borderRadius: '8px',
    transition: 'box-shadow .12s',
    '& .MuiOutlinedInput-notchedOutline': { borderColor: BORDER },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(145,158,171,.4)' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px #DBF6E9' },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main', borderWidth: '1px' },
    '& .MuiSelect-select': {
        minHeight: 'unset',
        py: '8px', pl: '11px', pr: '32px',
        fontSize: 13,
        fontWeight: 400,
        fontFamily: 'inherit',
        color: 'text.primary',
        display: 'flex', alignItems: 'center',
    },
};

const SELECT_ERR_SX = {
    ...SELECT_SX,
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(183,29,24,.18)' },
    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'error.main' },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'error.main' },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'error.main', borderWidth: '1px' },
};

const SELECT_MENU_PROPS = {
    anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
    transformOrigin: { vertical: 'top', horizontal: 'left' },
    slotProps: {
        paper: {
            sx: { mt: 0.5, bgcolor: '#fff', backgroundImage: 'none !important', borderRadius: '8px' },
        },
    },
};

const ERR_MSG = {
    'email_marketing.import.invalid_extension': 'Chỉ nhận file .xlsx, .xls hoặc .csv',
    'email_marketing.import.file_too_large': 'File vượt giới hạn 5 MB',
    'email_marketing.import.too_many_rows': 'File có nhiều hơn 10.000 dòng dữ liệu, vui lòng chia nhỏ',
    'email_marketing.import.invalid_sheet': 'Trang tính được chọn không có trong file',
    'email_marketing.import.map_email_required': 'Vui lòng chọn cột chứa địa chỉ email',
    'email_marketing.import.file_missing': 'File gốc không còn trên máy chủ, vui lòng tải lên lại',
    'email_marketing.import.not_found': 'Không tìm thấy danh sách người nhận này, có thể đã bị xoá',
    'email_marketing.import.create_failed': 'Không tải lên được file, vui lòng thử lại',
    'email_marketing.import.update_failed': 'Không cập nhật được, vui lòng thử lại',
    'email_marketing.import.template_missing': 'File mẫu chưa có trên máy chủ, vui lòng liên hệ quản trị',
};

const emErrText = (res) => ERR_MSG[res?.message] || res?.message || 'Có lỗi xảy ra';

export function EmFileSource({ file, consent, onSetFile, onSetConsent }) {
    const inputRef = useRef(null);
    const [reading, setReading] = useState(false);
    const [dragOver, setDragOver] = useState(false);

    const uploadFile = async (f) => {
        if (!/\.(xlsx|xls|csv)$/i.test(f.name)) { toast.error('Chỉ nhận file .xlsx, .xls hoặc .csv'); return; }
        if (f.size > 5 * 1024 * 1024) { toast.error('File vượt giới hạn 5 MB'); return; }
        setReading(true);
        const promise = actionCreateEmailImport(f).then((res) => {
            const data = res?.data?.data;
            if (!data) throw new Error('empty');
            onSetFile?.(data);
            onSetConsent?.(false);
            return data;
        });
        toast.promise(promise, {
            loading: 'Đang tải file lên...',
            success: 'Đã tải file lên',
            error: (res) => emErrText(res),
        });
        try { await promise; } catch { /* handled by toast */ }
        finally { setReading(false); }
    };

    const patchImport = async (patch) => {
        if (!file?._id) return;
        const body = {
            sheet: patch.sheet ?? file.sheet,
            has_header: patch.has_header ?? file.has_header,
            map: {
                email: file.map?.email ?? null,
                ten: file.map?.ten ?? null,
                ten_cua_hang: file.map?.ten_cua_hang ?? null,
                ...(patch.map || {}),
            },
        };
        try {
            const res = await actionUpdateEmailImport(file._id, body);
            const data = res?.data?.data;
            if (data) onSetFile?.(data);
        } catch (res) {
            toast.error(emErrText(res));
        }
    };

    const pickFile = () => inputRef.current?.click();

    const handleRejected = async () => {
        try { await emDownloadRejected(file._id, file.file_name); }
        catch (res) { toast.error(emErrText(res)); }
    };

    const handleTemplate = async (kind) => {
        try { await emDownloadTemplate(kind); }
        catch (res) { toast.error(emErrText(res)); }
    };

    if (!file) {
        return (
            <Stack spacing="10px">
                <Box
                    role="button"
                    tabIndex={0}
                    onClick={pickFile}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickFile(); } }}
                    onDragEnter={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setDragOver(false);
                        const f = e.dataTransfer?.files?.[0];
                        if (f) uploadFile(f);
                    }}
                    sx={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
                        padding: '26px 16px',
                        border: '1.5px dashed',
                        borderColor: dragOver ? 'primary.main' : 'rgba(145,158,171,.4)',
                        borderRadius: '12px',
                        bgcolor: dragOver ? 'primary.lighter' : 'grey.100',
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'border-color .12s, background .12s',
                        '&:hover': { borderColor: 'primary.main', bgcolor: 'primary.lighter' },
                    }}
                >
                    <Iconify icon="material-symbols-light:upload" width={26} sx={{ color: 'primary.dark' }} />
                    <Typography component="b" sx={{ fontSize: 13.5, fontWeight: 600, color: 'text.primary' }}>
                        {reading ? 'Đang tải file…' : 'Kéo thả file Excel hoặc CSV vào đây'}
                    </Typography>
                    <Typography component="span" sx={{ fontSize: 12, color: 'text.disabled' }}>
                        hoặc <Box component="u" sx={{ color: 'primary.dark' }}>chọn file từ máy</Box> · .xlsx, .xls, .csv · tối đa 5 MB và {fmtNum(EM_FILE_MAX_ROWS)} dòng
                    </Typography>
                </Box>
                <Typography component="div" sx={{ fontSize: 12, color: 'text.disabled', lineHeight: 1.55 }}>
                    File cần có một cột email. Các cột tên người nhận và tên cửa hàng là tuỳ chọn, dùng cho biến cá nhân hoá.{' '}
                    <Box component="button" type="button" onClick={() => handleTemplate('xlsx')} sx={{ border: 0, bgcolor: 'transparent', color: 'primary.dark', fontWeight: 600, cursor: 'pointer', p: '0 2px', textDecoration: 'underline' }}>Tải file mẫu .xlsx</Box>{' '}
                    <Box component="button" type="button" onClick={() => handleTemplate('csv')} sx={{ border: 0, bgcolor: 'transparent', color: 'primary.dark', fontWeight: 600, cursor: 'pointer', p: '0 2px', textDecoration: 'underline' }}>.csv</Box>
                </Typography>
                <Box
                    component="input"
                    ref={inputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    sx={{ display: 'none' }}
                    onChange={(e) => { if (e.target.files?.[0]) uploadFile(e.target.files[0]); e.target.value = ''; }}
                />
            </Stack>
        );
    }

    const preview = file.preview || [];
    const sheets = file.sheets || [];
    const map = file.map || { email: null, ten: null, ten_cua_hang: null };
    const counts = file.counts || { total: 0, valid: 0, invalid: 0, empty: 0, dup: 0, unsub: 0 };
    const header = !!file.has_header;
    const ncol = Math.max(...preview.map((r) => (r || []).length), 1);
    const showCols = Math.min(ncol, 6);
    const headerRow = header ? (preview[0] || []) : [];
    const pv = header ? preview.slice(1) : preview;
    const ext = (file.extension || '').toUpperCase() || (file.file_name && /\.csv$/i.test(file.file_name) ? 'CSV' : 'XLS');
    const nInv = counts.invalid || 0;
    const nEmpty = counts.empty || 0;
    const nDup = counts.dup || 0;
    const nUnsub = counts.unsub || 0;

    const colOpt = (sel, allowNone) => {
        const opts = [];
        if (allowNone) opts.push(<MenuItem key="none" value="" sx={{ fontSize: 13 }}>Không dùng</MenuItem>);
        else opts.push(<MenuItem key="choose" value="" sx={{ fontSize: 13 }}>Chọn cột…</MenuItem>);
        for (let i = 0; i < ncol; i += 1) {
            opts.push(
                <MenuItem key={i} value={i} sx={{ fontSize: 13 }}>
                    Cột {emColName(i)}{headerRow[i] ? ` · ${String(headerRow[i]).slice(0, 28)}` : ''}
                </MenuItem>
            );
        }
        return opts;
    };
    const tagFor = (i) => {
        if (map.email === i) return { label: 'Email', brand: true };
        if (map.ten === i) return { label: 'Tên' };
        if (map.ten_cua_hang === i) return { label: 'Cửa hàng' };
        return null;
    };

    return (
        <Stack spacing="12px" sx={{ p: '12px 14px', border: '1px solid', borderColor: BORDER_SOFT, borderRadius: '12px', bgcolor: 'background.paper' }}>
            <Stack direction="row" alignItems="center" spacing={1.25}>
                <Box sx={{ width: 34, height: 34, borderRadius: '8px', display: 'grid', placeItems: 'center', bgcolor: '#1d6f42', color: '#fff', font: '700 10px inherit', flexShrink: 0 }}>
                    {ext}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                    <Typography component="b" sx={{ fontSize: 13, fontWeight: 600, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {file.file_name}
                    </Typography>
                    <Typography component="span" sx={{ fontSize: 11.5, color: 'text.disabled' }}>
                        {fmtSize(file.file_size || 0)} · {fmtNum(counts.total)} dòng dữ liệu{sheets.length > 1 ? ` · ${sheets.length} trang tính` : ''}
                    </Typography>
                </Box>
                <Button size="small" variant="outlined" color="inherit" onClick={pickFile} disabled={reading}>
                    {reading ? 'Đang tải…' : 'Đổi file'}
                </Button>
                <Box
                    component="button"
                    type="button"
                    onClick={() => { onSetFile?.(null); onSetConsent?.(false); }}
                    title="Gỡ file"
                    aria-label="Gỡ file"
                    sx={{
                        width: 32, height: 32, borderRadius: '8px',
                        border: 0, bgcolor: 'transparent', color: 'text.disabled',
                        display: 'grid', placeItems: 'center', cursor: 'pointer',
                        '&:hover': { bgcolor: 'error.lighter', color: 'error.dark' },
                    }}
                >
                    <Iconify icon="material-symbols-light:close" width={18} />
                </Box>
            </Stack>

            <Box
                component="input"
                ref={inputRef}
                type="file"
                accept=".xlsx,.xls,.csv,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                sx={{ display: 'none' }}
                onChange={(e) => { if (e.target.files?.[0]) uploadFile(e.target.files[0]); e.target.value = ''; }}
            />

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
                {sheets.length > 1 && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <Typography component="span" sx={{ fontSize: 12, fontWeight: 500, color: 'grey.700' }}>Trang tính</Typography>
                        <Select
                            size="small"
                            value={file.sheet || ''}
                            onChange={(e) => patchImport({ sheet: e.target.value })}
                            MenuProps={SELECT_MENU_PROPS}
                            sx={SELECT_SX}
                        >
                            {sheets.map((s) => <MenuItem key={s} value={s} sx={{ fontSize: 13 }}>{s}</MenuItem>)}
                        </Select>
                    </Box>
                )}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <Typography component="span" sx={{ fontSize: 12, fontWeight: 500, color: 'grey.700' }}>
                        Cột email <Box component="em" sx={{ fontStyle: 'normal', color: '#B71D18', ml: '2px' }}>*</Box>
                    </Typography>
                    <Select
                        size="small"
                        value={map.email ?? ''}
                        onChange={(e) => patchImport({ map: { email: e.target.value === '' ? null : +e.target.value } })}
                        MenuProps={SELECT_MENU_PROPS}
                        sx={map.email == null ? SELECT_ERR_SX : SELECT_SX}
                    >
                        {colOpt(map.email, false)}
                    </Select>
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <Typography component="span" sx={{ fontSize: 12, fontWeight: 500, color: 'grey.700' }}>Cột tên người nhận</Typography>
                    <Select
                        size="small"
                        displayEmpty
                        value={map.ten ?? ''}
                        onChange={(e) => patchImport({ map: { ten: e.target.value === '' ? null : +e.target.value } })}
                        MenuProps={SELECT_MENU_PROPS}
                        sx={SELECT_SX}
                    >
                        {colOpt(map.ten, true)}
                    </Select>
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <Typography component="span" sx={{ fontSize: 12, fontWeight: 500, color: 'grey.700' }}>Cột tên cửa hàng</Typography>
                    <Select
                        size="small"
                        displayEmpty
                        value={map.ten_cua_hang ?? ''}
                        onChange={(e) => patchImport({ map: { ten_cua_hang: e.target.value === '' ? null : +e.target.value } })}
                        MenuProps={SELECT_MENU_PROPS}
                        sx={SELECT_SX}
                    >
                        {colOpt(map.ten_cua_hang, true)}
                    </Select>
                </Box>
            </Box>

            <Box component="label" sx={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 12.5, color: 'text.primary', cursor: 'pointer', alignSelf: 'flex-start' }}>
                <Checkbox size="small" checked={header} onChange={(e) => patchImport({ has_header: e.target.checked })} sx={{ p: 0 }} />
                Dòng đầu là tiêu đề cột
            </Box>

            <Box sx={{ overflowX: 'auto', border: '1px solid', borderColor: BORDER_SOFT, borderRadius: '8px' }}>
                <Box component="table" sx={{ borderCollapse: 'collapse', width: '100%', fontSize: 11.5 }}>
                    <Box component="thead">
                        <Box component="tr">
                            <Box component="th" sx={THSX}>#</Box>
                            {Array.from({ length: showCols }).map((_, i) => {
                                const tg = tagFor(i);
                                return (
                                    <Box key={i} component="th" sx={{ ...THSX, bgcolor: tg ? 'primary.lighter' : 'grey.100', color: tg ? 'text.primary' : 'text.disabled' }}>
                                        {emColName(i)}{header && headerRow[i] ? ` · ${String(headerRow[i]).slice(0, 18)}` : ''}
                                        {tg && (
                                            <Box component="em" sx={{ fontStyle: 'normal', ml: '5px', px: '5px', borderRadius: '4px', bgcolor: tg.brand ? 'primary.main' : 'background.paper', color: tg.brand ? '#fff' : 'text.primary', fontWeight: 600 }}>
                                                {tg.label}
                                            </Box>
                                        )}
                                    </Box>
                                );
                            })}
                            {ncol > showCols && <Box component="th" sx={THSX}>…</Box>}
                        </Box>
                    </Box>
                    <Box component="tbody">
                        {pv.map((r, k) => (
                            <Box key={k} component="tr">
                                <Box component="td" sx={{ ...TDSX, color: 'text.disabled', width: 28 }}>
                                    {(header ? 2 : 1) + k}
                                </Box>
                                {Array.from({ length: showCols }).map((_, i) => {
                                    const tg = tagFor(i);
                                    return (
                                        <Box key={i} component="td" sx={{ ...TDSX, bgcolor: tg ? 'primary.lighter' : 'transparent' }}>
                                            {String((r || [])[i] || '').slice(0, 32)}
                                        </Box>
                                    );
                                })}
                                {ncol > showCols && <Box component="td" sx={TDSX} />}
                            </Box>
                        ))}
                    </Box>
                </Box>
            </Box>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                <StatPill tone="ok"><b>{fmtNum(counts.valid || 0)}</b> email hợp lệ</StatPill>
                {!!nInv && <StatPill tone="err"><b>{fmtNum(nInv)}</b> sai định dạng</StatPill>}
                {!!nDup && <StatPill tone="warn"><b>{fmtNum(nDup)}</b> trùng trong file</StatPill>}
                {!!nEmpty && <StatPill tone="warn"><b>{fmtNum(nEmpty)}</b> dòng thiếu email</StatPill>}
                {!!nUnsub && <StatPill><b>{fmtNum(nUnsub)}</b> đã hủy nhận</StatPill>}
            </Box>

            {(nInv || nDup || nEmpty) ? (
                <Button
                    size="small"
                    variant="outlined"
                    color="inherit"
                    onClick={handleRejected}
                    startIcon={<Iconify icon="material-symbols-light:download" width={16} />}
                    sx={{ alignSelf: 'flex-start' }}
                >
                    Tải danh sách dòng bị loại (.csv)
                </Button>
            ) : null}

            <Box
                component="label"
                sx={{
                    display: 'flex', gap: '10px', alignItems: 'flex-start',
                    p: '10px 12px', borderRadius: '10px',
                    bgcolor: consent ? 'grey.100' : '#FFF5CC',
                    color: consent ? 'text.primary' : '#B76E00',
                    fontSize: 12.5, lineHeight: 1.5, cursor: 'pointer',
                }}
            >
                <Checkbox size="small" checked={!!consent} onChange={(e) => onSetConsent?.(e.target.checked)} sx={{ p: 0, mt: '2px' }} />
                <Box component="span">
                    Tôi xác nhận người nhận trong file <b>đã đồng ý nhận email</b> từ PNJ. Không dùng danh sách mua lại hoặc thu thập khi chưa được đồng ý.
                </Box>
            </Box>
        </Stack>
    );
}

const THSX = { p: '5px 8px', borderBottom: '1px solid', borderColor: BORDER_SOFT, textAlign: 'left', whiteSpace: 'nowrap', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 600, color: 'text.disabled' };
const TDSX = { p: '5px 8px', borderBottom: '1px solid', borderColor: BORDER_SOFT, textAlign: 'left', whiteSpace: 'nowrap', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' };

function StatPill({ tone, children }) {
    const map = {
        ok: { bg: '#D3FCD2', fg: '#118D57' },
        err: { bg: '#FFE9D5', fg: '#B71D18' },
        warn: { bg: '#FFF5CC', fg: '#B76E00' },
    };
    const m = map[tone] || { bg: 'grey.100', fg: 'text.primary' };
    return (
        <Box component="span" sx={{ fontSize: 12, fontWeight: 500, padding: '3px 9px', borderRadius: '7px', bgcolor: m.bg, color: m.fg }}>
            {children}
        </Box>
    );
}
