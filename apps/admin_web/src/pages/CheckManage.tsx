import { useState } from "react";
import styled from "@emotion/styled";

import { useCheckRoom } from "../queries/useCheckRoom";
import { useRoomCheck } from "../queries/useRoomCheck";

import RoomSearch from "../components/RoomSearch";
import CheckBox from "../components/CheckBox";
import { SkeletonItem, mainColor } from "@repo/ui";

import { Title, Desc } from "../styles/PageHeader.style";
import { COMMON_ITEMS, IND_ITEMS, IND_ONLY_REASON } from "../constants/cleaning";
import { getErrorMessage } from "../utils/error";
import { toDateKey } from "../utils/date";
import type { RoomCheckRequest, RoomCheckResult } from "../types/Check.types";

const DEFAULT_ROOM = 101;

const ITEM_GROUPS = [
  { key: "common", title: "공통 항목", items: COMMON_ITEMS },
  { key: "ind", title: "개인 항목", items: IND_ITEMS },
];

const STUDENTS = ["A", "B"];

const ZONE_CHECK_DAYS = [2, 5];

function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function addDays(date: Date, amount: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function formatDateLabel(date: Date, isToday: boolean) {
  const label = date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
  return isToday ? `${label} · 오늘` : label;
}

function toItemKeys(result: RoomCheckResult) {
  const reasons = {
    "A-common": result.aNotpassReason,
    "A-ind": result.aIndNotpassReason,
    "B-common": result.bNotpassReason,
    "B-ind": result.bIndNotpassReason,
  };

  return new Set(
    Object.entries(reasons).flatMap(([alpha, reason]) =>
      reason
        .split("/")
        .filter(Boolean)
        .map((code) => `${alpha}-${Number(code) - 1}`),
    ),
  );
}

function CheckManage() {
  const today = startOfDay(new Date());

  const {
    mutate: checkRoom,
    isPending,
    isSuccess,
    error: saveError,
    variables,
  } = useCheckRoom();

  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedRoom, setSelectedRoom] = useState(DEFAULT_ROOM);
  const [drafts, setDrafts] = useState<Record<string, Set<string>>>({});

  const dateKey = toDateKey(selectedDate);

  const {
    data: savedResult,
    error: loadError,
    isLoading,
  } = useRoomCheck(selectedRoom, dateKey);

  const isLoaded = savedResult !== undefined;
  const isToday = dateKey === toDateKey(today);
  const showZoneCheck = ZONE_CHECK_DAYS.includes(selectedDate.getDay());
  const itemGroups = ITEM_GROUPS.filter((group) => group.key !== "ind" || showZoneCheck);
  const targetKey = `${dateKey}-${selectedRoom}`;
  const draft = drafts[targetKey];
  const checkedItems =
    draft ?? (savedResult ? toItemKeys(savedResult) : new Set<string>());
  const isDirty = draft !== undefined || savedResult === null;
  const isCurrentResult =
    variables?.roomNumber === selectedRoom && variables.body.date === dateKey;
  const errorMessage = getErrorMessage(
    (isCurrentResult ? saveError : null) ?? loadError,
  );

  const handleCheckChange = (
    _room: number,
    idx: number,
    alpha: string,
    status: boolean,
  ) => {
    if (!isLoaded) return;

    const next = new Set(checkedItems);
    const key = `${alpha}-${idx}`;
    if (status) {
      next.add(key);
    } else {
      next.delete(key);
    }
    setDrafts((prev) => ({ ...prev, [targetKey]: next }));
  };

  const getNotpassReason = (alpha: string, items: string[]) =>
    items
      .flatMap((_, idx) =>
        checkedItems.has(`${alpha}-${idx}`) ? [idx + 1] : [],
      )
      .join("/");

  const buildRequest = (): RoomCheckRequest => {
    const a = getNotpassReason("A-common", COMMON_ITEMS);
    const aInd = getNotpassReason("A-ind", IND_ITEMS);
    const b = getNotpassReason("B-common", COMMON_ITEMS);
    const bInd = getNotpassReason("B-ind", IND_ITEMS);

    return {
      date: dateKey,
      aPassed: a === "" && aInd === "",
      aNotpassReason: a || (aInd && IND_ONLY_REASON),
      aIndPassed: aInd === "",
      aIndNotpassReason: aInd,
      bPassed: b === "" && bInd === "",
      bNotpassReason: b || (bInd && IND_ONLY_REASON),
      bIndPassed: bInd === "",
      bIndNotpassReason: bInd,
    };
  };

  const handleSave = () => {
    if (!isDirty || isPending || !isLoaded) return;
    checkRoom(
      { roomNumber: selectedRoom, body: buildRequest() },
      {
        onSuccess: () =>
          setDrafts((prev) => {
            if (prev[targetKey] !== draft) return prev;

            const next = { ...prev };
            delete next[targetKey];
            return next;
          }),
      },
    );
  };

  return (
    <>
      <Title>청소 관리</Title>
      <Desc>날짜와 호실을 선택해 A·B 학생 담당 항목을 수정하세요</Desc>

      <DateNav>
        <DateArrowButton
          aria-label="이전 날짜"
          onClick={() => setSelectedDate((d) => addDays(d, -1))}
        >
          ‹
        </DateArrowButton>

        <DateLabel $isToday={isToday}>
          {formatDateLabel(selectedDate, isToday)}
        </DateLabel>

        <DateArrowButton
          aria-label="다음 날짜"
          disabled={isToday}
          onClick={() => setSelectedDate((d) => addDays(d, 1))}
        >
          ›
        </DateArrowButton>
      </DateNav>

      <RoomSearch
        selectedRoom={selectedRoom}
        setSelectedRoom={setSelectedRoom}
      />

      <CheckSection>
        {STUDENTS.map((student) => (
          <StudentColumn key={student}>
            <StudentColumnTitle>{student} 학생 담당</StudentColumnTitle>
            {itemGroups.map((group) => (
              <div key={group.key}>
                <GroupTitle>{group.title}</GroupTitle>
                {isLoading &&
                  group.items.map((text) => (
                    <SkeletonItem key={text} />
                  ))}
                {!isLoading && group.items.map((text, idx) => (
                  <CheckBox
                    key={text}
                    text={text}
                    idx={idx}
                    room={selectedRoom}
                    alpha={`${student}-${group.key}`}
                    status={checkedItems.has(`${student}-${group.key}-${idx}`)}
                    changeCheck={handleCheckChange}
                  />
                ))}
              </div>
            ))}
          </StudentColumn>
        ))}
      </CheckSection>

      <SaveRow>
        {errorMessage && <SaveFeedback>{errorMessage}</SaveFeedback>}
        {isCurrentResult && !isDirty && isSuccess && (
          <SaveFeedback $success>저장했습니다.</SaveFeedback>
        )}
        <SaveButton
          type="button"
          $dirty={isDirty && isLoaded}
          disabled={isPending || !isLoaded}
          onClick={handleSave}
        >
          {isPending ? "저장 중..." : isDirty || !isLoaded ? "저장" : "저장됨"}
        </SaveButton>
      </SaveRow>
    </>
  );
}

const DateNav = styled.div`
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
`;

const DateArrowButton = styled.button`
  width: 34px;
  height: 34px;
  margin-bottom: 8px;
  flex-shrink: 0;
  border: 1px solid #e9e9ed;
  border-radius: 10px;
  background-color: #ffffff;
  color: #6b7280;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;

  &:hover:not(:disabled) {
    background-color: #f9fafb;
    color: #4b5563;
  }

  &:disabled {
    color: #d1d5db;
    cursor: default;
  }
`;

const DateLabel = styled.div<{ $isToday: boolean }>`
  min-width: 200px;
  margin-bottom: 5px;
  text-align: center;
  font-size: 15px;
  font-weight: 700;
  color: ${({ $isToday }) => ($isToday ? "#111827" : mainColor)};
`;

const CheckSection = styled.div`
  margin-top: 20px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
`;

const StudentColumn = styled.div`
  box-sizing: border-box;
  padding: 16px;
  border-radius: 14px;
  border: 1px solid #eeeef4;
  background-color: #fbfbfd;
`;

const StudentColumnTitle = styled.h4`
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 700;
  color: ${mainColor};
`;

const SaveRow = styled.div`
  margin-top: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const SaveButton = styled.button<{ $dirty: boolean }>`
  background-color: ${({ $dirty }) => ($dirty ? mainColor : "#e5e7eb")};
  color: ${({ $dirty }) => ($dirty ? "#ffffff" : "#9ca3af")};
  border: none;
  border-radius: 10px;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 700;
  cursor: ${({ $dirty }) => ($dirty ? "pointer" : "default")};
  transition:
    background-color 0.15s ease,
    color 0.15s ease;

  &:hover {
    background-color: ${({ $dirty }) => ($dirty ? "#7f3ce0" : "#e5e7eb")};
  }
`;

const GroupTitle = styled.p`
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 700;
  color: #9ca3af;
`;

const SaveFeedback = styled.p<{ $success?: boolean }>`
  margin: 0 12px 0 0;
  align-self: center;
  font-size: 13px;
  color: ${({ $success }) => ($success ? "#16a34a" : "#f84f4f")};
`;

export default CheckManage;
