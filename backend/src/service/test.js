import dotenv from 'dotenv';
dotenv.config();

const API_KEY = "AIzaSyBcV1pANlgIF1af_zo6alS1xkDRN8Ut_BM";
const URL = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

async function checkModels() {
  console.log("Đang kết nối tới Google để lấy danh sách model...");
  try {
    const response = await fetch(URL);
    const data = await response.json();

    if (data.error) {
      console.error("❌ Lỗi API:", data.error.message);
      return;
    }

    console.log("✅ Danh sách model khả dụng cho Key của bạn:");
    const models = data.models || [];
    
    // Lọc ra các model Gemini và in ra tên
    const geminiModels = models.filter(m => m.name.includes('gemini'));
    
    if (geminiModels.length === 0) {
        console.log("⚠️ Không tìm thấy model Gemini nào. Có thể Key này thuộc Project cũ (PaLM API).");
        console.log("👉 Giải pháp: Hãy tạo Key mới tại https://aistudio.google.com/app/apikey");
    } else {
        geminiModels.forEach(m => console.log(`   - ${m.name.replace('models/', '')}`));
        console.log("\n👉 Hãy copy chính xác một cái tên ở trên thay vào code.");
    }

  } catch (error) {
    console.error("❌ Lỗi kết nối:", error.message);
  }
}

checkModels();