import styled from "@emotion/styled";

function OfflineModal() {
  return (
    <Overlay role="alertdialog" aria-modal="true" aria-labelledby="offline-title">
      <ModalCard>
        <ModalTitle id="offline-title">오프라인 상태예요</ModalTitle>
        <ModalDesc>
          네트워크에 다시 연결되면 자동으로 닫혀요. 연결되기 전까지는 검사를 진행할 수
          없어요.
        </ModalDesc>
      </ModalCard>
    </Overlay>
  );
}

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

export default OfflineModal;
