import { contractClient, runContractRequest } from '../../../shared/api-contract/client';
import { type RequestControlOptions } from '../../../shared/http/client';
import { collectionFrom } from '../../../shared/http/contract';
import type { FlowItem,FlowOrder } from './types';
export type * from './types';

/** 归一化订单状态，与仪表盘保持一致的状态集合。 */
const normalizeStatus = (value: unknown): string => {
  // status 是服务端返回的原始状态文本。
  const status = String(value || '');
  if (status === 'paid') return 'pending_ship';
  return ['processing', 'pending_ship', 'shipped', 'completed', 'cancelled', 'refunding', 'unknown'].includes(status) ? status : 'unknown';
};

/** 读取全部商品，兼容历史包装形状。 */
export const getFlowItems = async (options?: RequestControlOptions): Promise<FlowItem[]> => {
  // response 是商品列表的原始响应。
  const response = await runContractRequest(/* signal 控制商品读取的取消和超时。 */ signal => contractClient.GET('/api/v1/items', { signal }), options);
  return collectionFrom<FlowItem>(response as unknown, ['items', 'data', 'results']);
};

/** 读取指定日期范围的订单明细，用于判断商品是否已成交。 */
export const getFlowOrders = async (dateRange: { /** 起始日期。 */ start_date: string; /** 结束日期。 */ end_date: string }, options?: RequestControlOptions): Promise<FlowOrder[]> => {
  // response 是有效订单的原始响应。
  const response = await runContractRequest(/* signal 控制订单读取的取消和超时。 */ signal => contractClient.GET('/api/v1/analytics/orders/valid', {
    params: { query: { ...dateRange, timezone_offset_minutes: -new Date().getTimezoneOffset() } },
    signal,
  }), options);
  // rows 是从兼容包装中提取的订单数组。
  const rows = collectionFrom<Record<string, unknown>>(response as unknown, ['orders', 'data', 'items']);
  return rows.map(/* row 是当前订单传输记录。 */ row => ({ item_id: String(row.item_id || ''), status: normalizeStatus(row.status || row.order_status) }));
};
