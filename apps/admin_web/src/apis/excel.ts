import { isAxiosError } from "axios";

import { client } from "./client";

import type { RoomExportRequest } from "../types/RoomExport.types";
import { downloadFile, getFileName } from "../utils/download";

const parseErrorBlob = async (error: unknown) => {
  if (isAxiosError(error) && error.response?.data instanceof Blob) {
    try {
      error.response.data = JSON.parse(await error.response.data.text());
    } catch {
      error.response.data = undefined;
    }
  }
  return error;
};

export const exportExcel = async (params: RoomExportRequest): Promise<void> => {
  const response = await client
    .get<Blob>("/admin/excel", { params, responseType: "blob" })
    .catch(async (error: unknown) => {
      throw await parseErrorBlob(error);
    });

  if (response.data.type.includes("application/json")) {
    throw new Error("엑셀 파일을 받지 못했습니다. 잠시 후 다시 시도해주세요.");
  }

  const fileName = getFileName(
    response.headers["content-disposition"],
    `청소현황_${params.weekStartDate}.xlsx`,
  );
  downloadFile(response.data, fileName);
};
