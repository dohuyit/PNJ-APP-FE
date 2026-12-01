// Page — /api/v1/commerce/page/*
// ⚠️ MOCK MODE
import { useMemo } from 'react';

// import useSWR, { mutate } from 'swr';
// import axiosInstance, { fetcher } from 'src/lib/axios';
import { mockPages, mockListResponse, mockSearch, mockFindById } from 'src/mock-data';

export const CONST_PAGE_TYPE = [
    { id: 'company', label: 'Về công ty' },
    { id: 'policy', label: 'Chính sách' },
    { id: 'support', label: 'Hỗ trợ' },
];

export const CONST_PAGE_STATUS = [
    { id: 'published', label: 'Đã đăng', color: 'success' },
    { id: 'draft', label: 'Nháp', color: 'default' },
    { id: 'inactive', label: 'Tạm ẩn', color: 'warning' },
];

export const useGetPageList = (params = {}, _fetched = true) => {
    const paramsKey = JSON.stringify(params);
    return useMemo(() => {
        let items = mockSearch(mockPages, params.search, ['title', 'slug']);
        if (params.group)  items = items.filter((x) => x.group === params.group);
        if (params.status) items = items.filter((x) => x.status === params.status);
        return mockListResponse(items, params);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paramsKey]);
};

export const refreshPageList = async () => {};

export const actionGetPageDetail = async (idOrSlug) => {
    const item = mockFindById(mockPages, idOrSlug)
        ?? mockPages.find((p) => p.slug === idOrSlug)
        ?? null;
    return { data: { data: item } };
};

export const actionCreatePage = async (params) => ({
    data: { data: { _id: `page-mock-${Date.now()}`, ...params } },
});

export const actionUpdatePage = async (_id, params) => ({
    data: { data: { _id, ...params } },
});

export const actionDeletePage = async (_id) => ({
    data: { data: { _id, deleted: true } },
});
