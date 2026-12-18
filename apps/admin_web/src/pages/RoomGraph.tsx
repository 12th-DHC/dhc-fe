import { useState } from "react";
import styled from "@emotion/styled";

import { useRoomStatuses } from "../queries/useRoomStatuses";
import { useExportExcel } from "../queries/useExportExcel";
import { useWeeklyStatistics } from "../queries/useWeeklyStatistics";

import { Skeleton, mainColor } from "@repo/ui";
import StatCard from "../components/StatCard";
import SkeletonRows from "../components/SkeletonRows";
import PeriodModal from "../components/PeriodModal";
import ExportConfirmModal from "../components/ExportConfirmModal";

import { Title, Desc } from "../styles/PageHeader.style";
import {
  RoomSection,
  TableWrapper,
  SectionTitle,
  Table,
  Th,
  Tr,
  Td,
} from "../styles/SectionTable.style";
import { getErrorMessage } from "../utils/error";
import { getWeekOfMonth, getWeekStartDate } from "../utils/date";

const badgeColors = {
  완료: { background: "#dcfce7", color: "#16a34a" },
  미완료: { background: "#fef3c7", color: "#d97706" },
  "기록 없음": { background: "#f3f4f6", color: "#6b7280" },
};

function RoomGraph() {
  const {
    mutate: exportExcel,
    isPending,
    isSuccess,
    error,
    reset,
  } = useExportExcel();
  const {
    data: rooms = [],
    error: roomsError,
    isLoading: isLoadingRooms,
  } = useRoomStatuses();

  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [week, setWeek] = useState(() => getWeekOfMonth(new Date()));
  const [isPeriodModalOpen, setIsPeriodModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const {
    data: statistics,
    error: statisticsError,
    isLoading: isLoadingStatistics,
  } = useWeeklyStatistics({ year, month, week });

  const weekStartDate = getWeekStartDate(year, month, week);
  const errorMessage = getErrorMessage(error);
  const statisticsErrorMessage = getErrorMessage(statisticsError);
  const roomsErrorMessage = getErrorMessage(roomsError);

  const handleExportConfirm = () => {
    setIsExportModalOpen(false);
    if (weekStartDate) exportExcel({ weekStartDate });
  };

  const handleExportClick = () => {
    if (rooms.length === 0) {
      setIsExportModalOpen(true);
      return;
    }
    handleExportConfirm();
  };

  return (
    <>
      <Head>
        <Text>
          <Title>전체 호실 통계</Title>
          <Desc>
            {month}월 {week}주차 청소 체크 현황
          </Desc>
          {errorMessage && <ExportFeedback>{errorMessage}</ExportFeedback>}
          {isSuccess && (
            <ExportFeedback $success>엑셀 파일을 다운로드했습니다.</ExportFeedback>
          )}
        </Text>

        <HeadActions>
          <PeriodTrigger
            type="button"
            onClick={() => setIsPeriodModalOpen(true)}
            aria-label="기간 선택"
          >
            {year}년 {month}월 {week}주차 <span>▾</span>
          </PeriodTrigger>
          <ExportButton
            type="button"
            disabled={isPending}
            onClick={handleExportClick}
          >
            {isPending ? "내보내는 중..." : "시트로 내보내기"}
          </ExportButton>
        </HeadActions>
      </Head>

      <StatGrid>
        <StatCard label="전체 인원" value={
            isLoadingStatistics ? (
              <Skeleton $width="72px" $height="28px" />
            ) : (
              (statistics?.userCount ?? "-")
            )
          } />
        <StatCard label="공통 통과" value={
            isLoadingStatistics ? (
              <Skeleton $width="72px" $height="28px" />
            ) : (
              (statistics?.passedCount ?? "-")
            )
          } />
        <StatCard label="개인 통과" value={
            isLoadingStatistics ? (
              <Skeleton $width="72px" $height="28px" />
            ) : (
              (statistics?.indPassedCount ?? "-")
            )
          } />
      </StatGrid>
      {statisticsErrorMessage && (
        <ExportFeedback>{statisticsErrorMessage}</ExportFeedback>
      )}

      <RoomSection>
        <SectionTitle>호실 현황</SectionTitle>
        {roomsErrorMessage && (
          <ExportFeedback>{roomsErrorMessage}</ExportFeedback>
        )}
        <TableWrapper>
          <Table>
            <thead>
              <tr>
                <Th>호실</Th>
                <Th>담당 학생 (A·B)</Th>
                <Th>상태</Th>
                <Th>미완료 개수</Th>
              </tr>
            </thead>
            <tbody>
              {isLoadingRooms && <SkeletonRows columns={4} />}
              {!isLoadingRooms && rooms.length === 0 && (
                <Tr>
                  <Td colSpan={4}>표시할 데이터가 없습니다.</Td>
                </Tr>
              )}
              {rooms.map((r) => (
                <Tr key={r.roomNumber}>
                  <Td $bold>{r.roomNumber}호</Td>
                  <Td>
                    {[r.aName, r.bName].filter(Boolean).join(" · ") || "-"}
                  </Td>
                  <Td>
                    <Badge $status={r.status}>{r.status}</Badge>
                  </Td>
                  <Td>{r.incompleteCount}개</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrapper>
      </RoomSection>

      {isExportModalOpen && (
        <ExportConfirmModal
          onConfirm={handleExportConfirm}
          onClose={() => setIsExportModalOpen(false)}
        />
      )}

      {isPeriodModalOpen && (
        <PeriodModal
          year={year}
          month={month}
          week={week}
          onConfirm={(newYear, newMonth, newWeek) => {
            setYear(newYear);
            setMonth(newMonth);
            setWeek(newWeek);
            setIsPeriodModalOpen(false);
            reset();
          }}
          onClose={() => setIsPeriodModalOpen(false)}
        />
      )}
    </>
  );
}

const Head = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
`;

const Text = styled.div``;

const HeadActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const PeriodTrigger = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  background: #fff;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  color: #111827;
  font-size: 15px;
  font-weight: 600;
  padding: 0 14px;
  cursor: pointer;

  span {
    color: ${mainColor};
    font-size: 10px;
  }

  &:hover {
    border-color: ${mainColor};
  }
`;

const ExportButton = styled.button`
  background: #fff;
  border: 1.5px solid ${mainColor};
  color: ${mainColor};
  font-size: 15px;
  font-weight: 600;
  padding: 12px 24px;
  border-radius: 10px;
  cursor: pointer;

  &:hover {
    background: #f3e8ff;
  }

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`;

const Badge = styled.span<{ $status: keyof typeof badgeColors }>`
  display: inline-block;
  padding: 2px 10px;
  border-radius: 25%;
  font-size: 12px;
  font-weight: 600;
  background: ${({ $status }) => badgeColors[$status].background};
  color: ${({ $status }) => badgeColors[$status].color};
`;

const ExportFeedback = styled.p<{ $success?: boolean }>`
  margin: 6px 0 0;
  font-size: 13px;
  color: ${({ $success }) => ($success ? "#16a34a" : "#f84f4f")};
`;

const StatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
`;

export default RoomGraph;
