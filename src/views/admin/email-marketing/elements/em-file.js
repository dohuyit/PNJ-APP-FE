import axiosInstance from 'src/lib/axios';
import {
    EMAIL_IMPORT_REJECTED_URL,
    EMAIL_IMPORT_TEMPLATE_CSV_URL,
    EMAIL_IMPORT_TEMPLATE_XLSX_URL,
} from 'src/actions/admin/email-marketing';

export const EM_FILE_MAX_BYTES = 5 * 1024 * 1024;
export const EM_FILE_MAX_ROWS = 10000;

export function emColName(idx) {
    let i = idx + 1;
    let s = '';
    while (i > 0) {
        const m = (i - 1) % 26;
        s = String.fromCharCode(65 + m) + s;
        i = Math.floor((i - 1) / 26);
    }
    return s;
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 500);
}

export async function emDownloadTemplate(kind) {
    const url = kind === 'csv' ? EMAIL_IMPORT_TEMPLATE_CSV_URL : EMAIL_IMPORT_TEMPLATE_XLSX_URL;
    const res = await axiosInstance.get(url, { responseType: 'blob' });
    const filename = kind === 'csv' ? 'zibu-email-import-template.csv' : 'zibu-email-import-template.xlsx';
    downloadBlob(res.data, filename);
}

export async function emDownloadRejected(importId, fileName) {
    const res = await axiosInstance.get(EMAIL_IMPORT_REJECTED_URL(importId), { responseType: 'blob' });
    const base = String(fileName || importId).replace(/\.[^.]+$/, '');
    downloadBlob(res.data, `${base}-dong-bi-loai.csv`);
}
