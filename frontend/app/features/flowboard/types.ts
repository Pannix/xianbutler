/** FlowItem 是流转看板使用的商品最小模型，只保留展示所需字段。 */
export interface FlowItem {
  /** id 是本地商品主键。 */
  id: string | number;
  /** cookie_id 是商品所属账号标识。 */
  cookie_id: string;
  /** item_id 是平台商品标识。 */
  item_id: string;
  /** item_title 是商品标题。 */
  item_title?: string;
  /** item_price 是商品价格文本。 */
  item_price?: string;
}

/** FlowOrder 是流转看板使用的订单最小模型，只保留判断商品是否已成交所需字段。 */
export interface FlowOrder {
  /** item_id 是订单关联的平台商品标识。 */
  item_id: string;
  /** status 是归一化后的订单状态。 */
  status: string;
}
