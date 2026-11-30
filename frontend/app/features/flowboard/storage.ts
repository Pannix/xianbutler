/** 选品日志条目：记录一件商品为何上架、验货结论与适配环境。 */
export interface SelectionNote {
  /** 商品平台标识，作为日志条目的稳定主键。 */
  itemId: string;
  /** 商品标题快照，便于在商品已被删除后仍能辨认条目。 */
  itemTitle: string;
  /** 选品依据：为什么收录这件资料。 */
  reason: string;
  /** 验货结论：实际测试过的结果。 */
  verification: string;
  /** 适配环境：可运行或可使用的环境标签。 */
  environment: string;
  /** 最近更新时间戳（毫秒）。 */
  updatedAt: number;
}

/** 本地存储键，按用户隔离，避免多账号串数据。 */
const storageKey = (userId: string | number): string => `monster.selectionNotes.${userId}`;

/** 从本地存储读取选品日志，数据损坏时返回空列表。 */
export const loadSelectionNotes = (userId: string | number): SelectionNote[] => {
  try {
    // raw 是本地存储中的原始 JSON 文本。
    const raw = window.localStorage.getItem(storageKey(userId));
    if (!raw) return [];
    // parsed 是反序列化后的候选数组。
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(/* entry 是逐条校验的候选日志对象。 */ (entry): entry is SelectionNote => {
      // candidate 是逐条校验的候选对象。
      const candidate = entry as Partial<SelectionNote>;
      return typeof candidate?.itemId === 'string' && candidate.itemId.length > 0;
    });
  } catch {
    return [];
  }
};

/** 将选品日志写回本地存储。 */
export const saveSelectionNotes = (userId: string | number, notes: SelectionNote[]): void => {
  try {
    window.localStorage.setItem(storageKey(userId), JSON.stringify(notes));
  } catch {
    // 存储不可用（隐私模式或超限）时静默跳过，不影响主流程。
  }
};

/** 按商品标识更新一条选品日志，返回更新后的列表。 */
export const upsertSelectionNote = (userId: string | number, note: SelectionNote): SelectionNote[] => {
  // notes 是当前用户的全部日志。
  const notes = loadSelectionNotes(userId);
  // index 是同商品已有日志的位置，不存在时为 -1。
  const index = notes.findIndex(/* entry 是当前被比对的商品日志。 */ entry => entry.itemId === note.itemId);
  if (index >= 0) notes[index] = note;
  else notes.unshift(note);
  saveSelectionNotes(userId, notes);
  return notes;
};

/** 按商品标识删除一条选品日志，返回更新后的列表。 */
export const removeSelectionNote = (userId: string | number, itemId: string): SelectionNote[] => {
  // notes 是过滤掉目标条目后的列表。
  const notes = loadSelectionNotes(userId).filter(/* entry 是当前被比对的日志条目。 */ entry => entry.itemId !== itemId);
  saveSelectionNotes(userId, notes);
  return notes;
};
