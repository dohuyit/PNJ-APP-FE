export const EM_PAPER_FLAT_SX = {
    backgroundImage: 'none !important',
    backgroundColor: '#ffffff !important',
    backdropFilter: 'none !important',
    WebkitBackdropFilter: 'none !important',
};

export const EM_SELECT_MENU_PROPS = {
    anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
    transformOrigin: { vertical: 'top', horizontal: 'left' },
    slotProps: {
        paper: { sx: { ...EM_PAPER_FLAT_SX, mt: '4px', borderRadius: '10px' } },
    },
};

export const MAIN_TABS = [
    { value: 'campaigns', label: 'Chiến dịch',       icon: 'material-symbols-light:send-outline' },
    { value: 'stats',     label: 'Thống kê',         icon: 'material-symbols-light:trending-up' },
    { value: 'templates', label: 'Mẫu email',        icon: 'material-symbols-light:description-outline' },
    { value: 'unsub',     label: 'Hủy nhận email',   icon: 'material-symbols-light:block-outline' },
    { value: 'settings',  label: 'Cài đặt email',    icon: 'material-symbols-light:tune' },
];

export const EM_STATUS_META = {
    draft:     { label: 'Nháp',        tone: 'grey',  icon: 'material-symbols-light:edit-outline' },
    scheduled: { label: 'Đã lên lịch', tone: 'amber', icon: 'material-symbols-light:event-outline' },
    sending:   { label: 'Đang gửi',    tone: 'blue',  icon: 'material-symbols-light:send-outline' },
    paused:    { label: 'Tạm dừng',    tone: 'amber', icon: 'material-symbols-light:hourglass-outline' },
    sent:      { label: 'Đã gửi',      tone: 'green', icon: 'material-symbols-light:check-circle-outline' },
    stopped:   { label: 'Đã dừng',     tone: 'grey',  icon: 'material-symbols-light:block-outline' },
    failed:    { label: 'Gửi lỗi',     tone: 'red',   icon: 'material-symbols-light:report-outline' },
};

export const EM_STATUS_OPTIONS = [
    { value: '',          label: 'Tất cả' },
    { value: 'draft',     label: 'Nháp' },
    { value: 'scheduled', label: 'Đã lên lịch' },
    { value: 'sending',   label: 'Đang gửi' },
    { value: 'paused',    label: 'Tạm dừng' },
    { value: 'sent',      label: 'Đã gửi' },
    { value: 'stopped',   label: 'Đã dừng' },
    { value: 'failed',    label: 'Gửi lỗi' },
];

export const EM_STATUS_SORT_ORDER = {
    failed: 0, paused: 1, sending: 2, scheduled: 3, draft: 4, sent: 5, stopped: 6,
};

export const EM_SOURCE_META = {
    signups: { label: 'Khách hàng mới' },
    shops:   { label: 'Khách thân thiết' },
    file:    { label: 'Danh sách từ file' },
};

export const EM_TPL_CATS = {
    welcome: 'Chào mừng',
    remind:  'Nhắc nhở',
    sales:   'Bán hàng',
    news:    'Bản tin',
    event:   'Sự kiện',
    guide:   'Hướng dẫn',
    blank:   'Tự soạn',
    html:    'Mẫu HTML',
};

export const EM_TPL_CAT_OPTIONS = [
    { value: '',        label: 'Tất cả' },
    { value: 'welcome', label: 'Chào mừng' },
    { value: 'remind',  label: 'Nhắc nhở' },
    { value: 'sales',   label: 'Bán hàng' },
    { value: 'news',    label: 'Bản tin' },
    { value: 'event',   label: 'Sự kiện' },
    { value: 'guide',   label: 'Hướng dẫn' },
    { value: 'blank',   label: 'Tự soạn' },
];

export const EM_UNSUB_REASON_OPTIONS = [
    { value: 'too_many',     label: 'Nhận quá nhiều email' },
    { value: 'not_relevant', label: 'Nội dung không liên quan đến tôi' },
    { value: 'not_signed_up', label: 'Tôi không đăng ký nhận email này' },
    { value: 'no_need',      label: 'Không còn nhu cầu' },
    { value: 'other',        label: 'Lý do khác' },
];

export const EM_STATS_RANGE_OPTIONS = [
    { value: 30,  label: '30 ngày' },
    { value: 90,  label: '90 ngày' },
    { value: 0,   label: 'Tất cả' },
];

export const EM_STATS_SOURCE_OPTIONS = [
    { value: '',        label: 'Mọi nguồn' },
    { value: 'signups', label: 'Khách đăng ký mới' },
    { value: 'shops',   label: 'Nhà bán hàng' },
];

export const EM_PERSONAL_TAGS = [
    { key: 'ten',          label: 'Tên khách hàng',    fallback: 'quý khách' },
    { key: 'ten_cua_hang', label: 'Hạng khách hàng',    fallback: 'khách thân thiết' },
    { key: 'email',        label: 'Email',             fallback: '' },
    { key: 'goi',          label: 'Hạng thành viên',   fallback: '' },
];

export const EM_SENDERS = [
    { id: 'sales',     name: 'PNJ · Chăm sóc khách hàng', email: 'cskh@pnj.com.vn' },
    { id: 'marketing', name: 'PNJ · Marketing',            email: 'marketing@pnj.com.vn' },
];

// Hero gradient PNJ jewelry — mỗi gradient tương ứng 1 chủ đề: vàng, kim cương, ngọc trai, sapphire, ruby, cẩm thạch, Tết, cưới.
export const EM_HEROES = [
    { key: 'welcome',   label: 'Chào mừng',        gradient: 'linear-gradient(135deg,#FBF3E0,#F5EDD6)' },
    { key: 'diamond',   label: 'Kim cương',        gradient: 'linear-gradient(135deg,#F5F5F2,#E6E6DF)' },
    { key: 'gold',      label: 'Vàng',             gradient: 'linear-gradient(135deg,#FBF3E0,#D4AF37)' },
    { key: 'pearl',     label: 'Ngọc trai',        gradient: 'linear-gradient(135deg,#FBEAE2,#F5E6D6)' },
    { key: 'sapphire',  label: 'Sapphire',         gradient: 'linear-gradient(135deg,#1A3C5A,#2B5878)' },
    { key: 'ruby',      label: 'Ruby',             gradient: 'linear-gradient(135deg,#9B2C4C,#C73E5F)' },
    { key: 'jade',      label: 'Ngọc bích',        gradient: 'linear-gradient(135deg,#E8F0EC,#88A592)' },
    { key: 'tet',       label: 'Tết',              gradient: 'linear-gradient(135deg,#B8294C,#9B2C4C)' },
    { key: 'wedding',   label: 'Cưới hỏi',         gradient: 'linear-gradient(135deg,#FBEAE2,#D4A373)' },
    { key: 'valentine', label: 'Valentine',        gradient: 'linear-gradient(135deg,#FEE8EE,#C73E5F)' },
    { key: 'anniversary', label: 'Kỷ niệm',        gradient: 'linear-gradient(135deg,#F5EDD6,#C9A961)' },
    { key: 'care',      label: 'Chăm sóc',         gradient: 'linear-gradient(135deg,#F5F5F2,#E8F0EC)' },
];

// Màu nền email — palette PNJ jewelry (champagne, pearl, diamond, jade, sapphire, ruby, onyx…).
export const EM_BGS = [
    { key: 'white',      label: 'Trắng ngà',         css: '#FFFFFF' },
    { key: 'diamond',    label: 'Kim cương (ngà)',    css: '#F5F5F2' },
    { key: 'champagne',  label: 'Champagne',          css: '#FBF3E0' },
    { key: 'pearl',      label: 'Ngọc trai',          css: '#FBEAE2' },
    { key: 'jade',       label: 'Cẩm thạch nhạt',     css: '#E8F0EC' },
    { key: 'sapphire',   label: 'Sapphire đậm',       css: '#1A3C5A' },
    { key: 'ruby',       label: 'Ruby',               css: '#9B2C4C' },
    { key: 'onyx',       label: 'Onyx',               css: '#1A1A1A' },
    { key: 'brand',      label: 'Gradient PNJ Gold',  css: 'linear-gradient(135deg,#C9A961 0%,#1A3C5A 100%)' },
    // alias giữ key cũ để template cũ không vỡ
    { key: 'blush',      label: 'Pearl blush',        css: '#FBEAE2' },
    { key: 'mist',       label: 'Ngà sương',           css: '#F2F3F5' },
    { key: 'ice',        label: 'Jade mist',          css: '#E8F0EC' },
    { key: 'ink',        label: 'Onyx tối',           css: '#1A1A1A' },
    { key: 'dots',       label: 'Pearl dots',         css: '#FBEAE2' },
    { key: 'grid',       label: 'Diamond grid',       css: '#F5F5F2' },
];

// Accent PNJ: gold · sapphire · ruby · emerald · amethyst — thay hot-pink của zibu.
export const EM_ACCENTS = ['#C9A961', '#1A3C5A', '#9B2C4C', '#2D5F3F', '#7C5CB8'];

export const EM_SEG_FILTERS = {
    signups: [
        {
            key: 'care', label: 'Chăm sóc',
            values: [
                ['not_cared', 'Chưa chăm sóc'],
                ['in_progress', 'Đang chăm sóc'],
                ['success', 'Thành công'],
                ['failed', 'Không thành công'],
                ['not_answered', 'Không nghe máy'],
            ],
        },
        {
            key: 'progress', label: 'Tiến trình',
            values: [
                ['onboarding_pending', 'Chờ khởi tạo'],
                ['completed', 'Hoàn tất'],
            ],
        },
        {
            key: 'type', label: 'Loại',
            values: [
                ['SELLER', 'Người bán'],
                ['AGENCY', 'Agency'],
                ['FREELANCE', 'Freelancer'],
                ['NONE', 'Chưa chọn loại'],
            ],
        },
    ],
    shops: [
        {
            key: 'plan', label: 'Gói',
            values: [
                ['free', 'Miễn phí'],
                ['growth', 'Tăng trưởng'],
                ['pro', 'Chuyên nghiệp'],
                ['contact', 'Doanh nghiệp'],
            ],
        },
        {
            key: 'shop_status', label: 'Trạng thái',
            values: [
                ['active', 'Đang hoạt động'],
                ['inactive', 'Không hoạt động'],
                ['deauthorized', 'Đã huỷ uỷ quyền'],
            ],
        },
    ],
};

const EM_SIGNUP_CARE = ['not_cared', 'in_progress', 'success', 'failed', 'not_answered'];
const EM_SIGNUP_PROGRESS = ['onboarding_pending', 'completed'];
const EM_SIGNUP_TYPE = ['SELLER', 'AGENCY', 'FREELANCE', 'NONE'];
const EM_SHOP_PLAN = ['free', 'growth', 'pro', 'contact'];
const EM_SHOP_STATUS = ['active', 'inactive', 'deauthorized'];

export const EM_FILTER_ALLOWED = {
    signups: { care: EM_SIGNUP_CARE, progress: EM_SIGNUP_PROGRESS, type: EM_SIGNUP_TYPE },
    shops: { plan: EM_SHOP_PLAN, shop_status: EM_SHOP_STATUS },
    file: {},
};

export function emSanitizeFilters(src, filters) {
    const allowed = EM_FILTER_ALLOWED[src] || {};
    const out = {};
    Object.entries(filters || {}).forEach(([key, vals]) => {
        if (!allowed[key] || !Array.isArray(vals)) return;
        const kept = vals.filter((v) => allowed[key].includes(v));
        if (kept.length) out[key] = kept;
    });
    return out;
}
