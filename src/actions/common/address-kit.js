'use client';

// Cas AddressKit — 2-cấp hành chính VN (Tỉnh → Phường/Xã) theo Nghị quyết 1656/NQ-UBTVQH15.
// Docs: https://addresskit.cas.so/
import useSWR from 'swr';

// Proxied via next.config.mjs `rewrites` → https://production.cas.so/address-kit/latest/*
// (upstream endpoint doesn't send CORS headers, must go through the Next server).
const API_BASE = '/api/address-kit/latest';

const addressFetcher = (url) => fetch(url).then((r) => {
  if (!r.ok) throw new Error(`addresskit ${r.status}`);
  return r.json();
});

// Province + commune data không thay đổi thường xuyên → cache 1 giờ.
const swrOpts = { revalidateOnFocus: false, revalidateIfStale: false, dedupingInterval: 60 * 60 * 1000 };

export function useAddressProvinces() {
  const { data, isLoading, error } = useSWR(`${API_BASE}/provinces`, addressFetcher, swrOpts);
  return {
    provinces: data?.provinces ?? [],
    provincesLoading: isLoading,
    provincesError: error,
  };
}

export function useAddressCommunes(provinceCode) {
  const key = provinceCode ? `${API_BASE}/provinces/${provinceCode}/communes` : null;
  const { data, isLoading, error } = useSWR(key, addressFetcher, swrOpts);
  return {
    communes: data?.communes ?? [],
    communesLoading: isLoading,
    communesError: error,
  };
}
