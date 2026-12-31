import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
//1、导入所需包
import path from 'path' //导入 node.js path

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  //2、配置路径别名
  resolve: {
    alias: { //配置路径别名
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    host: '0.0.0.0',
    port: 5174, //设置服务启动端口号
    strictPort: true, //端口被占用直接退出
  }
});