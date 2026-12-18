import type { ReactNode } from "react";
import styled from "@emotion/styled";

interface NoticeModalProps {
  title: string;
  description: string;
  children?: ReactNode;
}

function NoticeModal({ title, description, children }: NoticeModalProps) {
  return (
    <Overlay role="alertdialog" aria-modal="true" aria-label={title}>
      <ModalCard>
        <ModalTitle>{title}</ModalTitle>
        <ModalDesc>{description}</ModalDesc>
        {children && <Actions>{children}</Actions>}
      </ModalCard>
    </Overlay>
  );
}

export const ModalButton = styled.button<{ $primary?: boolean }>`
  flex: 1;
  padding: 11px 0;
  border: none;
  border-radius: 10px;
  background: ${({ $primary }) => ($primary ? "#7c3aed" : "#f1eff6")};
  color: ${({ $primary }) => ($primary ? "#fff" : "#4b5563")};
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(17, 24, 39, 0.5);
  touch-action: none;
`;

const ModalCard = styled.div`
  width: min(300px, calc(100% - 48px));
  box-sizing: border-box;
  padding: 24px 20px;
  border-radius: 16px;
  background: #fff;
  text-align: center;
`;

const ModalTitle = styled.h2`
  margin: 0 0 8px;
  font-size: 17px;
`;

const ModalDesc = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #6b7280;
  word-break: keep-all;
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 18px;
`;

export default NoticeModal;
