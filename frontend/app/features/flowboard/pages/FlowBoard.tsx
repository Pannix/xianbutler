import { Boxes,CircleCheck,PackageCheck,RefreshCw,ShoppingCart } from 'lucide-react';
import React,{ useCallback,useEffect,useMemo,useState } from 'react';
import { getDateRange } from '../../../../dateRange';
import { PageHeader } from '../../../../shared/ui/PageHeader';
import { getFlowItems,getFlowOrders } from '../api';
import type { FlowItem,FlowOrder } from '../api';
import type { SelectionNote } from '../storage';
import { loadSelectionNotes,upsertSelectionNote } from '../storage';

/** FlowColumn 是流转看板的一列，对应商品流转的一个阶段。 */
interface FlowColumn {
  /** id 是列的稳定标识。 */
  id: string;
  /** title 是列标题。 */
  title: string;
  /** description 是该阶段的含义说明。 */
  description: string;
  /** icon 是列标题图标。 */
  icon: React.ElementType;
  /** iconWrap 是图标容器的静态样式类，供 Tailwind 扫描生成。 */
  iconWrap: string;
  /** iconColor 是图标的静态样式类。 */
  iconColor: string;
}

// columnDefs 定义入库、在架、售出、补货四个阶段，样式类写成静态字符串便于 Tailwind 提取。
const columnDefs: FlowColumn[] = [
  { id: 'stock', title: '入库', description: '已收录，待上架', icon: Boxes, iconWrap: 'bg-brand-100', iconColor: 'text-brand-700' },
  { id: 'listed', title: '在架', description: '已上架，待售出', icon: PackageCheck, iconWrap: 'bg-info-100', iconColor: 'text-info-700' },
  { id: 'sold', title: '售出', description: '已成交，待流转', icon: ShoppingCart, iconWrap: 'bg-success-100', iconColor: 'text-success-700' },
  { id: 'restock', title: '补货', description: '有笔记待复核', icon: CircleCheck, iconWrap: 'bg-warning-100', iconColor: 'text-warning-700' },
];

/** FlowEntry 是看板卡片统一后的展示模型。 */
interface FlowEntry {
  /** key 是卡片的稳定键。 */
  key: string;
  /** title 是卡片标题。 */
  title: string;
  /** subtitle 是卡片副标题。 */
  subtitle: string;
  /** badge 是卡片右上角的状态文本。 */
  badge: string;
}

/** FlowBoard 展示商品从入库到补货的流转全貌，数据复用现有商品与订单接口。 */
const FlowBoard: React.FC = () => {
  // userId 是本地选品日志的固定命名空间，工作台为单机自用部署。
  const userId = 'local';
  // items 是全部商品列表。
  const [items, setItems] = useState<FlowItem[]>([]);
  // orders 是近期有效订单明细。
  const [orders, setOrders] = useState<FlowOrder[]>([]);
  // notes 是本地选品日志。
  const [notes, setNotes] = useState<SelectionNote[]>([]);
  // loading 表示数据是否正在加载。
  const [loading, setLoading] = useState(true);
  // error 保存最近一次加载错误。
  const [error, setError] = useState('');
  // editorItem 是当前正在编辑选品日志的商品，为空表示未打开编辑器。
  const [editorItem, setEditorItem] = useState<FlowItem | null>(null);

  // load 拉取商品与订单数据，并读取本地选品日志。
  const load = useCallback(/* 加载流程封装为稳定回调。 */ async (): Promise<void> => {
    setLoading(true);
    setError('');
    try {
      // range 取最近三十天，覆盖大部分有效流转记录。
      const range = getDateRange('30days');
      // itemRows 是商品列表，orderPage 是订单明细。
      const [itemRows, orderPage] = await Promise.all([
        getFlowItems(),
        getFlowOrders({ start_date: range.startDate, end_date: range.endDate }),
      ]);
      setItems(itemRows);
      setOrders(orderPage);
      setNotes(loadSelectionNotes(userId));
    } catch (/* loadError 是本次加载抛出的异常。 */ loadError) {
      // message 提取错误信息并提供稳定回退文案。
      const message = loadError instanceof Error ? loadError.message : '加载流转数据失败';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(/* 首次挂载时加载流转数据。 */ () => { void load(); }, [load]);

  // soldItemIDs 是近期成交订单关联的商品标识集合。
  const soldItemIDs = useMemo(() => new Set(orders.map(/* order 是当前参与成交判定的订单。 */ order => order.item_id)), [orders]);
  // notedItemIDs 是已写选品日志的商品标识集合。
  const notedItemIDs = useMemo(() => new Set(notes.map(/* note 是当前参与判定的日志条目。 */ note => note.itemId)), [notes]);

  // columns 按商品当前状态归入四列。
  const columns = useMemo<Record<string, FlowEntry[]>>(/* 分列结果随商品与日志变化重算。 */ () => {
    // result 是各列的初始容器。
    const result: Record<string, FlowEntry[]> = { stock: [], listed: [], sold: [], restock: [] };
    for (const item /* item 是当前需要归列的商品。 */ of items) {
      // key 用商品标识与本地主键拼接，避免跨平台重复。
      const key = `${item.id}-${item.item_id}`;
      // title 优先展示商品标题，缺失时回退到平台商品标识。
      const title = item.item_title || item.item_id || '未命名商品';
      // subtitle 展示价格，缺失时展示账号标识。
      const subtitle = item.item_price ? `¥${item.item_price}` : `账号 ${item.cookie_id || '-'}`;
      if (soldItemIDs.has(item.item_id)) {
        result.sold.push({ key, title, subtitle, badge: '已成交' });
      } else if (notedItemIDs.has(item.item_id)) {
        result.restock.push({ key, title, subtitle, badge: '待复核' });
      } else {
        result.listed.push({ key, title, subtitle, badge: '在架' });
      }
    }
    // 没有对应商品的选品日志单独归入入库列，避免日志丢失。
    for (const note /* note 是当前需要归列的选品日志。 */ of notes) {
      // exists 判断该日志是否已有对应商品。
      const exists = items.some(/* item 是当前被比对的商品。 */ item => item.item_id === note.itemId);
      if (exists) continue;
      result.stock.push({ key: `note-${note.itemId}`, title: note.itemTitle || note.itemId, subtitle: note.environment || '未标注环境', badge: '待上架' });
    }
    return result;
  }, [items, notes, soldItemIDs]);

  // openEditor 打开指定商品的选品日志编辑器。
  const openEditor = (item: FlowItem): void => {
    setEditorItem(item);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="流转看板" description="从入库、在架到售出、补货，一眼看清每件资料的去处">
        <button type="button" onClick={/* 刷新按钮重新拉取流转数据。 */ () => void load()} className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white shadow-brand-active">
          <RefreshCw className="h-4 w-4" />刷新
        </button>
      </PageHeader>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columnDefs.map(/* column 是当前需要渲染的流转阶段列。 */ column => {
          // Icon 是当前列的图标组件。
          const Icon = column.icon;
          // entries 是当前列的卡片集合。
          const entries = columns[column.id] || [];
          return (
            <section key={column.id} className="flex min-h-[320px] flex-col rounded-xl border border-line bg-surface p-4 shadow-card">
              <header className="mb-4 flex items-center gap-2">
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${column.iconWrap} ${column.iconColor}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-ink">{column.title}</h2>
                  <p className="text-[11px] text-muted">{column.description}</p>
                </div>
                <span className="ml-auto rounded-full bg-surface-muted px-2 py-0.5 text-xs font-bold text-muted">{entries.length}</span>
              </header>
              <div className="flex-1 space-y-2">
                {loading && <p className="text-xs text-muted">加载中…</p>}
                {!loading && entries.length === 0 && <p className="text-xs text-muted">暂无内容</p>}
                {entries.map(/* entry 是当前需要展示的看板卡片。 */ entry => (
                  <article key={entry.key} className="rounded-lg border border-line bg-surface-subtle p-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="min-w-0 flex-1 truncate text-xs font-bold text-ink">{entry.title}</h3>
                      <span className="shrink-0 rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-bold text-muted">{entry.badge}</span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-muted">{entry.subtitle}</p>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <section className="rounded-xl border border-line bg-surface p-4 shadow-card">
        <h2 className="mb-3 text-sm font-bold text-ink">选品日志</h2>
        <p className="mb-3 text-xs text-muted">给商品记下验货结论和选品依据，回头能复盘哪类资料值得继续收。</p>
        <div className="space-y-2">
          {items.length === 0 && <p className="text-xs text-muted">暂无商品，先在资源库上架后可记录。</p>}
          {items.slice(0, 20).map(/* item 是当前可记录选品日志的商品。 */ item => {
            // note 是这件商品已有的日志。
            const note = notes.find(/* entry 是当前被比对的日志条目。 */ entry => entry.itemId === item.item_id);
            return (
              <div key={item.id} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface-subtle px-3 py-2">
                <span className="min-w-0 flex-1 truncate text-xs font-semibold text-ink">{item.item_title || item.item_id}</span>
                <span className="hidden shrink-0 text-[11px] text-muted md:inline">{note ? note.verification.slice(0, 24) : '未记录'}</span>
                <button type="button" onClick={/* 打开当前商品的日志编辑器。 */ () => openEditor(item)} className="shrink-0 rounded border border-line px-2 py-1 text-[11px] font-bold text-brand hover:bg-surface-muted">
                  {note ? '编辑' : '记录'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {editorItem && (
        <SelectionNoteEditor item={editorItem} userId={userId} initial={notes.find(/* entry 是当前被比对的日志条目。 */ entry => entry.itemId === editorItem.item_id)} onSaved={/* next 是保存后返回的最新日志列表。 */ next => { setNotes(next); setEditorItem(null); }} onClose={/* 关闭编辑器弹窗。 */ () => setEditorItem(null)} />
      )}
    </div>
  );
};

/** SelectionNoteEditorProps 描述选品日志编辑弹窗的输入。 */
interface SelectionNoteEditorProps {
  /** item 是当前编辑的商品。 */
  item: FlowItem;
  /** userId 是当前用户标识。 */
  userId: string | number;
  /** initial 是已有的日志条目。 */
  initial?: SelectionNote;
  /** onSaved 在保存后回传最新日志列表。 */
  onSaved: (notes: SelectionNote[]) => void;
  /** onClose 关闭弹窗。 */
  onClose: () => void;
}

/** SelectionNoteEditor 编辑单件商品的选品日志。 */
const SelectionNoteEditor: React.FC<SelectionNoteEditorProps> = ({ item, userId, initial, onSaved, onClose }) => {
  // reason 是选品依据输入。
  const [reason, setReason] = useState(initial?.reason || '');
  // verification 是验货结论输入。
  const [verification, setVerification] = useState(initial?.verification || '');
  // environment 是适配环境输入。
  const [environment, setEnvironment] = useState(initial?.environment || '');

  // save 保存日志并关闭弹窗。
  const save = (): void => {
    // note 是待持久化的完整条目。
    const note: SelectionNote = {
      itemId: item.item_id,
      itemTitle: item.item_title || item.item_id,
      reason,
      verification,
      environment,
      updatedAt: Date.now(),
    };
    onSaved(upsertSelectionNote(userId, note));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-label="编辑选品日志">
      <div className="w-full max-w-md rounded-xl border border-line bg-surface p-6 shadow-modal">
        <h2 className="mb-1 text-lg font-bold text-ink">选品日志</h2>
        <p className="mb-5 truncate text-xs text-muted">{item.item_title || item.item_id}</p>
        <label className="mb-3 block text-xs font-bold text-ink">
          选品依据
          <textarea value={reason} onChange={/* event 承载选品依据输入变化。 */ event => setReason(event.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-line bg-surface-subtle p-2 text-sm font-normal text-ink" placeholder="为什么收录这套资料" />
        </label>
        <label className="mb-3 block text-xs font-bold text-ink">
          验货结论
          <textarea value={verification} onChange={/* event 承载验货结论输入变化。 */ event => setVerification(event.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-line bg-surface-subtle p-2 text-sm font-normal text-ink" placeholder="实际测过什么、结果如何" />
        </label>
        <label className="mb-5 block text-xs font-bold text-ink">
          适配环境
          <input value={environment} onChange={/* event 承载适配环境输入变化。 */ event => setEnvironment(event.target.value)} className="mt-1 w-full rounded-lg border border-line bg-surface-subtle p-2 text-sm font-normal text-ink" placeholder="如 Win11 / macOS / Python 3.11" />
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-line px-4 py-2 text-sm font-bold text-muted">取消</button>
          <button type="button" onClick={save} className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white shadow-brand-active">保存</button>
        </div>
      </div>
    </div>
  );
};

export default FlowBoard;
