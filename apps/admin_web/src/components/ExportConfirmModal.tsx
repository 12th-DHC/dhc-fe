import { useEffect } from "react";

import { Button } from "@repo/ui";

import type {
  ExportConfirmModalProps,
} from "../types/ExportConfirmModal.types";
import {
  Overlay,
  ModalCard,
  ModalTitle,
  ModalDesc,
  Footer,
  CancelButton,
} from "../styles/ResetConfirmModal.style";

function ExportConfirmModal({ onConfirm, onClose }: ExportConfirmModalProps) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <Overlay
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="시트로 내보내기 확인"
    >
      <ModalCard onClick={(e) => e.stopPropagation()}>
        <ModalTitle>데이터가 없습니다</ModalTitle>
        <ModalDesc>그래도 시트로 내보내시겠습니까?</ModalDesc>
        <Footer>
          <CancelButton type="button" onClick={onClose} autoFocus>
            아니오
          </CancelButton>
          <Button
            $width="50%"
            $padding="12px 0"
            $fontSize="15px"
            type="button"
            onClick={onConfirm}
          >
            예
          </Button>
        </Footer>
      </ModalCard>
    </Overlay>
  );
}

export default ExportConfirmModal;
