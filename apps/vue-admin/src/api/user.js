import request from '@/utils/request'

// 用户 API 模块

/**
 * 用户登录
 * @param {Object} data - 登录数据
 * @returns {Promise}
 */
export function login(data) {
  return request({
    url: '/users/login',
    method: 'post',
    data
  })
}
