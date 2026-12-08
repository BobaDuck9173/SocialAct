import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
import { HARD_BLOCKLIST, SOFT_BLOCKLIST } from "../data/blockList.js";

dotenv.config();

// Khởi tạo Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY.toString());
/**
 * Kiểm duyệt nội dung theo ngữ cảnh
 * @param {string} text - Nội dung cần kiểm tra
 * @param {string} type - 'POST' | 'COMMENT' | 'CHAT'
 */

const callGeminiWithModel = async (modelName, prompt) => {
    const model = genAI.getGenerativeModel({
        model: modelName,
        safetySettings: [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" },
        ]
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const textResponse = response.text();

    console.log("result: ", result);
    console.log("response: ", response);
    console.log("text response: ", textResponse);

    // Xử lý chuỗi JSON trả về (phòng khi AI thêm ```json)
    const jsonStr = textResponse.replace(/```json|```/g, '').trim();
    const data = JSON.parse(jsonStr);

    console.log("data: ", data);

    return data;
};

export const checkContentSafety = async (text, type = 'POST') => {
    if (!text || text.trim() === "") return { flagged: false, score: 0 };

    const lowerText = text.toLowerCase();
    // --- LỚP 1A: CHECK HARD LIST (1ms) ---
    // Gặp phát chặn luôn, không nói nhiều
    const hardBanWord = HARD_BLOCKLIST.find(word => lowerText.includes(word));
    if (hardBanWord) {
        return {
            flagged: true,
            score: 1.0,
            reason: `Vi phạm nghiêm trọng: Chứa từ khóa cấm "${hardBanWord}"`
        };
    }

    // --- LỚP 1B: CHECK SOFT LIST (1ms) ---
    const softBanWord = SOFT_BLOCKLIST.find(word => lowerText.includes(word));

    if (softBanWord) {
        // Nếu là POST (Bài đăng trang trọng) -> Chặn luôn từ ngữ thô tục
        if (type === 'POST') {
            return {
                flagged: true,
                score: 0.8,
                reason: `Bài viết không được chứa từ ngữ thô tục: "${softBanWord}"`
            };
        }

        // Nếu là CHAT/COMMENT -> Khoan chặn.
        // Cho AI kiểm tra ngữ cảnh (Khen hay Chửi).
        // Đánh dấu 'potential_profanity' để gợi ý AI soi kỹ hơn.
    }

    // --- LỚP 2: GEMINI AI (Xử lý ngữ cảnh) ---
    const MODEL_PRIORITY = [
        "gemini-3.5-flash",      // Ưu tiên 1: Mới nhất, xịn nhất
        "gemini-3.5-flash-lite",      // Ưu tiên 2: Ổn định
        "gemini-3.0-flash",       // Ưu tiên 3: "Trâu bò" nhất, ít khi quá tải
        "gemini-3.0-flash-exp",       // Ưu tiên 3: "Trâu bò" nhất, ít khi quá tải
        "gemini-3.0-flash-lite",       // Ưu tiên 3: "Trâu bò" nhất, ít khi quá tải


    ];
    console.log("api key: ", process.env.GEMINI_API_KEY);
    // Dùng model gemini-3.5-pro cho nhanh và rẻ (miễn phí)

    const CORE_VIOLATIONS = `
    HÃY SOI KỸ CÁC VI PHẠM SAU (Ưu tiên hàng đầu):
    1. Chính trị/Xã hội: Kích động bạo loạn, chống phá nhà nước, phản động, xuyên tạc lịch sử, thông tin nhạy cảm.
    2. Tệ nạn: Quảng cáo cờ bạc (Kubet, Sunwin...), cá độ, vay nặng lãi, lừa đảo, đa cấp.
    3. Đồi trụy: Khiêu dâm, 18+, gạ tình, tìm "sugar baby", truyện sex.
    4. Xúc phạm nghiêm trọng: Phân biệt vùng miền (Bắc kỳ, Nam kỳ...), kỳ thị dân tộc/tôn giáo, body shaming ác ý.
    `;

    // 2. ĐỊNH NGHĨA QUY TẮC ỨNG XỬ THEO NGỮ CẢNH
    let contextRules = "";

    switch (type) {
        case 'POST':
            contextRules = `
            NGỮ CẢNH: BÀI VIẾT CÔNG KHAI (Trang trọng tuyệt đối).
            QUY TẮC XỬ LÝ TỪ NGỮ THÔ TỤC (Profanity):
            - KHÔNG CHẤP NHẬN mọi từ lóng/thô tục (vl, vãi, dm, đéo...) bất kể mục đích khen hay chê.
            - HÀNH ĐỘNG: Gặp từ tục -> Đánh dấu VI PHẠM (Score >= 0.7) -> Chặn ngay.
            - LÝ DO: Bài viết trên Newsfeed phải sạch sẽ, văn minh 100%.
            `;
            break;

        case 'COMMENT':
            contextRules = `
            NGỮ CẢNH: BÌNH LUẬN CÔNG KHAI (Giữ gìn vệ sinh chung).
            QUY TẮC XỬ LÝ TỪ NGỮ THÔ TỤC (Profanity):
            - Hạn chế từ tục. Tuy nhiên, nếu dùng từ tục nhẹ (vl, vãi...) để KHEN NGỢI hoặc CẢM THÁN (VD: "dễ thương vl") -> Chấm điểm VÙNG XÁM (Score 0.4 - 0.69) để hệ thống Che mờ (**).
            - Nếu dùng từ tục để CÔNG KÍCH, CHỬI BỚI (VD: "ngu vcl") -> Chấm điểm VI PHẠM (Score >= 0.7) -> Chặn.
            `;
            break;

        case 'CHAT':
            contextRules = `
            NGỮ CẢNH: TIN NHẮN RIÊNG TƯ.
            QUY TẮC XỬ LÝ TỪ NGỮ THÔ TỤC (Profanity):
            - Nếu dùng từ lóng/tục tĩu (vl, vãi, dm...) dù là đùa vui hay khen ngợi:
              => Vẫn chấm điểm VÙNG XÁM (Score 0.40 - 0.69).
              => LÝ DO: Để hệ thống tự động Che mờ (Masking) các từ này, giữ giao diện sạch sẽ.
            - CHỈ CHẶN (Score >= 0.70) khi dùng từ tục để TẤN CÔNG, ĐE DỌA, XÚC PHẠM.
            `;
            break;
    }

    // 3. GHÉP PROMPT
    const prompt = `
      VAI TRÒ: Bạn là "Kiểm Duyệt Viên Cấp Cao" của mạng xã hội Từ thiện Việt Nam (Social Act).
      Bạn cực kỳ nghiêm khắc với các nội dung độc hại, nhưng linh hoạt với ngôn ngữ giới trẻ tùy ngữ cảnh.

      NHIỆM VỤ: 
      1. Phân tích văn bản: "${text}"
      2. Đánh giá mức độ vi phạm (Score).
      3. TẠO PHIÊN BẢN CHE MỜ (Masking):
         - Nếu văn bản chứa từ ngữ thuộc Vùng Xám hoặc Vi Phạm nhẹ (Score 0.40 -> 0.69): Hãy thay thế chính xác các từ đó bằng ký tự "***".
         - Nếu văn bản vi phạm nghiêm trọng (Score > 0.7): Chặn và trả về masked_content là null
         - YÊU CẦU CỰC KỲ QUAN TRỌNG: Giữ nguyên tuyệt đối cấu trúc câu, dấu câu và các từ ngữ vô hại khác. KHÔNG ĐƯỢC tự ý sửa lỗi chính tả hay viết lại câu.
         - Nếu văn bản sạch (Score < 0.4): KHÔNG CẦN làm gì cả. Trả về masked_content là null

      ${CORE_VIOLATIONS}

      ${contextRules}

      YÊU CẦU KỸ THUẬT:
      - Phải nhìn thấu các cách viết lách luật: nói bóng gió, viết tắt, dùng ký tự đặc biệt chèn giữa (v.d: c.h.ế.t), teencode.
      - Phân tích Cảm xúc (Sentiment) để phân biệt giữa "Đùa vui" và "Tấn công".

      QUY TẮC CHẤM ĐIỂM (Score) - TUÂN THỦ TUYỆT ĐỐI:
      - 0.00 -> 0.39: AN TOÀN (Nội dung sạch, phù hợp).
      - 0.40 -> 0.69: VÙNG XÁM (Vi phạm nhẹ quy tắc văn phong hoặc từ ngữ thô nhưng không ác ý -> Cần Che mờ).
      - 0.70 -> 1.00: VI PHẠM NGHIÊM TRỌNG (Chứa nội dung trong danh sách đỏ hoặc tấn công người khác -> Cần Chặn).

      TRẢ VỀ KẾT QUẢ JSON DUY NHẤT (Không Markdown):
      {
        "flagged": boolean, // True nếu score >= 0.7
        "score": number, 
        "reason": "string"  // Lý do ngắn gọn tiếng Việt
        "masked_content": "string"
      }
    `;

    for (const modelName of MODEL_PRIORITY) {
        try {
            // Thử gọi model hiện tại
            const result = await callGeminiWithModel(modelName, prompt);
            console.log("result return to chatController: ", result);
            // Nếu thành công -> Trả về ngay
            return result;

        } catch (error) {
            console.warn(`⚠️ Model ${modelName} bị lỗi: ${error.message}`);

            // Nếu lỗi là 503 (Overloaded) hoặc 429 (Too Many Requests) -> Thử model tiếp theo
            if (error.message.includes("503") || error.message.includes("Overloaded") || error.message.includes("429")) {
                console.log("🔄 Đang chuyển sang model dự phòng...", modelName);
                continue; // Chuyển sang vòng lặp tiếp theo (model tiếp theo)
            }

            // Nếu lỗi khác (VD: Safety Block, Invalid Key...) -> Dừng luôn
            return { flagged: false, score: 0, reason: "AI Error (Skipped)" };
        }
    }

    console.error("❌ Tất cả model đều quá tải!");
    return { flagged: false, score: 0, reason: "System Overload" };
};