import type { Metadata, metaDataInput, MetadataSelectionInfo } from "../Types/commonTypes";


export const metaDataStringConvert = (metaData: MetadataSelectionInfo[]) => {
    const metaDataFilter = metaData?.map(
        (el: MetadataSelectionInfo) => `${el.key}=${el.value}`
    );
    const outputStr =
        metaDataFilter?.length === 1 ? metaDataFilter[0] : metaDataFilter.join(",");
    return outputStr;
};

export const metaDataObjtoArrConvert = (obj: Record<string, string> | null | undefined) => {
    if (!obj || typeof obj !== 'object') {
        return [];
    }
    const modifiedArr = Object.entries(obj).map(([key, value]) => ({
        key,
        value: String(value),
        isSelect: false,
    }));

    return modifiedArr;
};

export const metaDataArrayDiff = (oldArr: Metadata[], newArr: Metadata[]) => {

  if(!newArr.length && !oldArr.length){
    return { added: {}, updated: {}, deleted: [] };
  }

  const oldMap = new Map(oldArr.map((item) => [item.key, item.value]));

  const result = newArr.reduce(
    (
      acc: {
        added: metaDataInput;
        updated: metaDataInput;
        deleted: string[];
      },
      { key, value }
    ) => {
      if (!oldMap.has(key)) {
        // New key
        acc.added[key] = value;
      } else if (oldMap.get(key) !== value) {
        // Same key, value changed
        acc.updated[key] = value;
      }

      oldMap.delete(key);
      return acc;
    },
    { added: {}, updated: {}, deleted: [] }
  );

  // Keys left in oldMap were removed
  result.deleted = Array.from(oldMap.keys());

  return result;
};
