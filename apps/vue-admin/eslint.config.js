import { defineConfig } from 'eslint/config'
import baseConfig from '../../eslint.config.js'

/**
 * vue-admin ESLint 配置
 * 继承根配置并扩展项目特定规则
 */
export default defineConfig([
  // 继承根配置
  ...baseConfig,

  // vue-admin 特定规则
  {
    name: 'vue-admin/overrides',
    files: ['**/*.vue'],
    rules: {
      // 示例：允许单词组件名
      'vue/multi-word-component-names': 'off',

      // 示例：允许 v-for 没有关键字（根据需要启用）
      // 'vue/require-v-for-key': 'off'
    }
  },

  // 示例：针对特定文件的规则覆盖
  // {
  //   name: 'vue-admin/test-files',
  //   files: ['**/*.spec.js', '**/*.test.js'],
  //   rules: {
  //     'no-console': 'off'
  //   }
  // }
])
