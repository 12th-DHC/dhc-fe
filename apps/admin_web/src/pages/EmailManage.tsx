import { useState } from "react";
import styled from "@emotion/styled";

import { useRoomEmails } from "../queries/useRoomEmails";
import { useSendAlarm } from "../queries/useSendAlarm";
import { useTodayStatistics } from "../queries/useTodayStatistics";

import RoomEmailCard from "../components/RoomEmailCard";
import RoomEmailSkeleton from "../components/RoomEmailSkeleton";

import { Title, Desc } from "../styles/PageHeader.style";
import { getErrorMessage } from "../utils/error";
import { toDateKey } from "../utils/date";
import { SectionTitle } from "../styles/SectionTable.style";

function EmailManage() {
  const {
    mutate: sendAlarm,
    isPending,
    isSuccess,
    error,
    reset,
  } = useSendAlarm();
  const { refetch: fetchStatistics, isFetching } = useTodayStatistics();
  const {
    data: roomEmails,
    isLoading: isLoadingEmails,
    error: emailsError,
  } = useRoomEmails();

  const [notice, setNotice] = useState<string | null>(null);
  const [checkError, setCheckError] = useState<Error | null>(null);

  const errorMessage = getErrorMessage(checkError ?? error);
  const emailsErrorMessage = getErrorMessage(emailsError);

  const handleSendClick = async () => {
    setNotice(null);
    setCheckError(null);
    reset();

    const { data: statistics, error: statisticsError } =
      await fetchStatistics();

    if (statisticsError || !statistics) {
      setCheckError(statisticsError);
      return;
    }

    const { checkedCount, passedCount, indPassedCount } = statistics;

    if (
      [checkedCount, passedCount, indPassedCount].some(
        (count) => typeof count !== "number",
      )
    ) {
      setCheckError(
        new Error("대상을 확인하지 못해 알림을 보내지 않았습니다."),
      );
      return;
    }

    if (checkedCount === 0) {
      setNotice("오늘 검사한 호실이 없어 알림을 보내지 않았습니다.");
      return;
    }

    if (passedCount >= checkedCount * 2 &&
      indPassedCount >= checkedCount * 2) {
      setNotice("청소 미완료 학생이 없습니다.");
      return;
    }

    sendAlarm({ date: toDateKey(new Date()) });
  };

  return (
    <>
      <Head>
        <Text>
          <Title>이메일 관리</Title>
          <Desc>
            청소 현황 알림 발송 및 등록된 이메일 관리 (호실당 A·B 학생 이메일이
            서로 일치해야 등록완료)
          </Desc>
        </Text>
      </Head>

      <Alarm>
        <CardInfo>
          <CardTitle>청소 미완료 알림 전송</CardTitle>
          <CardDesc>불합격 호실 담당 학생에게 이메일 알림을 보냅니다</CardDesc>
          {errorMessage && <SendFeedback>{errorMessage}</SendFeedback>}
          {isSuccess && (
            <SendFeedback $success>알림 전송을 요청했습니다.</SendFeedback>
          )}
          {notice && <SendFeedback $success>{notice}</SendFeedback>}
        </CardInfo>
        <SendButton
          type="button"
          disabled={isPending || isFetching}
          onClick={handleSendClick}
        >
          {isPending || isFetching ? "전송 중..." : "알림 전송"}
        </SendButton>
      </Alarm>

      <EmailRegister>
        <SectionTitle>호실별 등록 이메일</SectionTitle>
        {emailsErrorMessage && (
          <SendFeedback>{emailsErrorMessage}</SendFeedback>
        )}
        {isLoadingEmails &&
          Array.from({ length: 3 }, (_, i) => (
            <RoomEmailSkeleton key={i} />
          ))}
        {!isLoadingEmails && !emailsError && roomEmails.length === 0 && (
          <CardDesc>등록된 이메일이 없습니다.</CardDesc>
        )}
        {!isLoadingEmails && roomEmails.map((r) => (
          <RoomEmailCard key={r.room} data={r} />
        ))}
      </EmailRegister>
    </>
  );
}

const Head = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Text = styled.div``;

const Alarm = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-radius: 12px;
  border: 1px solid #eee;
  background-color: #d8d8d847;
`;

const CardInfo = styled.div``;

const CardTitle = styled.h3`
  font-size: 15px;
  font-weight: 600;
  margin: 0 0 4px;
  color: #000000;
`;

const CardDesc = styled.p`
  font-size: 13px;
  color: #888;
  margin: 0;
`;

const SendButton = styled.button`
  background: linear-gradient(90deg, #7f5af0, #6246ea);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`;

const SendFeedback = styled.p<{ $success?: boolean }>`
  margin: 6px 0 0;
  font-size: 13px;
  color: ${({ $success }) => ($success ? "#16a34a" : "#f84f4f")};
`;

const EmailRegister = styled.div`
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export default EmailManage;
