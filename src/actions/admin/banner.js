// Banner — /api/v1/commerce/banner/*
// ⚠️ MOCK MODE
import { useMemo } from 'react';

// import useSWR, { mutate } from 'swr';
// import axiosInstance, { fetcher } from 'src/lib/axios';
import { mockBanners, mockListResponse, mockSearch } from 'src/mock-data';

export const CONST_BANNER_POSITION = [
    { id: 'home_hero', label: 'Hero trang chủ' },
    { id: 'home_strip', label: 'Strip trang chủ' },
    { id: 'home_brand_carousel', label: 'Carousel thương hiệu' },
    { id: 'category_top', label: 'Đầu trang danh mục' },
    { id: 'mega_menu', label: 'Mega menu' },
    { id: 'popup', label: 'Popup' },
    { id: 'promo_page', label: 'Trang khuyến mãi' },
    { id: 'store_page', label: 'Trang cửa hàng' },
];

export const CONST_BANNER_STATUS = [
    { id: 'active', label: 'Đang hiển thị', color: 'success' },
    { id: 'scheduled', label: 'Lên lịch', color: 'info' },
    { id: 'inactive', label: 'Tạm ẩn', color: 'warning' },
];

export const useGetBannerList = (params = {}, _fetched = true) => {
    const paramsKey = JSON.stringify(params);
    return useMemo(() => {
        let items = mockSearch(mockBanners, params.search, ['name', 'code']);
        if (params.position) items = items.filter((x) => x.position === params.position);
        if (params.status)   items = items.filter((x) => x.status === params.status);
        if (params.device)   items = items.filter((x) => x.device === params.device);
        return mockListResponse(items, params);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paramsKey]);
};

export const refreshBannerList = async () => {};

export const actionCreateBanner = async (params) => ({
    data: { data: { _id: `banner-mock-${Date.now()}`, ...params } },
});

export const actionUpdateBanner = async (_id, params) => ({
    data: { data: { _id, ...params } },
});

export const actionDeleteBanner = async (_id) => ({
    data: { data: { _id, deleted: true } },
});
