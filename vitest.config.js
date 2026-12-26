import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [react(), vue()],
  resolve: {
    dedupe: ['react', 'react-dom', 'vue'],
    alias: {
      react: fileURLToPath(new URL('./node_modules/react', import.meta.url)),
      'react-dom': fileURLToPath(new URL('./node_modules/react-dom', import.meta.url)),
      vue: fileURLToPath(new URL('./node_modules/vue', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    // tests/ai-index.test.js 会为每个用例起子进程重算 AI 索引并逐个哈希源文件，
    // 在 NAS/SMB 挂载上叠加并行任务时实测 25–35 秒，默认 30 秒会偶发误判失败。
    testTimeout: 120000,
    // NAS/SMB 挂载上并发跑测试会把主线程的 I/O 队列堵死：worker → main 的 RPC（onTaskUpdate）
    // 超过 birpc 的 60 秒默认超时后被记成未处理错误，686 项全部通过仍然退出 1。
    // maxWorkers: 4 只是降低概率（实测仍偶发），所以改成串行执行文件换取确定性。
    fileParallelism: false,
  },
})
