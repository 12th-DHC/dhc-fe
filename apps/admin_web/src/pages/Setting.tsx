import { useState, type FormEvent } from "react";
import styled from "@emotion/styled";

import { useChangePassword } from "../queries/useChangePassword";
import { useResetLog } from "../queries/useResetLog";

import ResetConfirmModal from "../components/ResetConfirmModal";

import { Title } from "../styles/PageHeader.style";
import { getErrorMessage } from "../utils/error";

function Setting() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordCheck, setNewPasswordCheck] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const {
    mutate: changePassword,
    isPending: isChangingPassword,
    isSuccess: isChangePasswordSuccess,
    error: changePasswordError,
  } = useChangePassword(() => {
    setCurrentPassword("");
    setNewPassword("");
    setNewPasswordCheck("");
  });
  const {
    mutate: resetLog,
    isPending: isResetting,
    isSuccess: isResetSuccess,
    error: resetError,
    reset: resetResetLogState,
  } = useResetLog();

  const apiErrorMessage = getErrorMessage(changePasswordError);
  const feedback = formError ?? apiErrorMessage;
  const resetErrorMessage = getErrorMessage(resetError);
  const handleResetClick = () => {
    resetResetLogState();
    setIsResetModalOpen(true);
  };

  const handleChangePassword = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (newPassword !== newPasswordCheck) {
      setFormError("새 비밀번호가 일치하지 않습니다.");
      return;
    }

    changePassword({ currentPassword, newPassword, newPasswordCheck });
  };

  return (
    <>
      <Title>설정</Title>

      <SettingList>
        <SettingCard>
          <CardInfo>
            <CardTitle>비밀번호 변경</CardTitle>
            <CardDesc>관리자 계정의 비밀번호를 변경합니다.</CardDesc>
          </CardInfo>

          <PasswordForm onSubmit={handleChangePassword}>
            <PasswordInput
              type="password"
              placeholder="현재 비밀번호"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <PasswordInput
              type="password"
              placeholder="새 비밀번호"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <PasswordInput
              type="password"
              placeholder="새 비밀번호 확인"
              value={newPasswordCheck}
              onChange={(e) => setNewPasswordCheck(e.target.value)}
            />

            {feedback && <PasswordFeedback>{feedback}</PasswordFeedback>}
            {!feedback && isChangePasswordSuccess && (
              <PasswordFeedback $success>비밀번호가 변경되었습니다.</PasswordFeedback>
            )}

            <SaveButton type="submit" disabled={isChangingPassword}>
              {isChangingPassword ? "변경 중..." : "비밀번호 변경"}
            </SaveButton>
          </PasswordForm>
        </SettingCard>

        <SettingCard $danger>
          <CardInfo>
            <CardTitle $danger>전체 호실 초기화</CardTitle>
            <CardDesc>
              한학기 동안의 호실 및 청소 체크 기록을 초기화합니다. 되돌릴 수
              없습니다.
            </CardDesc>
          </CardInfo>
          <ResetButton type="button" onClick={handleResetClick}>
            전체 초기화
          </ResetButton>
        </SettingCard>
      </SettingList>

      {isResetModalOpen && (
        <ResetConfirmModal
          onClose={() => setIsResetModalOpen(false)}
          onConfirm={(password) => resetLog({ adminPassword: password })}
          isPending={isResetting}
          isSuccess={isResetSuccess}
          successMessage="전체 호실을 초기화했습니다."
          errorMessage={resetErrorMessage}
        />
      )}
    </>
  );
}

const SettingList = styled.div`
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const SettingCard = styled.div<{ $danger?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-radius: 12px;
  border: 1px solid ${({ $danger }) => ($danger ? "#fecaca" : "#eee")};
  background-color: ${({ $danger }) => ($danger ? "#fef2f2" : "#d8d8d847")};
`;

const CardInfo = styled.div``;

const CardTitle = styled.h3<{ $danger?: boolean }>`
  font-size: 15px;
  font-weight: 600;
  margin: 0 0 4px;
  color: ${({ $danger }) => ($danger ? "#dc2626" : "#000000")};
`;

const CardDesc = styled.p`
  font-size: 13px;
  color: #888;
  margin: 0;
`;

const PasswordForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 280px;
`;

const PasswordInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  background: #fff;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: #954ff8;
  }
`;

const PasswordFeedback = styled.p<{ $success?: boolean }>`
  font-size: 13px;
  margin: -4px 0 0;
  color: ${({ $success }) => ($success ? "#16a34a" : "#e5484d")};
`;

const SaveButton = styled.button`
  align-self: flex-start;
  background: #954ff8;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    background: #7f3ce0;
  }

  &:disabled {
    background: #d9c8f5;
    cursor: not-allowed;
  }
`;

const ResetButton = styled.button`
  background: #fff;
  color: #dc2626;
  border: 1px solid #dc2626;
  border-radius: 8px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    background: #fee2e2;
  }
`;

export default Setting;
