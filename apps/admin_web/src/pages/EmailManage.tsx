import { Title, Desc } from "../styles/PageHeader.style";
import { useState } from "react";
import type { RoomEmail } from "../types/RoomEmail.types";
import RoomEmailCard from "../components/RoomEmailCard";
import { useSendAlarm } from "../queries/useSendAlarm";
import { useTodayStatistics } from "../queries/useTodayStatistics";
import { getErrorMessage } from "../utils/error";
import { toDateKey } from "../utils/date";
import {
  Head,
  Text,
  Alarm,
  CardInfo,
  CardTitle,
  CardDesc,
  SendButton,
  SendFeedback,
  EmailRegister,
} from "../styles/EmailManage.style";
import { SectionTitle } from "../styles/SectionTable.style";

const roomEmails: RoomEmail[] = [];

function EmailManage() {
  const { mutate: sendAlarm, isPending, data, error, reset } = useSendAlarm();
  const { refetch: fetchStatistics, isFetching } = useTodayStatistics();
  const [notice, setNotice] = useState<string | null>(null);
  const [checkError, setCheckError] = useState<Error | null>(null);
  const errorMessage = getErrorMessage(checkError ?? error);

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

    if (passedCount >= checkedCount && indPassedCount >= checkedCount) {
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
          {data && <SendFeedback $success>{data.message}</SendFeedback>}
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
        {roomEmails.length === 0 && <CardDesc>등록된 이메일이 없습니다.</CardDesc>}
        {roomEmails.map((r) => (
          <RoomEmailCard key={r.room} data={r} />
        ))}
      </EmailRegister>
    </>
  );
}

export default EmailManage;
