// src/data/blocklists.js

// 1. DANH SÁCH ĐEN (HARD BLOCK) - CHẶN ĐỨNG NGAY LẬP TỨC
// Bao gồm: Chính trị/Phản động, Cờ bạc, Web sex, Bạo lực, Hiếp dâm, Từ lóng xúc phạm dân tộc cực đoan.
export const HARD_BLOCKLIST = [
    // --- Chính trị & Phản động & Bạo loạn ---
    "ba que", "đu càng", "cali con", "bò đỏ", "dư luận viên", "cộng nô", "đmcs", 
    "việt tân", "phản động", "bán nước", "cướp nước", "hèn với giặc", "ác với dân", 
    "lật đổ", "đả đảo", "cướp chính quyền", "bạo loạn", "biểu tình", "khủng bố", 
    "bom xăng", "giết công an", "chém công an", "chế độ thối nát",

    // --- Cờ bạc & Nhà cái ---
    "kubet", "bet88", "fb88", 

    // --- Đồi trụy & Web Sex & Dịch vụ 18+ ---
    "hiếp dâm", "cưỡng hiếp", "loạn luân", "khổ dâm", "bạo dâm", 
    "gái gọi", "check hàng", "khoe hàng", "show hàng", "lột đồ", "cởi đồ", 
    "xnxx", "vlxx", "thiendia", "lau xanh", "heo69", "link sex", "clip sex", "lộ clip",
    "bú cu", "bú lồn", "bú liếm", "vét máng", "lếu lều", "thủ dâm", "quay tay", "sóc lọ",

    // --- Xúc phạm sắc tộc/Vùng miền (Slurs nặng) ---
    "bắc cụ", "nam cầy", "mọi miên", "tàu khựa"
];

// 2. DANH SÁCH NHẠY CẢM (SOFT BLOCK) - GỬI CHO AI KIỂM DUYỆT
// Bao gồm: Chửi thề phổ biến (có thể là câu cảm thán), Từ ngữ thô tục, Phân biệt vùng miền (cần xét ngữ cảnh).
export const SOFT_BLOCKLIST = [
    // --- Chửi thề & Tục tĩu (Profanity) ---
    "cặc", "lồn", "buồi", "dái", "đụ", "địt", "đĩ", "phò", "nứng", "cứt", "dâm", "ỉa", 
    "chịch", "xoạc", "dit", "djt", 
    "dm", "dmm", "dcm", "dkm", "d.m", "d.c.m", 
    "cc", "cl", "cmn", "vcl", "vkl", "vl", 
    "deo", "del", "dell", "d.e.o", 
    "fck", "fuck", "bitch", "shjt", "shit",

    // --- Xúc phạm cá nhân (Insults) ---
    "chó chết", "chó đẻ", "súc vật", "óc chó", "óc lợn", "óc bò", 
    "thần kinh", "bại não", "ngu si", "đần độn", "chết đi", "tự tử", 
    "mặt lồn", "thằng điên", "con điên", "súc sinh", "nghiệt súc", 
    "hãm lồn", "hãm loz", "phế vật", "mất dạy", "vô học", "cầm thú",

    // --- Vùng miền (Cần AI check xem là kỳ thị hay nói chuyện lịch sử/địa lý) ---
    "bắc kỳ", "nam kỳ", "trung kỳ"
];