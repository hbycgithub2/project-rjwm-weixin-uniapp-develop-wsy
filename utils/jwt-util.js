/**
 * JWT工具类
 * 用于解析JWT token获取用户信息
 */

/**
 * Base64解码
 */
function base64Decode(str) {
  try {
    // 处理URL安全的Base64编码
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    
    // 补齐Base64字符串
    while (str.length % 4) {
      str += '=';
    }
    
    // 解码Base64
    const decoded = atob(str);
    
    // 转换为UTF-8
    return decodeURIComponent(escape(decoded));
  } catch (e) {
    console.error('[JWT] Base64解码失败:', e);
    return null;
  }
}

/**
 * 解析JWT token
 * @param {String} token JWT token
 * @returns {Object} 解析后的payload对象，包含userId等信息
 */
export function parseJWT(token) {
  if (!token) {
    console.warn('[JWT] token为空');
    return null;
  }
  
  try {
    // JWT格式：header.payload.signature
    const parts = token.split('.');
    
    if (parts.length !== 3) {
      console.error('[JWT] token格式错误');
      return null;
    }
    
    // 解析payload部分（第二部分）
    const payload = base64Decode(parts[1]);
    
    if (!payload) {
      console.error('[JWT] payload解析失败');
      return null;
    }
    
    // 转换为JSON对象
    const data = JSON.parse(payload);
    console.log('[JWT] 解析成功:', data);
    
    return data;
  } catch (e) {
    console.error('[JWT] 解析token失败:', e);
    return null;
  }
}

/**
 * 从token中获取用户ID
 * @param {String} token JWT token
 * @returns {Number} 用户ID
 */
export function getUserIdFromToken(token) {
  const payload = parseJWT(token);
  
  if (!payload) {
    return null;
  }
  
  // 根据后端JWT生成逻辑，userId字段名可能是 userId 或 user_id
  const userId = payload.userId || payload.user_id || payload.id;
  
  console.log('[JWT] 获取到用户ID:', userId);
  
  return userId;
}

export default {
  parseJWT,
  getUserIdFromToken
}
