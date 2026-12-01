// src/mock-data/banks.js
// 10 ngân hàng phổ biến VN — dùng cho payment-method + installment-plan.

export const BANK_IDS = {
  VCB: 'bank-vcb', TCB: 'bank-tcb', MB: 'bank-mb', BIDV: 'bank-bidv',
  ACB: 'bank-acb', VPB: 'bank-vpb', TPB: 'bank-tpb', HDB: 'bank-hdb',
  SACOM: 'bank-sacom', VIB: 'bank-vib',
};

export const mockBanks = [
  { _id: BANK_IDS.VCB,   id: BANK_IDS.VCB,   code: 'VCB',  short_name: 'Vietcombank', name: 'Ngân hàng TMCP Ngoại thương Việt Nam', logo: '', color: '#007F3E', supports_installment: true,  sort: 10, status: 'active' },
  { _id: BANK_IDS.TCB,   id: BANK_IDS.TCB,   code: 'TCB',  short_name: 'Techcombank', name: 'Ngân hàng TMCP Kỹ Thương Việt Nam',    logo: '', color: '#E31E24', supports_installment: true,  sort: 20, status: 'active' },
  { _id: BANK_IDS.MB,    id: BANK_IDS.MB,    code: 'MB',   short_name: 'MBBank',      name: 'Ngân hàng TMCP Quân Đội',              logo: '', color: '#C20E1A', supports_installment: true,  sort: 30, status: 'active' },
  { _id: BANK_IDS.BIDV,  id: BANK_IDS.BIDV,  code: 'BIDV', short_name: 'BIDV',        name: 'Ngân hàng TMCP Đầu tư và Phát triển VN', logo: '', color: '#216729', supports_installment: false, sort: 40, status: 'active' },
  { _id: BANK_IDS.ACB,   id: BANK_IDS.ACB,   code: 'ACB',  short_name: 'ACB',         name: 'Ngân hàng TMCP Á Châu',                logo: '', color: '#005091', supports_installment: true,  sort: 50, status: 'active' },
  { _id: BANK_IDS.VPB,   id: BANK_IDS.VPB,   code: 'VPB',  short_name: 'VPBank',      name: 'Ngân hàng TMCP Việt Nam Thịnh Vượng',  logo: '', color: '#019934', supports_installment: false, sort: 60, status: 'active' },
  { _id: BANK_IDS.TPB,   id: BANK_IDS.TPB,   code: 'TPB',  short_name: 'TPBank',      name: 'Ngân hàng TMCP Tiên Phong',            logo: '', color: '#642776', supports_installment: true,  sort: 70, status: 'active' },
  { _id: BANK_IDS.HDB,   id: BANK_IDS.HDB,   code: 'HDB',  short_name: 'HDBank',      name: 'Ngân hàng TMCP Phát triển TP.HCM',     logo: '', color: '#E31836', supports_installment: false, sort: 80, status: 'active' },
  { _id: BANK_IDS.SACOM, id: BANK_IDS.SACOM, code: 'STB',  short_name: 'Sacombank',   name: 'Ngân hàng TMCP Sài Gòn Thương Tín',    logo: '', color: '#CC2127', supports_installment: true,  sort: 90, status: 'active' },
  { _id: BANK_IDS.VIB,   id: BANK_IDS.VIB,   code: 'VIB',  short_name: 'VIB',         name: 'Ngân hàng TMCP Quốc tế Việt Nam',      logo: '', color: '#003B70', supports_installment: false, sort: 100, status: 'inactive' },
];
