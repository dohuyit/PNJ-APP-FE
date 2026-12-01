// Post + PostCategory — /api/v1/commerce/post/*, /post-category/*
// ⚠️ MOCK MODE
import { useMemo } from 'react';

// import useSWR, { mutate } from 'swr';
// import axiosInstance, { fetcher } from 'src/lib/axios';
import {
    mockPosts,
    mockPostCategories,
    mockListResponse,
    mockSearch,
    mockFindById,
} from 'src/mock-data';

export const CONST_POST_STATUS = [
    { id: 'draft', label: 'Nháp', color: 'default' },
    { id: 'scheduled', label: 'Lên lịch', color: 'info' },
    { id: 'published', label: 'Đã xuất bản', color: 'success' },
];

// ---------- Post ----------

export const useGetPostList = (params = {}, _fetched = true) => {
    const paramsKey = JSON.stringify(params);
    return useMemo(() => {
        let items = mockSearch(mockPosts, params.search, ['title', 'slug', 'excerpt']);
        if (params.status)      items = items.filter((x) => x.status === params.status);
        if (params.category_id) items = items.filter((x) => x.category_id === params.category_id);
        if (params.author_id)   items = items.filter((x) => x.author_id === params.author_id);
        return mockListResponse(items, params);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paramsKey]);
};

export const refreshPostList = async () => {};

export const actionGetPostDetail = async (idOrSlug) => {
    const item = mockFindById(mockPosts, idOrSlug)
        ?? mockPosts.find((p) => p.slug === idOrSlug)
        ?? null;
    return { data: { data: item } };
};

export const actionCreatePost = async (params) => ({
    data: { data: { _id: `post-mock-${Date.now()}`, ...params } },
});

export const actionUpdatePost = async (_id, params) => ({
    data: { data: { _id, ...params } },
});

export const actionDeletePost = async (_id) => ({
    data: { data: { _id, deleted: true } },
});

// ---------- PostCategory ----------

export const useGetPostCategoryList = (params = {}, _fetched = true) => {
    const paramsKey = JSON.stringify(params);
    return useMemo(() => {
        let items = mockSearch(mockPostCategories, params.search, ['name', 'slug', 'code']);
        if (params.status) items = items.filter((x) => x.status === params.status);
        return mockListResponse(items, params);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paramsKey]);
};

export const refreshPostCategoryList = async () => {};

export const actionCreatePostCategory = async (params) => ({
    data: { data: { _id: `pc-mock-${Date.now()}`, ...params } },
});

export const actionUpdatePostCategory = async (_id, params) => ({
    data: { data: { _id, ...params } },
});

export const actionDeletePostCategory = async (_id) => ({
    data: { data: { _id, deleted: true } },
});
