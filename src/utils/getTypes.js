/**
 * 日期:2026年7月29日
 * 描述:该方法用于检测数据，属于万能检测函数
 */
export const getType = (value) => {
    if (value === null) return "null";
    if (typeof value === "undefined") return "undefined";

    const rawType = Object.prototype.toString.call(value);
    return rawType.slice(8, -1).toLowerCase();
}