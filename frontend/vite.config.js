import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  server: {
    proxy: {
      // Bất kỳ request nào bắt đầu bằng '/api' sẽ được chuyển hướng
      '/api': {
        target: 'https://thongtindoanhnghiep.co', // Server đích
        changeOrigin: true, // Cực kỳ quan trọng: Đổi origin header thành đích đến để lừa server
        secure: false,      // Nếu target dùng https tự ký (trường hợp này không cần nhưng cứ để cho chắc)
      },
    },
  },
})
