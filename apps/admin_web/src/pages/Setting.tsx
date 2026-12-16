import { useRef, useState, type FormEvent } from "react";
import styled from "@emotion/styled";

import useClickOutside from "../hooks/useClickOutside";
import { useChangePassword } from "../queries/useChangePassword";
import { useResetLog } from "../queries/useResetLog";

import Dropdown from "../components/Dropdown";
import ResetConfirmModal from "../components/ResetConfirmModal";

import { Title } from "../styles/PageHeader.style";
import { getErrorMessage } from "../utils/error";

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

const DEADLINE_KEY = "cleaningDeadline";

function loadDeadline(): { hour: number; minute: number } {
  return JSON.parse(localStorage.getItem(DEADLINE_KEY) ?? '{"hour":0,"minute":0}');
}

function hourLabel(hour: number) {
  if (hour === 0) return "밤 12시";
  if (hour < 6) return `새벽 ${hour}시`;
  if (hour < 12) return `오전 ${hour}시`;
  if (hour === 12) return "낮 12시";
  if (hour < 18) return `오후 ${hour - 12}시`;
  return `밤 ${hour - 12}시`;
}

function formatDeadline(hour: number, minute: number) {
  const label = hourLabel(hour);
  return minute === 0 ? `매일 ${label}` : `매일 ${label} ${minute}분`;
}

function Setting() {
  const [deadline, setDeadline] = useState(loadDeadline);
  const [isOpen, setIsOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordCheck, setNewPasswordCheck] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);

  useClickOutside(wrapperRef, isOpen, () => setIsOpen(false));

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
  const { hour, minute } = deadline;

  const handleDeadlineChange = (changed: Partial<typeof deadline>) => {
    const next = { ...deadline, ...changed };
    localStorage.setItem(DEADLINE_KEY, JSON.stringify(next));
    setDeadline(next);
  };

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

        <SettingCard>
          <CardInfo>
            <CardTitle>청소 체크 마감 시간</CardTitle>
            <CardDesc>
              매일 체크가 마감되고 초기화되는 기준 시간 (지금은 이 브라우저에만
              저장되고 실제 마감에는 반영되지 않아요)
            </CardDesc>
          </CardInfo>

          <TimeEditWrapper ref={wrapperRef}>
            <TimeBadge onClick={() => setIsOpen((v) => !v)}>
              {formatDeadline(hour, minute)}
            </TimeBadge>

            {isOpen && (
              <TimePopover>
                <TimeSelectRow>
                  <Dropdown
                    value={hour}
                    onChange={(value) => handleDeadlineChange({ hour: value })}
                    options={HOURS.map((h) => ({
                      value: h,
                      label: `${h}시`,
                    }))}
                  />
                  <Dropdown
                    value={minute}
                    onChange={(value) => handleDeadlineChange({ minute: value })}
                    options={MINUTES.map((m) => ({
                      value: m,
                      label: `${String(m).padStart(2, "0")}분`,
                    }))}
                  />
                </TimeSelectRow>
              </TimePopover>
            )}
          </TimeEditWrapper>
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

const TimeBadge = styled.button`
  background: #fff;
  color: #111;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    background: #f9fafb;
  }
`;

const TimeEditWrapper = styled.div`
  position: relative;
`;

const TimePopover = styled.div`
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
`;

const TimeSelectRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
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
