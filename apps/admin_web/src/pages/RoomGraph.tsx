import { useState } from "react";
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
import {
  Head,
  Text,
  ExportButton,
  Badge,
  HeadActions,
  PeriodTrigger,
  ExportFeedback,
  StatGrid,
} from "../styles/RoomGraph.style";
import { Skeleton } from "@repo/ui";
import StatCard from "../components/StatCard";
import SkeletonRows from "../components/SkeletonRows";
import PeriodModal from "../components/PeriodModal";
import ExportConfirmModal from "../components/ExportConfirmModal";
import { useRoomStatuses } from "../queries/useRoomStatuses";
import { useExportExcel } from "../queries/useExportExcel";
import { useWeeklyStatistics } from "../queries/useWeeklyStatistics";
import { getErrorMessage } from "../utils/error";
import { getWeekStartDate } from "../utils/date";

function RoomGraph() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [week, setWeek] = useState(1);
  const [isPeriodModalOpen, setIsPeriodModalOpen] = useState(false);

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const {
    mutate: exportExcel,
    isPending,
    isSuccess,
    error,
    reset,
  } = useExportExcel();
  const weekStartDate = getWeekStartDate(year, month, week);
  const errorMessage = getErrorMessage(error);

  const {
    data: statistics,
    error: statisticsError,
    isLoading: isLoadingStatistics,
  } = useWeeklyStatistics({ year, month, week });
  const statisticsErrorMessage = getErrorMessage(statisticsError);

  const {
    data: rooms = [],
    error: roomsError,
    isLoading: isLoadingRooms,
  } = useRoomStatuses();
  const roomsErrorMessage = getErrorMessage(roomsError);

  const runExport = () => {
    setIsExportModalOpen(false);
    if (weekStartDate) exportExcel({ weekStartDate });
  };

  const handleExportClick = () => {
    if (rooms.length === 0) {
      setIsExportModalOpen(true);
      return;
    }
    runExport();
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
          onConfirm={runExport}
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

export default RoomGraph;
