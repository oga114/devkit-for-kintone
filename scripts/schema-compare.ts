/**
 * 環境間のスキーマの比較。schema:diff と schema:deploy で判定をそろえるため、ここにまとめる
 */

type Properties = Record<string, any>;

// システムフィールド（変更不可）
export const SYSTEM_FIELDS = new Set([
  'レコード番号', 'RECORD_NUMBER',
  '作成者', 'CREATOR',
  '更新者', 'MODIFIER',
  '作成日時', 'CREATED_TIME',
  '更新日時', 'UPDATED_TIME',
  'カテゴリー', 'CATEGORY',
  'ステータス', 'STATUS',
  '作業者', 'STATUS_ASSIGNEE',
  '$id', '$revision'
]);

// 変更不可のフィールド型
export const IMMUTABLE_FIELD_TYPES = new Set([
  'RECORD_NUMBER', 'CREATOR', 'MODIFIER', 'CREATED_TIME', 'UPDATED_TIME',
  'CATEGORY', 'STATUS', 'STATUS_ASSIGNEE'
]);

/**
 * ビューの id はアプリごとに振られるので、比較と更新のときは外す
 */
export function withoutViewId(view: Properties): Properties {
  const { id: _, ...rest } = view;
  return rest;
}

/**
 * 両方にあり、型が同じで、項目名や設定が違うフィールドのコードを返す
 */
export function findUpdatedFields(source: Record<string, Properties>, target: Record<string, Properties>): string[] {
  return Object.keys(source)
    .filter(code => code in target)
    .filter(code => !SYSTEM_FIELDS.has(code))
    .filter(code => !IMMUTABLE_FIELD_TYPES.has(source[code].type))
    .filter(code => source[code].type === target[code].type) // 型の変更は反映できない
    .filter(code => JSON.stringify(source[code]) !== JSON.stringify(target[code]));
}

/**
 * 両方にあり、設定が違うビューの名前を返す
 */
export function findUpdatedViews(source: Record<string, Properties>, target: Record<string, Properties>): string[] {
  return Object.keys(source)
    .filter(name => name in target)
    .filter(name => JSON.stringify(withoutViewId(source[name])) !== JSON.stringify(withoutViewId(target[name])));
}

export function isLayoutChanged(source: any[], target: any[]): boolean {
  return JSON.stringify(source) !== JSON.stringify(target);
}

/**
 * 値が違う設定の名前を返す（差分の表示用）
 */
export function changedKeys(a: Properties, b: Properties): string[] {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])]
    .filter(key => JSON.stringify(a[key]) !== JSON.stringify(b[key]));
}
