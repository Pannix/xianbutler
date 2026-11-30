/**
 * brandConfig 是工作台品牌文案的唯一来源。
 * 所有面向用户的品牌名称、副标题、仓库地址集中在此，避免散落在多个组件中漂移。
 */

/** BRAND_NAME 是工作台的简短品牌名称。 */
export const BRAND_NAME = '怪兽科技';

/** BRAND_FULL_NAME 是工作台的完整名称，用于页面标题与登录页。 */
export const BRAND_FULL_NAME = '怪兽科技 · 闲鱼工作台';

/** BRAND_TAGLINE 是品牌副标题，用于侧边栏与登录说明。 */
export const BRAND_TAGLINE = '自动发货与管家系统';

/** BRAND_SUBTITLE 是侧边栏品牌名下方的英文标识。 */
export const BRAND_SUBTITLE = 'XIANYU WORKBENCH';

/** REPOSITORY_OWNER 是定制版仓库所属账号。 */
export const REPOSITORY_OWNER = 'Pannix';

/** REPOSITORY_NAME 是定制版仓库名称。 */
export const REPOSITORY_NAME = 'monster-xianyu-workbench';

/** REPOSITORY_SLUG 是 owner/repo 形式的仓库标识。 */
export const REPOSITORY_SLUG = `${REPOSITORY_OWNER}/${REPOSITORY_NAME}`;

/** RELEASES_API_URL 是定制版最新 Release 的 GitHub API 地址。 */
export const RELEASES_API_URL = `https://api.github.com/repos/${REPOSITORY_SLUG}/releases/latest`;

/** RELEASE_PAGE_BASE 是定制版 Release 页面前缀。 */
export const RELEASE_PAGE_BASE = `https://github.com/${REPOSITORY_SLUG}/releases/tag/`;
