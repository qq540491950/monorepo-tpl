import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import pluginOxlint from 'eslint-plugin-oxlint'
import skipFormatting from 'eslint-config-prettier/flat'

export default defineConfig([
  // 全局忽略
  globalIgnores(['**/dist/**', '**/dist-ssr/**', '**/coverage/**', '**/node_modules/**']),

  // JavaScript 基础规则
  js.configs.recommended,

  // Vue 规则
  ...pluginVue.configs['flat/essential'],

  // Oxlint 规则集成
  ...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),

  // Prettier 兼容（禁用与 Prettier 冲突的规则）
  skipFormatting,

  // 全局配置
  {
    name: 'monorepo/global',
    files: ['**/*.{js,mjs,jsx,ts,vue}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.es2021
      }
    }
  },

  // packages/frontend/utils 配置（Node.js 环境）
  {
    name: 'monorepo/utils',
    files: ['packages/frontend/utils/**/*.js'],
    languageOptions: {
      globals: {
        ...globals.node
      }
    }
  }
])
